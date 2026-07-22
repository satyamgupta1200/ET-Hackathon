# Render Deployment Guide

This guide details steps to deploy the API and AI Engine services to Render.

## Steps to Deploy

### 1. Import Repository
- Log in to the Render dashboard and create a new **Blueprints** project.
- Connect your GitHub repository containing the SafeVision AI workspace.

### 2. Set Environment Variables
Render will read `render.yaml` and prompt you for the values of variables marked as `sync: false`:
- `MONGO_URI`: Enter your MongoDB Atlas connection string.
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`: Generate secure key phrases.
- `INTERNAL_API_KEY`: Enter matching key strings for Express ↔ FastAPI calls.
- `GEMINI_API_KEY`: Paste your active Gemini developer key.

### 3. Verify Health Checks
Render monitors the `/health` endpoint on startup. Ensure services boot cleanly:
- API Service: `http://localhost:4000/health`
- AI Engine: `http://localhost:8000/health`
- Deployments auto-promote when health checks return status `200`.
