# LeadPulse Frontend (`frontendlp`)

Strict TypeScript React + Vite + Tailwind CSS + TanStack Query frontend portal for LeadPulse SaaS.

## Local Development

1. Ensure the LeadPulse Backend (`backendlp`) is running locally on `http://127.0.0.1:4000`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server (proxies `/api` to `http://127.0.0.1:4000`):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173`.

## Scripts

- `npm run dev` — Start Vite development server on port `5173`
- `npm run typecheck` — Strict TypeScript check (`tsc -b --noEmit`)
- `npm run build` — Production TypeScript + Vite build (`dist/`)
- `npm test` — Run Vitest component and Axios silent-refresh tests

## Vercel Deployment

- **Framework Preset:** Vite
- **Root Directory:** `./`
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured in `vercel.json` (`/(.*) -> /index.html`)

### Required Environment Variables (Vercel)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Deployed LeadPulse Backend URL (e.g., `https://backendlp.vercel.app` or `https://backendlp.vercel.app/api/v1`; `VITE_API_BASE_URL` is also supported as an alias) |

> **Cross-Origin Refresh Cookies:** The frontend Axios client sends `withCredentials: true` and stores the short-lived JWT access token strictly in memory. On separate Vercel domains, ensure the backend has `CORS_ORIGINS` set to this frontend origin and `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`.
