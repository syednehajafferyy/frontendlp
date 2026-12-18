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
- **Same-Origin API Proxy & SPA Routing:** Configured in `vercel.json` (`/api/:path* -> https://backendlp.vercel.app/api/:path*` with `Cache-Control: no-store, private`, followed by `/(.*) -> /index.html`).

### Environment Variables (Vercel)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Set to `/api/v1` (or omit it) to use the same-origin `vercel.json` API proxy so HttpOnly refresh cookies remain strictly first-party. Set an explicit `https://...` URL only when deploying without the Vercel rewrite proxy. |

> **First-Party Refresh Cookies:** Proxying `/api/:path*` through `vercel.json` keeps `Set-Cookie` and `Cookie` headers strictly same-origin on the frontend domain (preventing third-party cookie blocking in Chrome, Safari, Brave, Edge, and Incognito). Access tokens stay strictly in memory, and only a non-sensitive boolean session hint (`leadpulse_has_session`) is stored in `localStorage`.
