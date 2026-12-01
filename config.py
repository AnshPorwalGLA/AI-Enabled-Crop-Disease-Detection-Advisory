from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "crop_disease.keras"
CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"
UPLOAD_DIR = BASE_DIR / "uploads"
DB_PATH = BASE_DIR / "agrivision.db"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MODEL_DIR.mkdir(parents=True, exist_ok=True)
