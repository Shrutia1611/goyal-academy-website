"""Iter-4 backend tests: faculty CRUD + new photo sections (banner, reviews, couple, founder2)."""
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


def _jpeg():
    # minimal 1x1 JPEG
    return bytes.fromhex(
        "FFD8FFE000104A46494600010100000100010000FFDB004300080606070605080707"
        "070909080A0C140D0C0B0B0C1912130F141D1A1F1E1D1A1C1C20242E2720222C231C"
        "1C2837292C30313434341F27393D38323C2E333432FFDB0043010909090C0B0C180D"
        "0D1832211C213232323232323232323232323232323232323232323232323232323232"
        "3232323232323232323232323232323232323232323232FFC00011080001000103012"
        "200021101031101FFC4001F0000010501010101010100000000000000000102030405"
        "060708090A0BFFC400B5100002010303020403050504040000017D010203000411051"
        "22131410613516107227114328191A1082342B1C11552D1F02433627282090A161718"
        "191A25262728292A3435363738393A434445464748494A535455565758595A636465"
        "666768696A737475767778797A838485868788898A92939495969798999AA2A3A4A5"
        "A6A7A8A9AAB2B3B4B5B6B7B8B9BAC2C3C4C5C6C7C8C9CAD2D3D4D5D6D7D8D9DAE1E2"
        "E3E4E5E6E7E8E9EAF1F2F3F4F5F6F7F8F9FAFFC4001F010003010101010101010101"
        "0100000000000102030405060708090A0BFFC400B51100020102040403040705040400"
        "010277000102031104052131061241510761711322328108144291A1B1C109233352F"
        "0156272D10A162434E125F11718191A262728292A35363738393A434445464748494A"
        "535455565758595A636465666768696A737475767778797A82838485868788898A929"
        "39495969798999AA2A3A4A5A6A7A8A9AAB2B3B4B5B6B7B8B9BAC2C3C4C5C6C7C8C9CA"
        "D2D3D4D5D6D7D8D9DAE2E3E4E5E6E7E8E9EAF2F3F4F5F6F7F8F9FAFFDA000C03010002"
        "1103110300003F00FBFCA28A2803FFD9"
    )


JPEG = _jpeg()


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def auth(s):
    r = s.post(f"{API}/admin/login", json={"password": ADMIN_PASSWORD})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


# ---------- Faculty ----------
class TestFaculty:
    def test_list_returns_13_ordered(self, s):
        r = s.get(f"{API}/faculty")
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 13, f"Expected 13, got {len(data)}"
        # ensure ordered by 'order' asc
        orders = [f["order"] for f in data]
        assert orders == sorted(orders)
        assert data[0]["name"] == "Suchita Bansal"
        names = [f["name"] for f in data]
        assert "Chakresh Sir" in names

    def test_unauth_create_401(self, s):
        r = s.post(f"{API}/admin/faculty", json={"name": "X"})
        assert r.status_code == 401

    def test_crud_lifecycle(self, s, auth):
        # CREATE
        payload = {"name": "TEST_Test Teacher", "subject": "Maths", "qualification": "B.Sc\nM.Sc"}
        r = s.post(f"{API}/admin/faculty", json=payload, headers=auth)
        assert r.status_code in (200, 201), r.text
        created = r.json()
        assert "id" in created and created["name"] == payload["name"]
        assert created["qualification"] == "B.Sc\nM.Sc"
        fid = created["id"]

        # verify in list -> 14
        r = s.get(f"{API}/faculty")
        assert len(r.json()) == 14

        # UPDATE
        r = s.put(f"{API}/admin/faculty/{fid}",
                  json={"name": "TEST_Test Teacher 2", "subject": "Maths", "qualification": "B.Sc"},
                  headers=auth)
        assert r.status_code == 200
        assert r.json()["name"] == "TEST_Test Teacher 2"

        # Verify persistence via GET
        r = s.get(f"{API}/faculty")
        found = [f for f in r.json() if f["id"] == fid][0]
        assert found["name"] == "TEST_Test Teacher 2"

        # REORDER: move new item to front
        current_ids = [f["id"] for f in r.json()]
        reordered = [fid] + [x for x in current_ids if x != fid]
        rr = s.patch(f"{API}/admin/faculty/reorder", json={"ids": reordered}, headers=auth)
        assert rr.status_code == 200
        r = s.get(f"{API}/faculty")
        assert r.json()[0]["id"] == fid

        # Restore original order (put test item back at end)
        original_ids = [f["id"] for f in r.json() if f["id"] != fid] + [fid]
        s.patch(f"{API}/admin/faculty/reorder", json={"ids": original_ids}, headers=auth)

        # DELETE
        r = s.delete(f"{API}/admin/faculty/{fid}", headers=auth)
        assert r.status_code == 200

        # 404 after delete
        r = s.put(f"{API}/admin/faculty/{fid}",
                  json={"name": "x"}, headers=auth)
        assert r.status_code == 404

        r = s.delete(f"{API}/admin/faculty/{fid}", headers=auth)
        assert r.status_code == 404

        # confirm we're back to 13 real members
        r = s.get(f"{API}/faculty")
        assert len(r.json()) == 13
        assert r.json()[0]["name"] == "Suchita Bansal"


# ---------- New photo sections ----------
class TestNewPhotoSections:
    @pytest.mark.parametrize("section", ["banner", "reviews", "couple", "founder2"])
    def test_upload_and_delete(self, s, auth, section):
        r = s.post(f"{API}/admin/photos",
                   files={"file": (f"t_{section}.jpg", JPEG, "image/jpeg")},
                   data={"section": section}, headers=auth)
        assert r.status_code == 200, r.text
        pid = r.json()["id"]
        assert r.json()["section"] == section

        # GET should include
        r2 = s.get(f"{API}/photos", params={"section": section})
        assert r2.status_code == 200
        assert any(p["id"] == pid for p in r2.json())

        # Cleanup
        d = s.delete(f"{API}/admin/photos/{pid}", headers=auth)
        assert d.status_code == 200
