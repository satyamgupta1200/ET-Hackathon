import os
import time
import logging
import numpy as np
from pydantic import BaseModel
from ultralytics import YOLO
from app.core.config import settings

logger = logging.getLogger(__name__)

class Detection(BaseModel):
  label: str
  confidence: float
  bbox: list[float] # [x1, y1, x2, y2]

class YOLOInference:
  _instance = None

  def __new__(cls, *args, **kwargs):
    if not cls._instance:
      cls._instance = super(YOLOInference, cls).__new__(cls, *args, **kwargs)
    return cls._instance

  def __init__(self):
    weights_path = settings.YOLO_WEIGHTS_PATH
    fallback_path = os.path.join(os.path.dirname(__file__), "..", "..", "data", "models", "yolov8n.pt")
    fallback_path = os.path.abspath(fallback_path)

    if os.path.exists(weights_path):
      print(f"[YOLO] Loading weights from: {weights_path}")
      self.model = YOLO(weights_path)
    elif os.path.exists(fallback_path):
      print(f"[YOLO] Loading weights from fallback: {fallback_path}")
      self.model = YOLO(fallback_path)
    else:
      print(f"[YOLO] Weights not found at '{weights_path}'. Downloading yolov8n.pt via ultralytics...")
      os.makedirs(os.path.dirname(fallback_path), exist_ok=True)
      self.model = YOLO("yolov8n.pt")
      # Copy downloaded weights to data/models/ for future use
      try:
        import shutil
        downloaded_path = "yolov8n.pt"
        if os.path.exists(downloaded_path):
          shutil.copy2(downloaded_path, fallback_path)
          print(f"[YOLO] Saved weights to {fallback_path}")
      except Exception as e:
        logger.warning(f"[YOLO] Could not copy downloaded weights: {e}")

    print(f"[YOLO] Model loaded successfully.")

  def detect(self, frame: np.ndarray, confidence_threshold=0.5) -> list[Detection]:
    """Runs frame inference on CPU. Never raises — returns [] on error."""
    start_time = time.time()
    try:
      results = self.model(frame, verbose=False, conf=confidence_threshold)
      detections = []

      if not results:
        duration_ms = int((time.time() - start_time) * 1000)
        print(f"[YOLO] Inference completed in {duration_ms} ms — 0 detections (empty results)")
        return detections

      for r in results:
        boxes = r.boxes
        for box in boxes:
          cls_id = int(box.cls[0])
          label = self.model.names[cls_id]
          conf = float(box.conf[0])
          xyxy = box.xyxy[0].tolist()

          detections.append(Detection(
            label=label,
            confidence=conf,
            bbox=xyxy
          ))

      duration_ms = int((time.time() - start_time) * 1000)
      print(f"[YOLO] Inference completed in {duration_ms} ms — {len(detections)} detections")
      return detections
    except Exception as e:
      duration_ms = int((time.time() - start_time) * 1000)
      logger.error(f"[YOLO] Inference FAILED in {duration_ms} ms: {e}")
      return []

yolo_inference = YOLOInference()
