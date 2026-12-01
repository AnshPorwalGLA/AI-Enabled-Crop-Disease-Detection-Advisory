import json
import random
from pathlib import Path
from PIL import Image, UnidentifiedImageError
from .config import MODEL_PATH, CLASS_NAMES_PATH

_model = None
_classes = None
_model_error = None

def load_model():
    global _model, _classes, _model_error
    if _model is not None:
        return
    if not MODEL_PATH.exists() or not CLASS_NAMES_PATH.exists():
        return
    try:
        import tensorflow as tf
        _model = tf.keras.models.load_model(MODEL_PATH)
        _classes = json.loads(CLASS_NAMES_PATH.read_text(encoding="utf-8"))
    except Exception as exc:
        _model_error = str(exc)

def get_mode():
    load_model()
    if _model is not None:
        return "MODEL"
    return "DEMO"

def predict_image(image_path: Path):
    try:
        image = Image.open(image_path).convert("RGB")
        image.verify()
        image = Image.open(image_path).convert("RGB").resize((224, 224))
    except (UnidentifiedImageError, OSError):
        raise ValueError("Please upload a valid JPG, PNG or WEBP image.")

    load_model()
    if _model is not None:
        import numpy as np
        arr = np.asarray(image, dtype="float32") / 255.0
        probs = _model.predict(arr[None, ...], verbose=0)[0]
        idx = int(np.argmax(probs))
        return {"class_name": _classes[idx], "confidence": float(probs[idx]), "mode": "MODEL"}

    # Deterministic demonstration result so the end-to-end interface can be tested.
    # This is intentionally labelled DEMO and is not a diagnosis.
    demo_classes = ["Tomato___Early_blight", "Tomato___Late_blight", "Potato___Early_blight", "healthy"]
    seed = sum(image.resize((8, 8)).convert("L").getdata()) % len(demo_classes)
    return {"class_name": demo_classes[seed], "confidence": 0.50, "mode": "DEMO"}
