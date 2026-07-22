# Sequence: Computer Vision Violation Detection

```mermaid
sequenceDiagram
    participant C as CCTV Feed
    participant AI as AI Engine (YOLOv8)
    participant API as Express API
    participant S3 as Storage Uploads
    participant DB as MongoDB
    participant W as Web Client (Socket.io)

    C->>AI: Capture Video Frame
    Note over AI: Run YOLOv8 PPE/Restricted Inference
    alt Violation Detected (No HardHat / Restricted Entry)
        AI->>AI: Render Bounding Boxes on Screenshot
        AI->>API: POST /api/v1/uploads (Screenshot Form-Data)
        API->>S3: Save FileAsset
        API-->>AI: Return Upload URL
        AI->>API: POST /api/v1/cv/violations (Violation Data)
        API->>DB: Save Violation & Alert Documents
        API->>W: Emit 'new_violation'
        Note over W: Display Alert Card with screenshot image
    end
```
