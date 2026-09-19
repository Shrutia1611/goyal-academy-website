"""Tests for iteration 2 restructuring: enquiry.school and new photo sections."""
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


def _png():
    sig = b"\x89PNG\r\n\x1a\n"
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    ihdr = chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
    idat = chunk(b"IDAT", zlib.compress(b"\x00\xff\xff\xff"))
    iend = chunk(b"IEND", b"")
    return sig + ihdr + idat + iend


PNG = _png()


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def auth(s):
    r = s.post(f"{API}/admin/login", json={"password": ADMIN_PASSWORD})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


class TestEnquirySchool:
    def test_create_with_school(self, s, auth):
        payload = {"name": "TEST_School_Parent", "cls": "8th", "school": "Delhi Public School",
                   "subject": "Science", "contact": "9998887777"}
        r = s.post(f"{API}/enquiries", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["school"] == "Delhi Public School"
        assert data["name"] == "TEST_School_Parent"
        eid = data["id"]
        # verify persisted via admin list
        r2 = s.get(f"{API}/admin/enquiries", headers=auth)
        assert r2.status_code == 200
        found = [e for e in r2.json() if e["id"] == eid]
        assert len(found) == 1
        assert found[0]["school"] == "Delhi Public School"
        # cleanup
        s.delete(f"{API}/admin/enquiries/{eid}", headers=auth)

    def test_create_without_school(self, s, auth):
        r = s.post(f"{API}/enquiries", json={
            "name": "TEST_NoSchool", "cls": "10th", "subject": "Maths", "contact": "9998887766"
        })
        assert r.status_code == 200
        data = r.json()
        assert data["school"] == ""
        s.delete(f"{API}/admin/enquiries/{data['id']}", headers=auth)


class TestNewPhotoSections:
    ids = []

    @pytest.mark.parametrize("section", ["logo", "payment_upi", "payment_cash", "results", "students"])
    def test_upload_new_section(self, s, auth, section):
        r = s.post(f"{API}/admin/photos",
                   files={"file": ("t.png", PNG, "image/png")},
                   data={"section": section}, headers=auth)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["section"] == section
        TestNewPhotoSections.ids.append(d["id"])
        # verify list
        r2 = s.get(f"{API}/photos", params={"section": section})
        assert r2.status_code == 200
        assert any(p["id"] == d["id"] for p in r2.json())

    def test_unknown_section_rejected(self, s, auth):
        r = s.post(f"{API}/admin/photos",
                   files={"file": ("t.png", PNG, "image/png")},
                   data={"section": "unknown_xyz"}, headers=auth)
        assert r.status_code == 400

    def test_cleanup_uploads(self, s, auth):
        """Delete only IDs we created; don't touch existing media."""
        for pid in TestNewPhotoSections.ids:
            r = s.delete(f"{API}/admin/photos/{pid}", headers=auth)
            assert r.status_code == 200
