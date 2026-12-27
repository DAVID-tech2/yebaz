# Yebaz — Modern Men's Clothing (Kampala, Uganda)

Standalone full-stack React + Node.js/Express + Firebase e-commerce web application for **Yebaz**, located at **Kooki Tower (opposite CPS), Level 4, Shop 417, Kampala, Uganda**.

- **Phone / WhatsApp:** `+256 789 263 316`
- **Currency:** `UGX` (formatted as `UGX 85,000`)
- **Order Number Format:** `YBZ-YY-XXXXXX`
- **Default Promo Codes:** `YEBAZ10` (10% off over UGX 100,000), `KOOKI15` (15% off over UGX 250,000)

> **Launch Reminder:** Replace the sourced catalog/placeholder photos inside `frontend/public/images/` with Yebaz's own studio and Kooki Tower showroom photography before public launch. Also update the placeholder email, social handles, and MTN MoMo / Airtel Money merchant codes in the Admin Studio (`Settings & Pay`).

## Project Structure

```text
yebaz-menswear/
├── frontend/          # Vite 6 + React 19 + React Router v7 + Tailwind CSS v4 + Firebase v11
├── backend/           # Node.js / Express (ESM, Render-ready) with RAG Assistant & ImageKit auth
├── data/              # Clean catalog exports (products.json, products.csv) — zero suits/blazers
├── firestore.rules    # Strict RBAC Firestore security rules
├── firestore.indexes.json
├── firebase.json      # Hosting + SPA rewrite + anti-stale cache headers
└── render.yaml        # Render Blueprint for backend API
```

## Quick Start (Local Development)

### 1. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The storefront runs cleanly out-of-the-box in **local/demo mode** even before Firebase keys are added (all 101 products and local images are ready). To preview the Admin Studio in demo mode, sign in on `/auth` with `admin@yebaz.ug`.

### 2. Backend API (RAG Assistant + Order Lookup + ImageKit Auth)
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
The API listens on `http://localhost:5000` (health check: `GET /api/health`).
The RAG Assistant uses:
1. **Gemini** (`gemini-2.0-flash`) if `GEMINI_API_KEY` is set
2. **Groq** (`llama-3.3-70b-versatile`) fallback if `GROQ_API_KEY` is set
3. **Zero-downtime local RAG synthesis** (works with no API keys)

### 3. Seeding Firestore
Once you configure `FIREBASE_SERVICE_ACCOUNT_JSON` or `GOOGLE_APPLICATION_CREDENTIALS` in `backend/.env`:
```bash
cd backend
npm run seed
```

## Production Deployment

- **Frontend (Firebase Hosting):**
  ```bash
  cd frontend && npm run build
  cd .. && firebase deploy --only hosting,firestore:rules,firestore:indexes
  ```
- **Backend (Render):**
  Connect the repository and deploy using `render.yaml` (`rootDir: backend`, `healthCheckPath: /api/health`).
