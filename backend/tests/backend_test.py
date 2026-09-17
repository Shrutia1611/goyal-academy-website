"""Backend API tests for Goyal Academy admin, enquiries, photos."""
import io
import os
import struct
import zlib

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/") or \
    open("/app/frontend/.env").read().split("REACT_APP_BACKEND_URL=")[1].splitlines()[0].strip()
API = f"{BASE_URL}/api"
ADMIN_PASSWORD = "Goyal@Admin2026"


def _png_bytes():
    # minimal 1x1 PNG
    sig = b"\x89PNG\r\n\x1a\n"
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    ihdr = chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
    idat = chunk(b"IDAT", zlib.compress(b"\x00\xff\xff\xff"))
    iend = chunk(b"IEND", b"")
    return sig + ihdr + idat + iend


PNG = _png_bytes()


@pytest.fixture(scope="session")
def s():
    return requests.Session()


@pytest.fixture(scope="session")
def token(s):
    r = s.post(f"{API}/admin/login", json={"password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="session")
def auth(token):
    return {"Authorization": f"Bearer {token}"}


# ---------- Admin auth ----------
class TestAdminAuth:
    def test_login_wrong_password(self, s):
        r = s.post(f"{API}/admin/login", json={"password": "wrongpass_xyz"})
        assert r.status_code == 401
        assert r.json()["detail"] == "Incorrect password"

    def test_login_correct(self, s):
        r = s.post(f"{API}/admin/login", json={"password": ADMIN_PASSWORD})
        assert r.status_code == 200
        assert "token" in r.json()

    def test_me_without_token(self, s):
        r = s.get(f"{API}/admin/me")
        assert r.status_code == 401

    def test_me_with_token(self, s, auth):
        r = s.get(f"{API}/admin/me", headers=auth)
        assert r.status_code == 200
        assert r.json() == {"ok": True}


# ---------- Enquiries ----------
class TestEnquiries:
    created_id = None

    def test_public_create(self, s):
        r = s.post(f"{API}/enquiries", json={
            "name": "TEST_Parent", "cls": "10th", "subject": "Maths", "contact": "9876543210"
        })
        assert r.status_code == 200
        data = r.json()
        assert data["name"] == "TEST_Parent"
        assert data["status"] == "new"
        TestEnquiries.created_id = data["id"]

    def test_create_bad_contact(self, s):
        r = s.post(f"{API}/enquiries", json={
            "name": "X", "cls": "10", "subject": "M", "contact": "123"
        })
        assert r.status_code == 422

    def test_list_requires_auth(self, s):
        r = s.get(f"{API}/admin/enquiries")
        assert r.status_code == 401

    def test_list_with_auth(self, s, auth):
        r = s.get(f"{API}/admin/enquiries", headers=auth)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert any(e["id"] == TestEnquiries.created_id for e in items)
        assert all("status" in e for e in items)

    def test_patch_status(self, s, auth):
        r = s.patch(f"{API}/admin/enquiries/{TestEnquiries.created_id}",
                    json={"status": "contacted"}, headers=auth)
        assert r.status_code == 200
        # verify
        r2 = s.get(f"{API}/admin/enquiries", headers=auth)
        found = [e for e in r2.json() if e["id"] == TestEnquiries.created_id][0]
        assert found["status"] == "contacted"

    def test_patch_invalid_status(self, s, auth):
        r = s.patch(f"{API}/admin/enquiries/{TestEnquiries.created_id}",
                    json={"status": "bogus"}, headers=auth)
        assert r.status_code == 422

    def test_delete_enquiry(self, s, auth):
        r = s.delete(f"{API}/admin/enquiries/{TestEnquiries.created_id}", headers=auth)
        assert r.status_code == 200
        r2 = s.delete(f"{API}/admin/enquiries/{TestEnquiries.created_id}", headers=auth)
        assert r2.status_code == 404


# ---------- Photos ----------
class TestPhotos:
    gallery_id = None
    faculty_id = None

    def test_upload_invalid_section(self, s, auth):
        r = s.post(f"{API}/admin/photos",
                   files={"file": ("t.png", PNG, "image/png")},
                   data={"section": "bogus"}, headers=auth)
        assert r.status_code == 400

    def test_upload_non_image(self, s, auth):
        r = s.post(f"{API}/admin/photos",
                   files={"file": ("t.txt", b"hello", "text/plain")},
                   data={"section": "gallery"}, headers=auth)
        assert r.status_code == 400

    def test_upload_gallery(self, s, auth):
        r = s.post(f"{API}/admin/photos",
                   files={"file": ("t.png", PNG, "image/png")},
                   data={"section": "gallery", "caption": "TEST caption"}, headers=auth)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["section"] == "gallery"
        assert d["content_type"] == "image/png"
        assert d["caption"] == "TEST caption"
        assert "id" in d
        TestPhotos.gallery_id = d["id"]

    def test_list_gallery(self, s):
        r = s.get(f"{API}/photos", params={"section": "gallery"})
        assert r.status_code == 200
        ids = [p["id"] for p in r.json()]
        assert TestPhotos.gallery_id in ids

    def test_get_file(self, s):
        r = s.get(f"{API}/photos/{TestPhotos.gallery_id}/file")
        assert r.status_code == 200
        assert r.headers.get("content-type", "").startswith("image/")
        assert "max-age" in r.headers.get("cache-control", "")
        assert len(r.content) > 0

    def test_patch_caption(self, s, auth):
        r = s.patch(f"{API}/admin/photos/{TestPhotos.gallery_id}/caption",
                    json={"caption": "new cap"}, headers=auth)
        assert r.status_code == 200
        r2 = s.get(f"{API}/photos", params={"section": "gallery"})
        found = [p for p in r2.json() if p["id"] == TestPhotos.gallery_id][0]
        assert found["caption"] == "new cap"

    def test_upload_faculty_with_tag(self, s, auth):
        r = s.post(f"{API}/admin/photos",
                   files={"file": ("t.png", PNG, "image/png")},
                   data={"section": "faculty", "tag": "Sunny Goyal"}, headers=auth)
        assert r.status_code == 200
        TestPhotos.faculty_id = r.json()["id"]
        r2 = s.get(f"{API}/photos", params={"section": "faculty", "tag": "Sunny Goyal"})
        assert r2.status_code == 200
        assert any(p["id"] == TestPhotos.faculty_id for p in r2.json())

    def test_reorder(self, s, auth):
        # upload another gallery photo
        r = s.post(f"{API}/admin/photos",
                   files={"file": ("t.png", PNG, "image/png")},
                   data={"section": "gallery"}, headers=auth)
        assert r.status_code == 200
        second = r.json()["id"]
        rr = s.patch(f"{API}/admin/photos/reorder",
                     json={"ids": [second, TestPhotos.gallery_id]}, headers=auth)
        assert rr.status_code == 200
        listing = s.get(f"{API}/photos", params={"section": "gallery"}).json()
        order_map = {p["id"]: p["order"] for p in listing}
        assert order_map[second] < order_map[TestPhotos.gallery_id]
        # cleanup extra
        s.delete(f"{API}/admin/photos/{second}", headers=auth)

    def test_delete_soft(self, s, auth):
        r = s.delete(f"{API}/admin/photos/{TestPhotos.gallery_id}", headers=auth)
        assert r.status_code == 200
        listing = s.get(f"{API}/photos", params={"section": "gallery"}).json()
        assert not any(p["id"] == TestPhotos.gallery_id for p in listing)
        f = s.get(f"{API}/photos/{TestPhotos.gallery_id}/file")
        assert f.status_code == 404
        # cleanup faculty
        s.delete(f"{API}/admin/photos/{TestPhotos.faculty_id}", headers=auth)
