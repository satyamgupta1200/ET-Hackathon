# Sample Video Resources

Place demo/test video files here to simulate live camera streaming.
The feed processor reads files at ~1fps (every 30th frame) and runs the full violation pipeline (YOLO → PPE check → intrusion → fire/smoke).

## Recommended Free Videos (Pexels — no login required)

| Video | URL | Description |
|-------|-----|-------------|
| Construction workers with helmets | https://www.pexels.com/download/video/3692970/ | Workers at a construction site, helmets visible |
| Factory floor workers | https://www.pexels.com/download/video/8479022/ | Indoor factory environment with personnel |
| Building site walkthrough | https://www.pexels.com/download/video/7642013/ | General construction site activity |

## Quick Setup

```bash
# Option A: Use the download script
cd apps/ai-engine
python scripts/download_sample_video.py

# Option B: Manual download
# 1. Visit any URL above in your browser
# 2. Save the MP4 file as: apps/ai-engine/data/sample_videos/workers.mp4
```

## Usage

Point the `videoSource` property inside POST `/internal/v1/cv/process-feed` to:

```
data/sample_videos/workers.mp4
```

RTSP production streams would pass standard URLs (e.g. `rtsp://username:password@ip_address:port/h264`).
