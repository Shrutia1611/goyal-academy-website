"""Iter 3: driveLinks settings persistence — CRITICAL: restore original settings exactly."""
import os
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://learning-growth-hub-2.preview.emergentagent.com").rstrip("/")
ADMIN_PASSWORD = "Goyal@Admin2026"


@pytest.fixture(scope="module")
def token():
    r = requests.post(f"{BASE_URL}/api/admin/login", json={"password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_drive_links_roundtrip_and_restore(auth):
    # 1) Read current settings (must restore exactly after)
    r = requests.get(f"{BASE_URL}/api/settings")
    assert r.status_code == 200
    original = r.json()
    print("ORIGINAL SETTINGS:", original)

    # 2) PUT new settings with driveLinks + preserved fields
    new_body = {
        "facebook": original.get("facebook", ""),
        "linkedin": original.get("linkedin", ""),
        "videos": original.get("videos", []),
        "driveLinks": {**original.get("driveLinks", {}), "Class 1st – 6th": "https://drive.google.com/test"},
    }
    r = requests.put(f"{BASE_URL}/api/admin/settings", json=new_body, headers=auth)
    assert r.status_code == 200, r.text
    saved = r.json()
    assert saved["driveLinks"].get("Class 1st – 6th") == "https://drive.google.com/test"

    # 3) GET public settings — verify driveLink persisted
    r = requests.get(f"{BASE_URL}/api/settings")
    assert r.status_code == 200
    got = r.json()
    assert got["driveLinks"].get("Class 1st – 6th") == "https://drive.google.com/test"
    assert got.get("videos") == original.get("videos", []), "videos must be preserved"

    # 4) RESTORE original exactly
    restore_body = {
        "facebook": original.get("facebook", ""),
        "linkedin": original.get("linkedin", ""),
        "videos": original.get("videos", []),
        "driveLinks": original.get("driveLinks", {}),
    }
    r = requests.put(f"{BASE_URL}/api/admin/settings", json=restore_body, headers=auth)
    assert r.status_code == 200
    r = requests.get(f"{BASE_URL}/api/settings")
    final = r.json()
    assert final.get("videos") == original.get("videos", [])
    assert final.get("driveLinks") == original.get("driveLinks", {})
    print("RESTORED SETTINGS:", final)


def test_public_settings_accessible():
    r = requests.get(f"{BASE_URL}/api/settings")
    assert r.status_code == 200
    body = r.json()
    assert "videos" in body
    assert "driveLinks" in body
