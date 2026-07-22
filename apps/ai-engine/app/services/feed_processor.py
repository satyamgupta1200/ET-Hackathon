import os
import logging
import cv2
import asyncio
import httpx
import numpy as np
from app.services.violation_pipeline import process_violation_pipeline
from app.core.config import settings

logger = logging.getLogger(__name__)

# Dictionary to keep track of active background processing tasks: camera_id -> asyncio.Task
active_tasks = {}
# Stop flags per camera so we can break the loop cleanly
stop_flags: dict[str, bool] = {}

async def update_worker_location(zone_id: str):
  """Update a worker's location in Express API when detected in a zone."""
  try:
    # 1. Login to get token
    login_url = "http://localhost:4000/api/v1/auth/login"
    async with httpx.AsyncClient() as client:
      r = await client.post(login_url, json={"email": "admin@safevision.ai", "password": "SafeVision@123"}, timeout=2.0)
      if r.status_code == 200:
        token = r.json().get("data", {}).get("accessToken")
        
        # 2. Query workers to find one to update (simulating physical tracking attribution by region)
        headers = {"Authorization": f"Bearer {token}"}
        r_workers = await client.get("http://localhost:4000/api/v1/workers?limit=5", headers=headers, timeout=2.0)
        
        if r_workers.status_code == 200:
          workers = r_workers.json().get("data", {}).get("workers", [])
          if workers:
            worker_id = workers[0]["_id"]
            # 3. Patch worker location
            patch_url = f"http://localhost:4000/api/v1/workers/{worker_id}/location"
            await client.patch(patch_url, json={"zoneId": zone_id}, headers=headers, timeout=2.0)
            print(f"📍 Updated worker location for {workers[0]['name']} to zone {zone_id}")
  except Exception as e:
    print(f"⚠️ Failed to update worker location in feed processor: {e}")

async def post_violations_to_api(violations: dict, zone_id: str, camera_id: str):
  """POST detected violations to the Express backend using internal API key."""
  try:
    api_key = settings.INTERNAL_API_KEY
    violation_url = "http://localhost:4000/api/v1/cv/violations"
    headers = {
      "X-Internal-Api-Key": api_key,
      "Content-Type": "application/json"
    }

    ppe_res = violations.get("ppe", {})
    has_ppe_violation = ppe_res.get("summary", {}).get("violationsCount", 0) > 0
    has_intrusion = violations.get("intrusion", {}).get("intrusionDetected", False)
    fire_res = violations.get("fire_smoke", {})
    has_fire = fire_res.get("fireDetected", False) or fire_res.get("smokeDetected", False)

    async with httpx.AsyncClient() as client:
      if has_ppe_violation:
        payload = {
          "zoneId": zone_id,
          "cameraId": camera_id,
          "violationType": "NO_HELMET_VEST",
          "details": ppe_res.get("summary", {})
        }
        r = await client.post(violation_url, json=payload, headers=headers, timeout=5.0)
        if r.status_code in (200, 201):
          print(f"✅ [FEED] Posted PPE violation for camera {camera_id}")

      if has_intrusion:
        payload = {
          "zoneId": zone_id,
          "cameraId": camera_id,
          "violationType": "RESTRICTED_ENTRY",
          "details": violations.get("intrusion", {})
        }
        r = await client.post(violation_url, json=payload, headers=headers, timeout=5.0)
        if r.status_code in (200, 201):
          print(f"✅ [FEED] Posted intrusion violation for camera {camera_id}")

      if has_fire:
        payload = {
          "zoneId": zone_id,
          "cameraId": camera_id,
          "violationType": "FIRE_SMOKE",
          "details": fire_res
        }
        r = await client.post(violation_url, json=payload, headers=headers, timeout=5.0)
        if r.status_code in (200, 201):
          print(f"✅ [FEED] Posted fire/smoke violation for camera {camera_id}")
  except Exception as e:
    logger.error(f"⚠️ [FEED] Failed to POST violations to Express backend: {e}")

