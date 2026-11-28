# ASTERLOOM 27 | Deployment Guide

ASTERLOOM 27 is a portfolio demonstration, not a production SaaS.

## Current live deployment

- **Frontend:** Cloudflare Pages — https://asterloom-27.pages.dev
- **Backend API:** EthioDeploy — https://asterloom-27.ethiodeploy.app
- **Health check:** https://asterloom-27.ethiodeploy.app/health/

The frontend is a React/Vite application. The backend is a Django REST API. The frontend calls the backend through `VITE_API_URL`.

## Environment configuration

Configure production values in the hosting providers' environment-variable settings. Never commit real values to Git.

Backend variables:

- `DJANGO_SECRET_KEY`: a long, unique secret generated for the deployment.
- `DJANGO_DEBUG=false`.
- `DJANGO_ALLOWED_HOSTS`: the backend hostname, without a scheme.
- `CORS_ALLOWED_ORIGINS=https://asterloom-27.pages.dev`.
- `CSRF_TRUSTED_ORIGINS=https://asterloom-27.pages.dev`.
- `DATABASE_URL`: only if the selected database is configured through a connection URL.
- `VORNEX_ADMIN_PASSWORD`: optional private administrator password. Keep it secret and configure it only in the backend host's environment settings.

Frontend variable:

- `VITE_API_URL=https://asterloom-27.ethiodeploy.app/api`.

Do not put backend secrets in frontend variables. Variables prefixed with `VITE_` are included in the browser build and are public.

## Local development

From the repository root, create a Python virtual environment and install backend dependencies:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python seed_demo.py
python manage.py runserver
```

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://127.0.0.1:5173. For local development, the Vite proxy forwards API requests to Django. See the relevant `.env.example` files for variable names.

## Demo accounts and sample data

The repository documents a public `viewer` demo account for portfolio evaluation. It is intended for sample data only and is read-only at the API level. Do not use this account for real information.

The private VORNEX administrator account is configured separately through `VORNEX_ADMIN_PASSWORD`. Never publish its password or authentication token.

All seeded names, organisations, tasks, activity and revenue figures are fictional sample data.

## Verification checklist

Before changing hosting configuration or publishing a new deployment:

- Check `/health/` and confirm it returns a healthy response.
- Sign in with the public viewer account and verify the dashboard, projects, tasks, clients and reports.
- Confirm viewer write requests are rejected by the backend.
- Check browser console and network requests for API or CORS errors.
- Test desktop and mobile layouts.
- Keep CORS restricted to the intended frontend origin.

## Portfolio scope and production gaps

This is a portfolio MVP, not a production-ready commercial service. A commercial release would need further work and verification for token expiry and rotation, password recovery, email verification, workspace membership and roles, monitoring, backups, privacy/legal pages, abuse controls and a dedicated security assessment.

Hosting providers and deployment settings can change. Treat the live URLs above as the current project endpoints, not an uptime guarantee.
