# Triga-Technology

Full-stack web application and CMS/admin portal for **Triga Technology** (React + Vite + Tailwind CSS frontend, Express 5 + Prisma 7 + PostgreSQL backend).

Configured to work seamlessly on both **localhost** (`http://localhost:5173` / `http://localhost:5000`) and **Render** (`https://triga-technology.onrender.com`).

---

## Localhost Development Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure backend environment variables in `backend/.env` (copy from `backend/.env.example`):
   ```bash
   cp backend/.env.example backend/.env
   ```
   Set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`.
3. Push the Prisma schema and seed default admin & CMS content:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start backend and frontend in separate terminals:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
   - Frontend: `http://localhost:5173` (proxies `/api/*` to `http://localhost:5000`)
   - Backend API: `http://localhost:5000`
   - Admin Panel: `http://localhost:5173/sah`

### Test Production Bundle on Localhost

```bash
npm run build
npm start
```
Then open `http://localhost:5000`.

---

## Render Deployment (`https://triga-technology.onrender.com`)

The Express server automatically serves the built Vite bundle (`frontend/dist`), handles SPA routes (`/`, `/services`, `/order-service`, `/projects/:slug`, `/sah`), enforces HTTPS proxy-aware cookies, and configures PostgreSQL SSL for both Render internal and external database URLs.

### Option A: Deploy via `render.yaml` Blueprint
1. Push your repository to GitHub.
2. In Render, click **New + -> Blueprint** and select this repository (`render.yaml` provisions the `triga-technology` Web Service and `triga-technology-db` PostgreSQL database).

### Option B: Manual Render Web Service
1. Create a **PostgreSQL** database on Render and copy its **Internal Database URL**.
2. Create a **Web Service** on Render connected to your GitHub repo:
   - **Root Directory**: *(leave blank / repo root)*
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add **Environment Variables** on the Web Service:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(your Render PostgreSQL Internal Database URL)*
   - `JWT_SECRET` = *(a long random secret)*
   - `JWT_EXPIRES_IN` = `7d`
   - `CORS_ORIGIN` = `https://triga-technology.onrender.com,http://localhost:5173`
   - `ADMIN_EMAIL` = *(your admin login email / Gmail for `/sah`)*
   - `ADMIN_PASSWORD` = *(your admin login password)*
   - *(Optional)* `ADMIN_NAME` = *(display name in Admin Panel, default: `Admin`)*

Whenever you update `ADMIN_EMAIL`, `ADMIN_PASSWORD`, or `ADMIN_NAME` in Render's Environment Variables, Render restarts the service and automatically syncs your admin login credentials in PostgreSQL (and invalidates old sessions if the email or password changed).
