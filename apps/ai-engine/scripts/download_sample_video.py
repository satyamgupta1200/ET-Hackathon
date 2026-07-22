"""
Download a sample construction worker video for SafeVision AI demo.

The yolov8n.pt model detects COCO classes including 'person'. The PPE
detector runs in DEMO MODE and synthesises helmet/vest attributes for
every detected person. Any MP4 with visible people works.

Recommended free Pexels videos (no login required):
  https://www.pexels.com/download/video/3692970/
  https://www.pexels.com/download/video/8479022/
  https://www.pexels.com/download/video/7642013/

If the automatic download fails, manually download any MP4 from:
  https://www.pexels.com/search/videos/construction+worker/
and save it to:
  apps/ai-engine/data/sample_videos/workers.mp4
"""

import urllib.request
import os

SAVE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "sample_videos"))
SAVE_PATH = os.path.join(SAVE_DIR, "workers.mp4")

# Pexels free-to-use construction workers video
VIDEO_URL = "https://www.pexels.com/download/video/3692970/"

def main():
  os.makedirs(SAVE_DIR, exist_ok=True)

  if os.path.exists(SAVE_PATH):
    print(f"✅ Video already exists at: {SAVE_PATH}")
    return

  print(f"⬇️  Downloading sample video from Pexels...")
  print(f"   URL: {VIDEO_URL}")
  print(f"   Target: {SAVE_PATH}")

  try:
    urllib.request.urlretrieve(VIDEO_URL, SAVE_PATH)
    size_mb = os.path.getsize(SAVE_PATH) / (1024 * 1024)
    print(f"✅ Download complete! ({size_mb:.1f} MB)")
  except Exception as e:
    print(f"❌ Automatic download failed: {e}")
    print()
    print("Please manually download a construction worker video:")
    print("  1. Visit https://www.pexels.com/search/videos/construction+worker/")
    print("  2. Download any MP4 video")
    print(f"  3. Save as: {SAVE_PATH}")

if __name__ == "__main__":
  main()
