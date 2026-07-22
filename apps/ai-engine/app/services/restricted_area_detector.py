import os
import json
import httpx
from app.services.yolo_inference import Detection

CONFIG_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "data", "camera_zones_config.json")

def load_camera_config() -> dict:
  if os.path.exists(CONFIG_PATH):
    try:
      with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        return json.load(f)
    except:
      pass
  return {}

def is_point_in_polygon(x: float, y: float, polygon: list[list[float]]) -> bool:
  """Ray-casting algorithm for point-in-polygon check."""
  n = len(polygon)
  inside = False
  p1x, p1y = polygon[0]
  for i in range(n + 1):
    p2x, p2y = polygon[i % n]
    if y > min(p1y, p2y):
      if y <= max(p1y, p2y):
        if x <= max(p1x, p2x):
          if p1y != p2y:
            xinters = (y - p1y) * (p2x - p1x) / (p2y - p1y) + p1x
          if p1x == p2x or x <= xinters:
            inside = not inside
    p1x, p1y = p2x, p2y
  return inside

def has_active_permit(zone_id: str) -> bool:
  """Queries Node API to check if an active APPROVED permit exists for this zone."""
  try:
    # 1. Login to get token
    login_url = "http://localhost:4000/api/v1/auth/login"
    r = httpx.post(login_url, json={"email": "admin@safevision.ai", "password": "SafeVision@123"}, timeout=2.0)
    if r.status_code == 200:
      token = r.json().get("data", {}).get("accessToken")
      
      # 2. Get active permits
      permits_url = f"http://localhost:4000/api/v1/permits?zone={zone_id}&status=APPROVED"
      headers = {"Authorization": f"Bearer {token}"}
      r_permits = httpx.get(permits_url, headers=headers, timeout=2.0)
      if r_permits.status_code == 200:
        permits = r_permits.json().get("data", [])
        return len(permits) > 0
  except Exception as e:
    print(f"⚠️ Failed to query active permits from Node API: {e}")
  return False

def check_restricted_intrusion(camera_id: str, detections: list[Detection]) -> dict:
  config = load_camera_config()
  cam_cfg = config.get(camera_id)
  
  if not cam_cfg:
    return {
      "intrusionDetected": False,
      "personCount": 0
    }

  polygon = cam_cfg.get("polygon", [])
  zone_id = cam_cfg.get("zoneId")
  
  people = [d for d in detections if d.label.lower() == "person"]
  intrusion_detected = False
  intruder_count = 0

  # Check active permits to suppress intrusion flags
  active_permit = has_active_permit(zone_id)

  for p in people:
    # Foot point is the bottom center of the bounding box
    x1, y1, x2, y2 = p.bbox
    foot_x = (x1 + x2) / 2.0
    foot_y = y2

    if is_point_in_polygon(foot_x, foot_y, polygon):
      intruder_count += 1
      if not active_permit:
        # Suppress intrusion flag if active permit is present
        intrusion_detected = True

  return {
    "intrusionDetected": intrusion_detected,
    "personCount": intruder_count
  }
