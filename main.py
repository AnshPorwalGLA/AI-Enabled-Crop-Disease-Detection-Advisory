from pathlib import Path
from uuid import uuid4
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from .config import UPLOAD_DIR
from .database import init_db, add_scan, get_scans
from .predictor import predict_image, get_mode
from .advisor import get_advisory
from .weather import get_weather

app = FastAPI(title="AgriVision AI API", version="1.0.0",
              description="Crop disease detection and farmer advisory API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)

@app.on_event("startup")
def startup():
    init_db()

@app.get("/")
def root():
    return {"name": "AgriVision AI", "status": "running", "docs": "/docs"}

@app.get("/api/health")
def health():
    return {"status": "ok", "prediction_mode": get_mode()}

@app.post("/api/predict")
async def predict(file: UploadFile = File(...), language: str = Query("en", pattern="^(en|hi)$")):
    allowed = {"image/jpeg", "image/png", "image/webp"}
    if file.content_type not in allowed:
        raise HTTPException(400, "Upload a JPG, PNG or WEBP image.")
    content = await file.read()
    if len(content) > 8 * 1024 * 1024:
        raise HTTPException(413, "Image must be smaller than 8 MB.")
    suffix = Path(file.filename or "leaf.jpg").suffix.lower()
    if suffix not in {".jpg", ".jpeg", ".png", ".webp"}:
        suffix = ".jpg"
    path = UPLOAD_DIR / f"{uuid4().hex}{suffix}"
    path.write_bytes(content)
    try:
        result = predict_image(path)
    except ValueError as exc:
        path.unlink(missing_ok=True)
        raise HTTPException(400, str(exc))
    class_name = result["class_name"]
    advisory = get_advisory(class_name, language)
    scan_id = add_scan(file.filename or "leaf image", advisory["crop"], advisory["disease"],
                       result["confidence"], result["mode"])
    return {
        "id": scan_id, "filename": file.filename, "class_name": class_name,
        "crop": advisory["crop"], "disease": advisory["disease"],
        "confidence": round(result["confidence"] * 100, 2),
        "mode": result["mode"], "advisory": advisory
    }

@app.get("/api/history")
def history(limit: int = Query(20, ge=1, le=100)):
    return {"items": get_scans(limit)}

@app.get("/api/weather")
def weather(latitude: float = 27.4924, longitude: float = 77.6737):
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        raise HTTPException(400, "Invalid coordinates.")
    return get_weather(latitude, longitude)

@app.get("/api/advisory/{class_name:path}")
def advisory(class_name: str, language: str = Query("en", pattern="^(en|hi)$")):
    return get_advisory(class_name, language)
