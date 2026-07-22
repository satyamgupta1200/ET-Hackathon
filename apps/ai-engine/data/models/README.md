# YOLO Weights Configuration

This directory contains the YOLO weight files for computer vision model inference.
Pretrained object detection weights file `yolov8n.pt` is used as a placeholder during local development.

In production:
Fine-tuned weights on specific PPE datasets (classes: `person`, `helmet`, `no-helmet`, `vest`, `no-vest`, `mask`, `no-mask`) should be loaded by updating the `YOLO_WEIGHTS_PATH` env var inside `.env` configurations.
