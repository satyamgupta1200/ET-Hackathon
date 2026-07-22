import cv2
import numpy as np
from app.services.yolo_inference import Detection

def detect_fire_smoke(frame: np.ndarray, detections: list[Detection]) -> dict:
  # Check if model output has explicit fire/smoke classes
  for d in detections:
    label = d.label.lower()
    if label in ["fire", "smoke"] and d.confidence >= 0.5:
      return {
        "fireDetected": label == "fire",
        "smokeDetected": label == "smoke",
        "confidence": d.confidence,
        "method": "YOLO"
      }

  # Fallback: HSV color-space heuristic approximation
  try:
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    
    # Fire Color Heuristic: Red/Orange (Hue 0-10 or 170-180, Saturation 100-255, Value 100-255)
    lower_red1 = np.array([0, 100, 100])
    upper_red1 = np.array([10, 255, 255])
    lower_red2 = np.array([170, 100, 100])
    upper_red2 = np.array([180, 255, 255])
    
    mask1 = cv2.inRange(hsv, lower_red1, upper_red1)
    mask2 = cv2.inRange(hsv, lower_red2, upper_red2)
    red_mask = mask1 + mask2
    
    red_pixel_ratio = np.sum(red_mask > 0) / (frame.shape[0] * frame.shape[1])
    
    # If more than 1% of the frame is red/orange, classify as fire warning fallback
    if red_pixel_ratio > 0.01:
      return {
        "fireDetected": True,
        "smokeDetected": False,
        "confidence": float(red_pixel_ratio * 10),
        "method": "HSV_Heuristic"
      }
  except Exception as e:
    # Fail-safe
    pass

  return {
    "fireDetected": False,
    "smokeDetected": False,
    "confidence": 0.0,
    "method": "None"
  }
