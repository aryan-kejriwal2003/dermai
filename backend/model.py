import numpy as np
import tensorflow as tf
from PIL import Image
import json
import io
from typing import Dict, Any

MODEL_PATH = "model/skin_model.h5"
METADATA_PATH = "model/metadata.json"

_model = None
_metadata = None


def load_model():
    global _model, _metadata
    if _model is None:
        print("📦 Loading model...")
        _model = tf.keras.models.load_model(MODEL_PATH)
        with open(METADATA_PATH, "r") as f:
            _metadata = json.load(f)
        print("✅ Model loaded successfully.")
    return _model, _metadata


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((224, 224))
    arr = np.array(img) / 255.0
    return np.expand_dims(arr, axis=0).astype(np.float32)


def predict(image_bytes: bytes) -> Dict[str, Any]:
    model, metadata = load_model()

    img_array = preprocess_image(image_bytes)
    preds = model.predict(img_array, verbose=0)[0]

    class_names = metadata["class_names"]
    severity_map = metadata["severity"]
    disease_info = metadata["disease_info"]

    top_idx = int(np.argmax(preds))
    top_class = class_names[top_idx]
    confidence = float(preds[top_idx])

    all_predictions = [
        {"label": class_names[i], "confidence": float(preds[i])}
        for i in np.argsort(preds)[::-1]
    ]

    return {
        "prediction": top_class,
        "confidence": confidence,
        "severity": severity_map.get(top_class, "unknown"),
        "disease_info": disease_info.get(top_class, {}),
        "all_predictions": all_predictions[:4]
    }