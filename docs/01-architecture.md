# Platform Architecture Reference

SafeVision AI uses a 3-tier service architecture to process industrial safety telemetry and CV feeds.

```mermaid
graph TD
    SPA[React SPA Frontend] -->|HTTP / REST| API[Express API Gateway]
    SPA -->|WebSockets| SIO[Socket.io Gateway]
    API -->|Read/Write| DB[(MongoDB database)]
    API -->|X-Internal-Api-Key| AI[FastAPI AI Engine]
    AI -->|YOLOv8 & FAISS RAG| AI
    AI -->|LLM Prompts| GEM[Gemini API]
```

## System Components
1. **React SPA Frontend**: Uses Zustand state models, Leaflet maps, and Socket.io subscriptions to display real-time sensor updates.
2. **Express API Server**: Controls authentication, permission boundaries (RBAC), and saves sensor logs to MongoDB.
3. **FastAPI AI Engine**: Runs local YOLOv8 frame classification models, maintains the FAISS vector index, and structures prompts for Gemini.
4. **Gemini API**: Generates compliance checks and natural-language risk explanations.
