from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import hmac
import time
import uuid
import logging
from collections import OrderedDict
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import jwt
import requests
from fastapi import FastAPI, APIRouter, Depends, File, Form, HTTPException, Request, Response, UploadFile
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ---------------- Object storage ----------------
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
APP_NAME = "goyal-academy"
storage_key = None


def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key, "Content-Type": content_type}, data=data, timeout=120)
    if resp.status_code == 404:
        key = init_storage(force=True)
        resp = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key, "Content-Type": content_type}, data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str) -> bytes:
    key = init_storage()
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=60)
    if resp.status_code == 404:
        key = init_storage(force=True)
        resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=60)
    resp.raise_for_status()
    return resp.content


_file_cache: "OrderedDict[str, bytes]" = OrderedDict()
FILE_CACHE_MAX = 150


def cache_get(k):
    if k in _file_cache:
        _file_cache.move_to_end(k)
        return _file_cache[k]
    return None


def cache_put(k, v):
    _file_cache[k] = v
    if len(_file_cache) > FILE_CACHE_MAX:
        _file_cache.popitem(last=False)


# ---------------- Admin auth ----------------
JWT_SECRET = os.environ["JWT_SECRET"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
_attempts: dict = {}


def create_admin_token() -> str:
    payload = {"sub": "admin", "type": "admin", "exp": datetime.now(timezone.utc) + timedelta(hours=24)}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


async def require_admin(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(auth[7:], JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired — please log in again")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    if payload.get("type") != "admin":
        raise HTTPException(status_code=401, detail="Invalid token")
    return True


class LoginInput(BaseModel):
    password: str = Field(min_length=1)


@api_router.post("/admin/login")
async def admin_login(body: LoginInput, request: Request):
    ip = request.client.host if request.client else "unknown"
    now = time.time()
    fails = [t for t in _attempts.get(ip, []) if now - t < 900]
    if len(fails) >= 5:
        raise HTTPException(status_code=429, detail="Too many attempts. Try again in 15 minutes.")
    if not hmac.compare_digest(body.password, ADMIN_PASSWORD):
        fails.append(now)
        _attempts[ip] = fails
        raise HTTPException(status_code=401, detail="Incorrect password")
    _attempts.pop(ip, None)
    return {"token": create_admin_token()}


@api_router.get("/admin/me")
async def admin_me(_: bool = Depends(require_admin)):
    return {"ok": True}


# ---------------- Enquiries ----------------
class Enquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    cls: str
    subject: str
    contact: str
    status: str = "new"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=1)
    cls: str = Field(min_length=1)
    subject: str = Field(min_length=1)
    contact: str = Field(min_length=10, max_length=10, pattern=r"^\d{10}$")


class EnquiryStatus(BaseModel):
    status: str = Field(pattern=r"^(new|contacted|admitted|closed)$")


@api_router.get("/")
async def root():
    return {"message": "Goyal Academy API"}


@api_router.post("/enquiries", response_model=Enquiry)
async def create_enquiry(input: EnquiryCreate):
    enquiry = Enquiry(**input.model_dump())
    doc = enquiry.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.enquiries.insert_one(doc)
    return enquiry


@api_router.get("/admin/enquiries", response_model=List[Enquiry])
async def list_enquiries(_: bool = Depends(require_admin)):
    enquiries = await db.enquiries.find({}, {"_id": 0}).sort("timestamp", -1).to_list(2000)
    for e in enquiries:
        e.setdefault("status", "new")
        if isinstance(e['timestamp'], str):
            e['timestamp'] = datetime.fromisoformat(e['timestamp'])
    return enquiries


@api_router.patch("/admin/enquiries/{enquiry_id}")
async def update_enquiry(enquiry_id: str, body: EnquiryStatus, _: bool = Depends(require_admin)):
    res = await db.enquiries.update_one({"id": enquiry_id}, {"$set": {"status": body.status}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return {"ok": True}


@api_router.delete("/admin/enquiries/{enquiry_id}")
async def delete_enquiry(enquiry_id: str, _: bool = Depends(require_admin)):
    res = await db.enquiries.delete_one({"id": enquiry_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return {"ok": True}


# ---------------- Photos ----------------
SECTIONS = {"gallery", "social", "fees", "vision", "faculty", "toppers", "founder", "cofounder"}
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 10 * 1024 * 1024


class Photo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    section: str
    tag: Optional[str] = None
    caption: Optional[str] = None
    content_type: str
    order: int
    created_at: str


class ReorderInput(BaseModel):
    ids: List[str]


class CaptionInput(BaseModel):
    caption: str = Field(max_length=200)


@api_router.get("/photos", response_model=List[Photo])
async def list_photos(section: Optional[str] = None, tag: Optional[str] = None):
    q = {"is_deleted": False}
    if section:
        q["section"] = section
    if tag:
        q["tag"] = tag
    docs = await db.photos.find(q, {"_id": 0}).sort([("order", 1), ("created_at", 1)]).to_list(1000)
    return docs


@api_router.get("/photos/{photo_id}/file")
async def photo_file(photo_id: str):
    doc = await db.photos.find_one({"id": photo_id, "is_deleted": False}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Photo not found")
    data = cache_get(doc["storage_path"])
    if data is None:
        data = get_object(doc["storage_path"])
        cache_put(doc["storage_path"], data)
    return Response(content=data, media_type=doc["content_type"], headers={"Cache-Control": "public, max-age=86400, immutable"})


@api_router.post("/admin/photos", response_model=Photo)
async def upload_photo(
    file: UploadFile = File(...),
    section: str = Form(...),
    tag: Optional[str] = Form(None),
    caption: Optional[str] = Form(None),
    _: bool = Depends(require_admin),
):
    if section not in SECTIONS:
        raise HTTPException(status_code=400, detail="Unknown section")
    ctype = (file.content_type or "").lower()
    if ctype not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG or WEBP images are allowed")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Image is larger than 10 MB")
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}[ctype]
    photo_id = str(uuid.uuid4())
    path = f"{APP_NAME}/photos/{section}/{photo_id}.{ext}"
    try:
        result = put_object(path, data, ctype)
    except requests.HTTPError as e:
        logger.error(f"Storage upload failed: {e}")
        raise HTTPException(status_code=502, detail="Cloud storage rejected the upload — please retry")
    last = await db.photos.find_one({"section": section, "is_deleted": False}, sort=[("order", -1)])
    doc = {
        "id": photo_id,
        "section": section,
        "tag": (tag or None),
        "caption": (caption or None),
        "storage_path": result["path"],
        "content_type": ctype,
        "size": len(data),
        "order": (last["order"] + 1) if last else 0,
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.photos.insert_one(doc)
    cache_put(result["path"], data)
    doc.pop("_id", None)
    return doc


@api_router.delete("/admin/photos/{photo_id}")
async def delete_photo(photo_id: str, _: bool = Depends(require_admin)):
    res = await db.photos.update_one({"id": photo_id}, {"$set": {"is_deleted": True}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"ok": True}


@api_router.patch("/admin/photos/{photo_id}/caption")
async def caption_photo(photo_id: str, body: CaptionInput, _: bool = Depends(require_admin)):
    await db.photos.update_one({"id": photo_id}, {"$set": {"caption": body.caption}})
    return {"ok": True}


@api_router.patch("/admin/photos/reorder")
async def reorder_photos(body: ReorderInput, _: bool = Depends(require_admin)):
    for i, pid in enumerate(body.ids):
        await db.photos.update_one({"id": pid}, {"$set": {"order": i}})
    return {"ok": True}


# ---------------- Settings (links & videos) ----------------
class Settings(BaseModel):
    facebook: str = ""
    linkedin: str = ""
    videos: List[str] = Field(default_factory=list, max_length=12)


@api_router.get("/settings", response_model=Settings)
async def get_settings():
    doc = await db.settings.find_one({"id": "site"}, {"_id": 0, "id": 0})
    return doc or Settings()


@api_router.put("/admin/settings", response_model=Settings)
async def put_settings(body: Settings, _: bool = Depends(require_admin)):
    data = body.model_dump()
    data["videos"] = [v.strip() for v in data["videos"] if v.strip()]
    await db.settings.update_one({"id": "site"}, {"$set": data}, upsert=True)
    return data


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.photos.create_index([("section", 1), ("is_deleted", 1), ("order", 1)])
    await db.enquiries.create_index("timestamp")
    try:
        init_storage()
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
