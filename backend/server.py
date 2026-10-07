from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import asyncio
import hmac
import time
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import jwt
import requests
from fastapi import FastAPI, APIRouter, Depends, File, Form, HTTPException, Request, Response, UploadFile
from starlette.middleware.cors import CORSMiddleware
from starlette.middleware.gzip import GZipMiddleware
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


MEDIA_DIR = ROOT_DIR / "media_cache"
TMP_DIR = ROOT_DIR / "upload_tmp"
MEDIA_DIR.mkdir(exist_ok=True)
TMP_DIR.mkdir(exist_ok=True)


def ensure_local(storage_path: str) -> Path:
    p = MEDIA_DIR / Path(storage_path).name
    if not p.exists():
        p.write_bytes(get_object(storage_path))
    return p


WEBP_MAX_EDGE = 1600


def ensure_webp(src: Path) -> Optional[Path]:
    out = MEDIA_DIR / f"{src.stem}.webp"
    if out.exists():
        return out
    try:
        from PIL import Image, ImageOps
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
            im.thumbnail((WEBP_MAX_EDGE, WEBP_MAX_EDGE))
            tmp = out.with_suffix(".tmp")
            im.save(tmp, "WEBP", quality=82, method=4)
            tmp.replace(out)
        return out
    except Exception as e:  # noqa: BLE001
        logger.warning(f"WebP conversion skipped for {src.name}: {e}")
        return None


def serve_local(path: Path, media_type: str, range_header: Optional[str]) -> Response:
    size = path.stat().st_size
    headers = {"Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable", "Vary": "Accept"}
    if range_header and range_header.startswith("bytes="):
        try:
            start_s, end_s = range_header[6:].split("-", 1)
            start = int(start_s) if start_s else 0
            end = int(end_s) if end_s else min(start + 4 * 1024 * 1024 - 1, size - 1)
            end = min(end, size - 1)
            if start > end or start >= size:
                raise ValueError
        except ValueError:
            return Response(status_code=416, headers={"Content-Range": f"bytes */{size}"})
        with open(path, "rb") as f:
            f.seek(start)
            chunk = f.read(end - start + 1)
        headers["Content-Range"] = f"bytes {start}-{end}/{size}"
        return Response(content=chunk, status_code=206, media_type=media_type, headers=headers)
    return Response(content=path.read_bytes(), media_type=media_type, headers=headers)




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
    school: str = ""
    subject: str
    contact: str
    status: str = "new"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=1)
    cls: str = Field(min_length=1)
    school: str = Field(default="", max_length=120)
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
SECTIONS = {"gallery", "social", "students", "results", "banner", "reviews", "couple", "founder2", "fees", "vision", "faculty", "toppers", "founder", "cofounder", "payment_upi", "payment_cash", "logo", "roadmap", "beyond", "announcement"}
VIDEO_SECTIONS = {"gallery", "social", "students"}
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
VIDEO_TYPES = {"video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov"}
MAX_BYTES = 10 * 1024 * 1024
MAX_VIDEO_BYTES = 80 * 1024 * 1024
CHUNK_MAX = 6 * 1024 * 1024


