# SafeVision AI

> Predict industrial accidents before they happen.

SafeVision AI is an enterprise safety and hazard diagnostics platform. It integrates SCADA telemetry monitoring, Computer Vision (YOLOv8) safety violation checks, and RAG compliance intelligence to prevent accidents in industrial facilities.

---

## 🏗️ Architecture Overview

```mermaid
graph TD
    SPA[React Frontend] -->|REST API| Express[Express API Gateway]
    SPA -->|WebSockets| SIO[Socket.io Gateway]
    Express -->|Read/Write| DB[(MongoDB)]
    Express -->|X-Internal-Api-Key| AI[FastAPI AI Engine]
    AI -->|YOLOv8 & FAISS RAG| AI
    AI -->|LLM Prompts| GEM[Gemini API]
```

## 🛠️ Tech Stack Matrix

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React, TypeScript, TailwindCSS, Leaflet Maps, Zustand | Operational dashboard UI |
| **Backend** | Node.js, Express, Socket.io, Mongoose | API gateway & notification broadcasts |
| **AI Engine** | FastAPI, PyTorch, YOLOv8, FAISS, Gemini API | Threat classification & RAG audits |
| **Database** | MongoDB | Persistent storage for metrics & assets |

## ⚖️ Judge Quick Start

For judges evaluating this project, you can log in with any of the accounts below at `/login`.
Alternatively, navigate to **`/app/demo-guide`** from within the sidebar for a detailed, high-fidelity walkthrough guide of the entire platform.

### 🔑 Test Credentials
- **Admin**: `admin@safevision.ai` / `SafeVision@123`
- **Officer**: `officer@safevision.ai` / `SafeVision@123`
- **Worker**: `worker@safevision.ai` / `SafeVision@123`
- **Auditor**: `auditor@safevision.ai` / `SafeVision@123`

### 🚀 Walkthrough Steps
1. **Explore Dashboard**: Navigate to Dashboard to view operational KPI metrics and risk meters.
2. **Inject Simulated Hazard**: Click the **"Trigger Simulated Incident"** button on the Dashboard.
3. **Anomalies Alerting**: Within 30 seconds, go to **Alerts**, where you will see a critical gas leak alert appear dynamically.
4. **Interactive Heatmap**: Open the **Factory Map**. The Boiler Room layout region will turn red.
5. **Interactive Copilot (RAG)**: Ask the Safety Copilot chat: *"What PPE is required for confined space entry?"* and see citation badges pointing to ingested regulation documentations.
6. **AI Permit Review**: Go to **Permits → New Permit**. Request a *"Hot Work"* permit in the Boiler Room. Submit it, and witness Gemini review safety protocols and output automated REVIEW/REJECT status within 30 seconds.

---

## 🚀 Local Setup (30 minutes)

Prerequisites: Node 20+, Python 3.11+, MongoDB running locally or Atlas URI

### 1. Clone and install

```bash
git clone <repo>
cd safevision-ai
npm install -g pnpm
pnpm install
```

### 2. Environment setup

```bash
cp apps/api/.env.example apps/api/.env
cp apps/ai-engine/.env.example apps/ai-engine/.env
cp apps/web/.env.example apps/web/.env
```

Edit each `.env` — minimum required: `MONGO_URI`, `GEMINI_API_KEY`.

### 3. Database seed

```bash
cd apps/api && pnpm seed && cd ../..
```

### 4. AI document ingestion

```bash
cd apps/ai-engine && pip install -r requirements.txt
python scripts/ingest_documents.py && cd ../..
```

### 5. Start everything

```bash
pnpm dev # starts all 3 services
```

In another terminal:

```bash
pnpm simulate # starts IoT sensor simulator
```

### Access Ports
- **Frontend**: http://localhost:5173
- **API**: http://localhost:4000
- **AI Engine**: http://localhost:8000
- **API Docs**: http://localhost:4000/api/docs
- **Demo login**: `admin@safevision.ai` / `SafeVision@123`

---

## 📚 Platform Documentation Links
- 📘 [System Architecture Guide](docs/01-architecture.md)
- 🗄️ [Database Schema Specifications](docs/05-database-schema-reference.md)
- 🧮 [Risk Engine Scoring Formula](docs/08-risk-scoring-formula.md)
- 🔑 [Environment Variables Matrix](docs/16-environment-variables-reference.md)
- ⚙️ [Render Deployment Manual](docs/13-render-deployment-guide.md)
- 🌐 [Vercel Deployment Manual](docs/14-vercel-deployment-guide.md)
- 🧪 [CI/CD Verification Runbook](docs/15-cicd-runbook.md)
- ⏱️ [Timed Presentation Demo Script](docs/19-demo-script.md)
- 🧠 [Judges Q&A Preparation Sheet](docs/20-judge-qa-prep.md)
- 📊 [Pitch Deck Content Blueprint](docs/21-pitch-deck-outline.md)
- 📝 [Verification QA Checklist](docs/final-integration-checklist.md)
