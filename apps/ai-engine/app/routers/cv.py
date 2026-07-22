import base64
import cv2
import numpy as np
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from app.core.security import verify_internal_api_key
from app.services.yolo_inference import yolo_inference
from app.services.ppe_detector import check_ppe_compliance
from app.services.restricted_area_detector import check_restricted_intrusion
from app.services.fire_smoke_detector import detect_fire_smoke
from app.services.feed_processor import start_processing, stop_processing

router = APIRouter(prefix="/internal/v1/cv", tags=["Computer Vision"], dependencies=[Depends(verify_internal_api_key)])

class ImagePayload(BaseModel):
  image: str # Base64 encoded string

class PPEPayload(BaseModel):
  image: str
  requiresMask: bool = False

class IntrusionPayload(BaseModel):
  image: str
  cameraId: str

class StartFeedPayload(BaseModel):
  cameraId: str
  zoneId: str
  videoSource: str # File path or RTSP URL

def get_image_from_base64(base64_str: str) -> np.ndarray:
  try:
    if "," in base64_str:
      base64_str = base64_str.split(",")[1]
    img_bytes = base64.b64decode(base64_str)
    np_arr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if img is None:
      raise ValueError("Decoded image is empty.")
    return img
  except Exception as e:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid base64 image data: {e}")

@router.post("/detect")
def detect_objects(payload: ImagePayload):
  frame = get_image_from_base64(payload.image)
  detections = yolo_inference.detect(frame)
  return {"detections": [d.dict() for d in detections]}

@router.post("/ppe-check")
def ppe_compliance_check(payload: PPEPayload):
  frame = get_image_from_base64(payload.image)
  detections = yolo_inference.detect(frame)
  return check_ppe_compliance(detections, payload.requiresMask)

@router.post("/restricted-area-check")
def restricted_area_check(payload: IntrusionPayload):
  frame = get_image_from_base64(payload.image)
  detections = yolo_inference.detect(frame)
  return check_restricted_intrusion(payload.cameraId, detections)

@router.post("/fire-smoke-check")
def fire_smoke_check(payload: ImagePayload):
  frame = get_image_from_base64(payload.image)
  detections = yolo_inference.detect(frame)
  return detect_fire_smoke(frame, detections)

@router.post("/process-feed")
async def start_feed(payload: StartFeedPayload):
  started = start_processing(payload.cameraId, payload.zoneId, payload.videoSource)
  if not started:
    raise HTTPException(status_code=400, detail=f"Feed processor for camera {payload.cameraId} is already running.")
  return {"success": True, "message": f"Started processing camera feed: {payload.cameraId}"}

@router.post("/stop-feed")
async def stop_feed(payload: dict):
  camera_id = payload.get("cameraId")
  if not camera_id:
    raise HTTPException(status_code=400, detail="cameraId is required.")
  stopped = stop_processing(camera_id)
  if not stopped:
    raise HTTPException(status_code=400, detail=f"Feed processor for camera {camera_id} is not running.")
  return {"success": True, "message": f"Stopped processing camera feed: {camera_id}"}

