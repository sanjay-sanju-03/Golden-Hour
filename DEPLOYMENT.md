# 🚀 Deployment Guide: Vercel (Frontend) + Render (Backend)

This guide walks you through deploying **Golden Hour** in under 5 minutes.

---

## 1. Backend Deployment on Render

### Option A: Via Render Dashboard (Web Service)
1. Log in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** → **Web Service**.
3. Connect your GitHub repository (`golden-hour`).
4. Set the following settings:
   - **Name:** `golden-hour-backend`
   - **Root Directory:** `backend`
   - **Environment:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Under **Environment Variables**, add:
   - `OPENAI_API_KEY`: `your-actual-openai-api-key`
   - `OPENAI_MODEL`: `gpt-4o-mini` (or `gpt-4o-2024-08-06`)
   - `ALLOWED_ORIGINS`: `https://*.vercel.app,http://localhost:5173` (or `*`)
   - `PYTHON_VERSION`: `3.10.0`
6. Click **Deploy Web Service**.
7. Once deployed, copy your Render URL (e.g., `https://golden-hour-backend.onrender.com`).

---

## 2. Frontend Deployment on Vercel

### Via Vercel Dashboard
1. Log in to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New...** → **Project**.
3. Import your GitHub repository (`golden-hour`).
4. Configure the Project Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Under **Environment Variables**, add:
   - `VITE_API_URL`: `https://golden-hour-backend.onrender.com` *(your Render backend URL without trailing slash)*
6. Click **Deploy**.
7. Vercel will build and assign you a production URL (e.g., `https://golden-hour.vercel.app`).

---

## 3. Verify Live Deployment

1. Open your Vercel URL in the browser.
2. Click the flagship **📦 FedEx delivery scam** scenario card.
3. Verify that the natural language prompt populates and click **CONTINUE →**.
4. Check that **Screen 2 (`ActNow`)** loads immediately and enriches with structured facts extracted from your Render backend.
5. Enter a mock UTR (e.g., `UTR123456789`), review the draft, confirm, and verify the final dual-actor Timeline.

---

## 4. Configuration Reference

| Platform | File | Purpose |
|:---|:---|:---|
| **Vercel** | [`frontend/vercel.json`](file:///c:/Users/DELL/Desktop/BUILD/golden-hour/frontend/vercel.json) | SPA routing rewrites (`/*` → `/index.html`) & asset caching. |
| **Vercel** | [`frontend/.env.example`](file:///c:/Users/DELL/Desktop/BUILD/golden-hour/frontend/.env.example) | Example environment variable for `VITE_API_URL`. |
| **Render** | [`backend/render.yaml`](file:///c:/Users/DELL/Desktop/BUILD/golden-hour/backend/render.yaml) | Declarative Infrastructure-as-Code Blueprint for Render. |
| **Render** | [`backend/Procfile`](file:///c:/Users/DELL/Desktop/BUILD/golden-hour/backend/Procfile) | Web process definition for Python container startup. |
| **Render** | [`backend/.env.example`](file:///c:/Users/DELL/Desktop/BUILD/golden-hour/backend/.env.example) | Backend environment variable template (`OPENAI_API_KEY`, etc.). |