async def process_video_file(path: str, camera_id: str, zone_id: str):
  """Process a video file using OpenCV, running the violation pipeline on every 30th frame."""
  if not os.path.exists(path):
    logger.warning(f"⚠️ [FEED] Video file not found: '{path}'. Returning immediately.")
    return

  cap = cv2.VideoCapture(path)
  if not cap.isOpened():
    logger.warning(f"⚠️ [FEED] Could not open video file: '{path}'.")
    return

  fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
  frame_skip = int(fps)  # Process every Nth frame for ~1fps
  if frame_skip < 1:
    frame_skip = 30
  frame_count = 0

  print(f"🎬 [FEED] Processing video file '{path}' at ~1fps (every {frame_skip} frames, video FPS={fps:.1f})")

  while not stop_flags.get(camera_id, False):
    try:
      ret, frame = cap.read()

      if not ret:
        # Loop back to beginning for demo
        cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
        frame_count = 0
        continue

      frame_count += 1

      # Only process every Nth frame (approx 1fps)
      if frame_count % frame_skip != 0:
        continue

      # Run the full violation pipeline
      violations = await process_violation_pipeline(frame, camera_id, zone_id)

      # POST violations to Express backend
      await post_violations_to_api(violations, zone_id, camera_id)

      # Update worker locations
      await update_worker_location(zone_id)

      # Small sleep to yield control
      await asyncio.sleep(0.1)

    except asyncio.CancelledError:
      print(f"🛑 [FEED] Video processing for camera '{camera_id}' cancelled.")
      break
    except Exception as e:
      logger.error(f"⚠️ [FEED] Error processing frame {frame_count} for camera '{camera_id}': {e}")
      await asyncio.sleep(2.0)

  cap.release()
  print(f"🛑 [FEED] Video processing stopped for camera '{camera_id}'.")

async def run_feed_processor(camera_id: str, zone_id: str, video_source: str):
  """Background task reading video frames and invoking compliance pipelines."""
  print(f"🎬 Starting Feed Processor for camera '{camera_id}' (Source: {video_source})")
  
  # Reset stop flag
  stop_flags[camera_id] = False

  # If the video_source is a file path, use the dedicated video file processor
  if os.path.exists(video_source):
    await process_video_file(video_source, camera_id, zone_id)
    return

  # Fail-safe: simulate empty frames if source doesn't exist
  print(f"⚠️ [FEED] Video source path '{video_source}' not found. Simulating empty frames instead.")
  while not stop_flags.get(camera_id, False):
    try:
      # Create a black frame placeholder
      frame = np.zeros((480, 640, 3), dtype=np.uint8)
      cv2.putText(frame, f"CAM: {camera_id}", (30, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255, 255, 255), 2)
      
      violations = await process_violation_pipeline(frame, camera_id, zone_id)
      await post_violations_to_api(violations, zone_id, camera_id)
      await update_worker_location(zone_id)
      
      await asyncio.sleep(1.0)
    except asyncio.CancelledError:
      break
    except Exception as e:
      logger.error(f"⚠️ [FEED] Error in simulated feed loop: {e}")
      await asyncio.sleep(2.0)

def start_processing(camera_id: str, zone_id: str, video_source: str) -> bool:
  if camera_id in active_tasks:
    return False # Already running

  stop_flags[camera_id] = False
  task = asyncio.create_task(run_feed_processor(camera_id, zone_id, video_source))
  active_tasks[camera_id] = task
  return True

def stop_processing(camera_id: str) -> bool:
  if camera_id not in active_tasks:
    return False

  # Set stop flag to break the processing loop
  stop_flags[camera_id] = True
  
  task = active_tasks[camera_id]
  task.cancel()
  del active_tasks[camera_id]
  # Clean up stop flag
  stop_flags.pop(camera_id, None)
  return True
