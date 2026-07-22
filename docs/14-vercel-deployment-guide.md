# Vercel Deployment Guide

This guide details steps to deploy the React web application to Vercel.

## Steps to Deploy

### 1. Import Project
- Log in to Vercel and click **Add New Project**.
- Select the `safevision-ai` monorepo.
- In the project settings, set **Root Directory** to `apps/web`.

### 2. Configure Build Parameters
Vercel reads `vercel.json` and configures defaults. Verify they match:
- **Build Command**: `pnpm build`
- **Output Directory**: `dist`
- **Framework Preset**: `Vite`

### 3. Add Environment Variables
Add the following parameters under **Environment Variables** in Vercel settings:
- `VITE_API_BASE_URL`: The domain of your deployed Render API (e.g. `https://safevision-api.onrender.com/api/v1`).
- `VITE_SOCKET_URL`: The root domain of your deployed Render API (e.g. `https://safevision-api.onrender.com`).
