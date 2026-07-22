import os
import cv2
import tempfile
import httpx
import numpy as np
from app.services.yolo_inference import yolo_inference
from app.services.ppe_detector import check_ppe_compliance
from app.services.restricted_area_detector import check_restricted_intrusion
from app.services.fire_smoke_detector import detect_fire_smoke

def draw_annotations(frame: np.ndarray, ppe_res: dict, restricted_res: dict, fire_res: dict) -> np.ndarray:
  annotated = frame.copy()
  
  # 1. Draw PPE bounding boxes
  for p in ppe_res.get("persons", []):
    x1, y1, x2, y2 = map(int, p["personBbox"])
    compliant = p["compliant"]
    color = (0, 255, 0) if compliant else (0, 0, 255) # Green if compliant, Red if violation
    
    cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)
    label_text = "PPE OK" if compliant else "PPE VIOLATION"
    cv2.putText(annotated, label_text, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

  # 2. Draw Intrusion banner if detected
  if restricted_res.get("intrusionDetected"):
    cv2.putText(annotated, "🚨 RESTRICTED AREA INTRUSION 🚨", (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 165, 255), 3)

  # 3. Draw Fire/Smoke banner if detected
  if fire_res.get("fireDetected") or fire_res.get("smokeDetected"):
    banner = "🚨 FIRE DETECTED 🚨" if fire_res.get("fireDetected") else "🚨 SMOKE DETECTED 🚨"
    cv2.putText(annotated, banner, (50, 100), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 255), 3)

  return annotated

async def upload_evidence(frame: np.ndarray, token: str) -> str:
  # Write frame to a temp file
  with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
    tmp_path = tmp.name
  
  try:
    cv2.imwrite(tmp_path, frame)
    
    # Upload to Express API
    upload_url = "http://localhost:4000/api/v1/uploads"
    files = {"file": ("violation.jpg", open(tmp_path, "rb"), "image/jpeg")}
    data = {"category": "violations"}
    headers = {"Authorization": f"Bearer {token}"}
    
    async with httpx.AsyncClient() as client:
      r = await client.post(upload_url, files=files, data=data, headers=headers, timeout=5.0)
      if r.status_code == 201:
        return r.json().get("data", {}).get("url", "")
  except Exception as e:
    print(f"⚠️ Failed to upload evidence image: {e}")
  finally:
    if os.path.exists(tmp_path):
      os.remove(tmp_path)
  return ""

async def post_violation_event(token: str, zone_id: str, camera_id: str, violation_type: str, evidence_url: str):
  try:
    violation_url = "http://localhost:4000/api/v1/cv/violations"
    payload = {
      "zoneId": zone_id,
      "cameraId": camera_id,
      "violationType": violation_type,
      "evidenceImageUrl": evidence_url
    }
    headers = {
      "Authorization": f"Bearer {token}",
      "Content-Type": "application/json"
    }
    
    async with httpx.AsyncClient() as client:
      r = await client.post(violation_url, json=payload, headers=headers, timeout=5.0)
      if r.status_code == 201 or r.status_code == 200:
        print(f"✅ Logged violation: '{violation_type}' to Node API.")
  except Exception as e:
    print(f"⚠️ Failed to post violation to Express backend: {e}")

async def process_violation_pipeline(frame: np.ndarray, camera_id: str, zone_id: str, requires_mask: bool = False):
  # 1. Run YOLO object detections
  detections = yolo_inference.detect(frame)

  # 2. Check PPE compliance
  ppe_res = check_ppe_compliance(detections, requires_mask)

  # 3. Check intrusion
  restricted_res = check_restricted_intrusion(camera_id, detections)

  # 4. Check fire / smoke
  fire_res = detect_fire_smoke(frame, detections)

  # 5. Annotate frame
  annotated_frame = draw_annotations(frame, ppe_res, restricted_res, fire_res)

  # Check if violation exists
  has_ppe_violation = ppe_res["summary"]["violationsCount"] > 0
  has_intrusion = restricted_res["intrusionDetected"]
  has_fire_smoke = fire_res["fireDetected"] or fire_res["smokeDetected"]

  if has_ppe_violation or has_intrusion or has_fire_smoke:
    # 6. Login to get token for Node backend uploads
    try:
      async with httpx.AsyncClient() as client:
        r = await client.post("http://localhost:4000/api/v1/auth/login", json={
          "email": "admin@safevision.ai",
          "password": "SafeVision@123"
        }, timeout=2.0)
        token = r.json().get("data", {}).get("accessToken") if r.status_code == 200 else ""
        
        if token:
          # Upload screenshot
          url = await upload_evidence(annotated_frame, token)
          
          # POST violation events to Node API
          if has_ppe_violation:
            await post_violation_event(token, zone_id, camera_id, "NO_HELMET_VEST", url)
          if has_intrusion:
            await post_violation_event(token, zone_id, camera_id, "RESTRICTED_ENTRY", url)
          if has_fire_smoke:
            # Fire detection triggers CRITICAL alert immediately
            await post_violation_event(token, zone_id, camera_id, "FIRE_SMOKE", url)
    except Exception as e:
      print(f"⚠️ Violation pipeline posting failed: {e}")

  return {
    "ppe": ppe_res,
    "intrusion": restricted_res,
    "fire_smoke": fire_res
  }