class Photo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    section: str
    kind: str = "image"
    poster: bool = False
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
async def photo_file(photo_id: str, request: Request):
    doc = await db.photos.find_one({"id": photo_id, "is_deleted": False}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Photo not found")
    path = ensure_local(doc["storage_path"])
    ctype = doc["content_type"]
    if ctype in ALLOWED_TYPES and ctype != "image/webp" and "image/webp" in request.headers.get("accept", ""):
        webp = await asyncio.to_thread(ensure_webp, path)
        if webp is not None:
            return serve_local(webp, "image/webp", None)
    return serve_local(path, ctype, request.headers.get("range"))


@api_router.get("/photos/{photo_id}/poster")
async def photo_poster(photo_id: str, request: Request):
    doc = await db.photos.find_one({"id": photo_id, "is_deleted": False}, {"_id": 0})
    if not doc or not doc.get("poster_path"):
        raise HTTPException(status_code=404, detail="Poster not found")
    path = ensure_local(doc["poster_path"])
    if "image/webp" in request.headers.get("accept", ""):
        webp = await asyncio.to_thread(ensure_webp, path)
        if webp is not None:
            return serve_local(webp, "image/webp", None)
    return serve_local(path, "image/jpeg", None)


async def next_order(section: str) -> int:
    last = await db.photos.find_one({"section": section, "is_deleted": False}, sort=[("order", -1)])
    return (last["order"] + 1) if last else 0


@api_router.post("/admin/uploads/chunk")
async def upload_chunk(
    upload_id: str = Form(...),
    index: int = Form(...),
    file: UploadFile = File(...),
    _: bool = Depends(require_admin),
):
    if not upload_id.replace("-", "").isalnum() or index < 0 or index > 200:
        raise HTTPException(status_code=400, detail="Bad chunk")
    data = await file.read()
    if len(data) > CHUNK_MAX:
        raise HTTPException(status_code=413, detail="Chunk too large")
    d = TMP_DIR / upload_id
    d.mkdir(exist_ok=True)
    (d / f"{index:04d}.part").write_bytes(data)
    return {"ok": True, "index": index}


@api_router.post("/admin/uploads/complete", response_model=Photo)
async def upload_complete(
    upload_id: str = Form(...),
    total_chunks: int = Form(...),
    section: str = Form(...),
    content_type: str = Form(...),
    caption: Optional[str] = Form(None),
    poster: Optional[UploadFile] = File(None),
    _: bool = Depends(require_admin),
):
    if section not in VIDEO_SECTIONS:
        raise HTTPException(status_code=400, detail="Videos are only allowed in Gallery and Social Work")
    ctype = content_type.lower()
    if ctype not in VIDEO_TYPES:
        raise HTTPException(status_code=400, detail="Only MP4, WEBM or MOV videos are allowed")
    d = TMP_DIR / upload_id
    parts = [d / f"{i:04d}.part" for i in range(total_chunks)]
    if not d.exists() or not all(p.exists() for p in parts):
        raise HTTPException(status_code=400, detail="Upload incomplete — some chunks are missing, please retry")
    data = b"".join(p.read_bytes() for p in parts)
    for p in parts:
        p.unlink(missing_ok=True)
    d.rmdir()
    if len(data) > MAX_VIDEO_BYTES:
        raise HTTPException(status_code=413, detail="Video is larger than 80 MB")
    photo_id = str(uuid.uuid4())
    path = f"{APP_NAME}/videos/{section}/{photo_id}.{VIDEO_TYPES[ctype]}"
    poster_path = None
    try:
        result = put_object(path, data, ctype)
        if poster is not None:
            pdata = await poster.read()
            if pdata:
                poster_path = put_object(f"{APP_NAME}/videos/{section}/{photo_id}_poster.jpg", pdata, "image/jpeg")["path"]
                (MEDIA_DIR / Path(poster_path).name).write_bytes(pdata)
    except requests.HTTPError as e:
        logger.error(f"Storage upload failed: {e}")
        raise HTTPException(status_code=502, detail="Cloud storage rejected the upload — please retry")
    (MEDIA_DIR / Path(result["path"]).name).write_bytes(data)
    doc = {
        "id": photo_id,
        "section": section,
        "kind": "video",
        "poster": poster_path is not None,
        "poster_path": poster_path,
        "tag": None,
        "caption": (caption or None),
        "storage_path": result["path"],
        "content_type": ctype,
        "size": len(data),
        "order": await next_order(section),
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.photos.insert_one(doc)
    doc.pop("_id", None)
    return doc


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
        "kind": "image",
        "poster": False,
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
    (MEDIA_DIR / Path(result["path"]).name).write_bytes(data)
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
DEFAULT_FEES = [
    {"course": "Class 1st to 6th", "fee": "₹40,000/-", "note": ""},
    {"course": "Class 7", "fee": "₹45,000", "note": ""},
    {"course": "Class 8", "fee": "₹45,000", "note": ""},
    {"course": "Class 9", "fee": "₹48,000", "note": ""},
    {"course": "Class 10", "fee": "₹48,000", "note": ""},
    {"course": "Applied Maths (Class 11 / 12)", "fee": "₹32,000 each", "note": ""},
    {"course": "Core Mathematics (Class 11 / 12)", "fee": "₹48,000 each", "note": ""},
    {"course": "IIT Mathematics (Class 11 / 12)", "fee": "₹60,000 each", "note": ""},
    {"course": "Commerce (Class 11 / 12)", "fee": "₹48,000 each", "note": ""},
    {"course": "IPMAT / NMIMS / CET / CUET", "fee": "₹1,21,000", "note": "2-year course fee"},
]
DEFAULT_FEE_NOTE = "Fees should never be a barrier for a deserving student. If your current financial situation makes it difficult, please talk to us openly — we'll try to find a solution that understands your situation."
DEFAULT_FEE_VALIDITY = "Fee is valid till 15th March 2027 (for 2026–27 admissions starting 15th March 2026)."


class FeeRow(BaseModel):
    course: str = Field(max_length=120)
    fee: str = Field(max_length=60)
    note: str = Field(default="", max_length=120)


class Settings(BaseModel):
    facebook: str = ""
    linkedin: str = ""
    videos: List[str] = Field(default_factory=list, max_length=12)
    driveLinks: dict = Field(default_factory=dict)
    fees: List[FeeRow] = Field(default_factory=lambda: [FeeRow(**f) for f in DEFAULT_FEES], max_length=40)
    feeNote: str = Field(default=DEFAULT_FEE_NOTE, max_length=600)
    feeValidity: str = Field(default=DEFAULT_FEE_VALIDITY, max_length=300)
    campusMaps: dict = Field(default_factory=dict)


@api_router.get("/settings", response_model=Settings)
async def get_settings():
    doc = await db.settings.find_one({"id": "site"}, {"_id": 0, "id": 0})
    return Settings(**doc) if doc else Settings()


@api_router.put("/admin/settings", response_model=Settings)
async def put_settings(body: Settings, _: bool = Depends(require_admin)):
    data = body.model_dump()
    data["videos"] = [v.strip() for v in data["videos"] if v.strip()]
    data["fees"] = [f for f in data["fees"] if f["course"].strip() or f["fee"].strip()]
    await db.settings.update_one({"id": "site"}, {"$set": data}, upsert=True)
    return data


# ---------------- Announcements ----------------
class Announcement(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    text: str = ""
    photo_id: Optional[str] = None
    ends_at: str
    created_at: str


class AnnouncementInput(BaseModel):
    text: str = Field(default="", max_length=400)
    photo_id: Optional[str] = None
    ends_at: datetime


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


@api_router.get("/announcements", response_model=List[Announcement])
async def list_active_announcements():
    return await db.announcements.find({"ends_at": {"$gt": _now_iso()}}, {"_id": 0}).sort("created_at", -1).to_list(50)


@api_router.get("/admin/announcements", response_model=List[Announcement])
async def list_all_announcements(_: bool = Depends(require_admin)):
    return await db.announcements.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)


@api_router.post("/admin/announcements", response_model=Announcement)
async def create_announcement(body: AnnouncementInput, _: bool = Depends(require_admin)):
    ends = body.ends_at if body.ends_at.tzinfo else body.ends_at.replace(tzinfo=timezone.utc)
    if ends <= datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="End date must be in the future")
    if not body.text.strip() and not body.photo_id:
        raise HTTPException(status_code=400, detail="Add announcement text or a poster image")
    if body.photo_id and not await db.photos.find_one({"id": body.photo_id, "section": "announcement", "is_deleted": False}):
        raise HTTPException(status_code=400, detail="Poster image not found — please upload it again")
    doc = {"id": str(uuid.uuid4()), "text": body.text.strip(), "photo_id": body.photo_id, "ends_at": ends.astimezone(timezone.utc).isoformat(), "created_at": _now_iso()}
    await db.announcements.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.delete("/admin/announcements/{aid}")
async def delete_announcement(aid: str, _: bool = Depends(require_admin)):
    doc = await db.announcements.find_one_and_delete({"id": aid})
    if not doc:
        raise HTTPException(status_code=404, detail="Announcement not found")
    if doc.get("photo_id"):
        await db.photos.update_one({"id": doc["photo_id"]}, {"$set": {"is_deleted": True}})
    return {"ok": True}


# ---------------- Faculty ----------------
SEED_FACULTY = [
    {"name": "Smrati Goyal", "subject": "", "qualification": "B.Com (Hons.)\nMBA (Financial Management)"},
    {"name": "Khushi Mangal", "subject": "", "qualification": "B.Voc in Banking and Finance\nB.Ed (Pursuing)\nMBA in Finance (Pursuing)"},
    {"name": "Suchita Bansal", "subject": "Commerce", "qualification": "B.Com, B.Ed, MTT (Montessori Teachers Training)"},
    {"name": "Dakshita Shrivastava", "subject": "", "qualification": "B.Sc (Biotechnology, Chemistry), M.Sc Chemistry (Pursuing)"},
    {"name": "Kalpana Rathore", "subject": "", "qualification": "M.A (Geography), MBA (HR)"},
    {"name": "Lavanya ma'am", "subject": "", "qualification": "BBA (FT), B.Ed (Pursuing)"},
    {"name": "Ananya Patel ma'am", "subject": "", "qualification": "B.A. (History Major)"},
    {"name": "Kunal Bansal", "subject": "", "qualification": "Pursuing BDS (Bachelor of Dental Surgery)"},
    {"name": "Rajesh Deshmukh", "subject": "Maths", "qualification": "BBA (FT), B.E. Civil Engineering, B.Ed (Pursuing)"},
    {"name": "Ankit Pasari", "subject": "", "qualification": "MBA (ITM, Mumbai)\nOnline Educator / Visiting Lecturer"},
    {"name": "Aditi ma'am", "subject": "", "qualification": ""},
    {"name": "Gaurav Makode", "subject": "", "qualification": "Pursuing BDS, 2nd Year"},
    {"name": "Chakresh Sir", "subject": "", "qualification": ""},
]


class Faculty(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    subject: str = ""
    qualification: str = ""
    order: int = 0


class FacultyInput(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    subject: str = Field(default="", max_length=80)
    qualification: str = Field(default="", max_length=600)


async def seed_faculty():
    if await db.faculty.count_documents({}) > 0:
        return
    for i, f in enumerate(SEED_FACULTY):
        fid = str(uuid.uuid4())
        await db.faculty.insert_one({"id": fid, "order": i, **f})
        await db.photos.update_many({"section": "faculty", "tag": f["name"]}, {"$set": {"tag": fid}})


@api_router.get("/faculty", response_model=List[Faculty])
async def list_faculty():
    return await db.faculty.find({}, {"_id": 0}).sort("order", 1).to_list(200)


@api_router.post("/admin/faculty", response_model=Faculty)
async def create_faculty(body: FacultyInput, _: bool = Depends(require_admin)):
    last = await db.faculty.find_one({}, sort=[("order", -1)])
    doc = {"id": str(uuid.uuid4()), "order": (last["order"] + 1) if last else 0, **body.model_dump()}
    await db.faculty.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.put("/admin/faculty/{fid}", response_model=Faculty)
async def update_faculty(fid: str, body: FacultyInput, _: bool = Depends(require_admin)):
    res = await db.faculty.update_one({"id": fid}, {"$set": body.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Faculty not found")
    return await db.faculty.find_one({"id": fid}, {"_id": 0})


@api_router.delete("/admin/faculty/{fid}")
async def delete_faculty(fid: str, _: bool = Depends(require_admin)):
    res = await db.faculty.delete_one({"id": fid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Faculty not found")
    await db.photos.update_many({"section": "faculty", "tag": fid}, {"$set": {"is_deleted": True}})
    return {"ok": True}


@api_router.patch("/admin/faculty/reorder")
async def reorder_faculty(body: ReorderInput, _: bool = Depends(require_admin)):
    for i, fid in enumerate(body.ids):
        await db.faculty.update_one({"id": fid}, {"$set": {"order": i}})
    return {"ok": True}


app.include_router(api_router)


class JsonGZip(GZipMiddleware):
    async def __call__(self, scope, receive, send):
        if scope["type"] == "http" and scope.get("path", "").startswith("/api/photos/"):
            return await self.app(scope, receive, send)
        return await super().__call__(scope, receive, send)


app.add_middleware(JsonGZip, minimum_size=1024)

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
    await seed_faculty()
    try:
        init_storage()
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
