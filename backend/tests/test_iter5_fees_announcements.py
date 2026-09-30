"""Iter 5 backend tests: fees, campusMaps, faculty order, announcements CRUD, roadmap/banner photos."""
import io
import os
import struct
import zlib
from datetime import datetime, timedelta, timezone

import pytest
import requests

BASE = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE:
    # fall back to reading frontend/.env
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE = line.split("=", 1)[1].strip().rstrip("/")

ADMIN_PW = "Goyal@Admin2026"

EXPECTED_FACULTY_ORDER = [
    "Smrati Goyal", "Khushi Mangal", "Suchita Bansal", "Dakshita Shrivastava",
    "Kalpana Rathore", "Lavanya ma'am", "Ananya Patel ma'am", "Kunal Bansal",
    "Rajesh Deshmukh", "Ankit Pasari", "Aditi ma'am", "Gaurav Makode", "Chakresh Sir",
]


def tiny_png() -> bytes:
    # 1x1 red PNG
    sig = b"\x89PNG\r\n\x1a\n"
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    ihdr = struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0)
    idat_raw = b"\x00\xff\x00\x00"
    idat = zlib.compress(idat_raw)
    return sig + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


@pytest.fixture(scope="module")
def token():
    r = requests.post(f"{BASE}/api/admin/login", json={"password": ADMIN_PW}, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth(token):
    return {"Authorization": f"Bearer {token}"}


# ---------------- Settings: fees + campusMaps ----------------
def test_get_settings_fees_default():
    r = requests.get(f"{BASE}/api/settings", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert "fees" in d and "feeNote" in d and "feeValidity" in d and "campusMaps" in d
    fees = d["fees"]
    assert len(fees) == 10, f"expected 10 fee rows, got {len(fees)}"
    assert fees[0]["course"] == "Class 1st to 6th"
    assert fees[0]["fee"] == "₹40,000/-"


def test_put_settings_persists_and_restore(auth):
    orig = requests.get(f"{BASE}/api/settings", timeout=15).json()
    modified = dict(orig)
    modified["fees"] = orig["fees"] + [{"course": "TEST_QA_ROW", "fee": "₹1", "note": ""}]
    modified["campusMaps"] = {**orig.get("campusMaps", {}), "campus-1": "https://maps.app.goo.gl/qa_test_link"}
    r = requests.put(f"{BASE}/api/admin/settings", json=modified, headers=auth, timeout=15)
    assert r.status_code == 200, r.text
    got = requests.get(f"{BASE}/api/settings", timeout=15).json()
    assert any(f["course"] == "TEST_QA_ROW" for f in got["fees"])
    assert got["campusMaps"].get("campus-1") == "https://maps.app.goo.gl/qa_test_link"
    # restore
    restore = dict(orig)
    r2 = requests.put(f"{BASE}/api/admin/settings", json=restore, headers=auth, timeout=15)
    assert r2.status_code == 200
    final = requests.get(f"{BASE}/api/settings", timeout=15).json()
    assert not any(f["course"] == "TEST_QA_ROW" for f in final["fees"])
    assert final["fees"][0]["course"] == "Class 1st to 6th"


# ---------------- Faculty order ----------------
def test_faculty_order():
    r = requests.get(f"{BASE}/api/faculty", timeout=15)
    assert r.status_code == 200
    names = [f["name"] for f in r.json()]
    assert names == EXPECTED_FACULTY_ORDER, f"faculty order mismatch: {names}"


# ---------------- Announcements ----------------
def test_announcement_unauth_post_401():
    r = requests.post(f"{BASE}/api/admin/announcements",
                      json={"text": "x", "ends_at": (datetime.now(timezone.utc) + timedelta(days=1)).isoformat()},
                      timeout=15)
    assert r.status_code == 401


def test_announcement_unauth_delete_401():
    r = requests.delete(f"{BASE}/api/admin/announcements/nope", timeout=15)
    assert r.status_code == 401


def test_announcement_past_ends_at_400(auth):
    r = requests.post(f"{BASE}/api/admin/announcements",
                      json={"text": "past", "ends_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()},
                      headers=auth, timeout=15)
    assert r.status_code == 400


def test_announcement_crud_flow(auth):
    ends = (datetime.now(timezone.utc) + timedelta(days=2)).isoformat()
    r = requests.post(f"{BASE}/api/admin/announcements",
                      json={"text": "TEST_QA announcement", "ends_at": ends},
                      headers=auth, timeout=15)
    assert r.status_code == 200, r.text
    aid = r.json()["id"]
    # active list must include it
    active = requests.get(f"{BASE}/api/announcements", timeout=15).json()
    assert any(a["id"] == aid for a in active)
    # admin list must include it
    all_a = requests.get(f"{BASE}/api/admin/announcements", headers=auth, timeout=15).json()
    assert any(a["id"] == aid for a in all_a)
    # delete
    r2 = requests.delete(f"{BASE}/api/admin/announcements/{aid}", headers=auth, timeout=15)
    assert r2.status_code == 200
    # 404 for unknown
    r3 = requests.delete(f"{BASE}/api/admin/announcements/{aid}", headers=auth, timeout=15)
    assert r3.status_code == 404


# ---------------- Photos: roadmap + banner second slot ----------------
def test_photos_roadmap_and_banner_second_slot(auth):
    png = tiny_png()
    created = []
    try:
        for section in ["roadmap", "banner"]:
            files = {"file": (f"qa_{section}.png", png, "image/png")}
            data = {"section": section}
            r = requests.post(f"{BASE}/api/admin/photos", files=files, data=data, headers=auth, timeout=30)
            assert r.status_code == 200, f"{section} upload failed: {r.text}"
            body = r.json()
            assert body["section"] == section
            created.append(body["id"])
        # verify list
        r = requests.get(f"{BASE}/api/photos?section=roadmap", timeout=15).json()
        assert any(p["id"] == created[0] for p in r)
    finally:
        for pid in created:
            requests.delete(f"{BASE}/api/admin/photos/{pid}", headers=auth, timeout=15)
