# MSCMEP — Project Context & Architecture Reference

> **Official Project Name:** `MSCMEP` (Model Sanskrit Colleges Monitoring and Evaluation Platform)  
> **Organization:** Haryana State Higher Education Council (HSHEC) / Department of Higher Education, Government of Haryana (in collaboration with IILM University)  
> **Primary Purpose:** Authoritative technical reference for developers and AI coding agents working on the MSCMEP repository.

---

## 1. Project Overview

- **Official Project Name:** MSCMEP (Model Sanskrit Colleges Monitoring and Evaluation Platform).
- **Project Purpose:** A full-stack education-governance web platform for digitizing institutional data collection, self-assessment scoring, annual action plan tracking, document management, mentor evaluation, and administrative reporting for colleges in Haryana.
- **Problem Addressed:** Replaces fragmented manual/spreadsheet-based institutional compliance, NAAC/accreditation readiness tracking, and Annual Action Plan (AAP) monitoring with a centralized, role-based digital workflow.
- **Target Users & Stakeholders:**
  - **College Principals (`principal` role):** Register/manage college profiles (Annexure I), submit Self-Assessments (Annexure II), submit Annual Action Plans (Annexure III), upload institutional documents, and track overall application status.
  - **Mentors (`mentor` role):** Review assigned colleges' submissions, inspect action plans/assessments, and record mentor review feedback and history.
  - **Administrators (`admin` role):** Monitor statewide college performance, manage mentor assignments, configure form availability (`FormConfiguration`), publish news/notices/events/downloads/hero config, and export audit reports (Excel/PDF).
  - **Public Users:** Browse the public college directory, district statistics, schemes, events, downloads, news/notices, and user manual.
- **Major Application Capabilities:**
  - JWT-based authentication with refresh token rotation/blacklisting and email password reset.
  - Three-part institutional compliance workflow: College Profile (Annexure I), Self-Assessment (Annexure II with automated metric scoring), and Annual Action Plan (Annexure III with benchmark evaluation).
  - Application lifecycle tracking and submission history (`SubmissionHistory`).
  - Document repository (`CollegeDocument`).
  - Mentor assignment and review workflow (`MentorAssignment`, `MentorReview`).
  - Excel (`.xlsx` via `openpyxl`) and PDF (via `reportlab`) export of Action Plans and Institutional Performance Audit Reports.
  - Public portal CMS (News/Notices, Events, Downloads, Hero Section Config).
- **Current Development Status:** Active full-stack application with production deployment configurations for Azure Web App (backend) and Vercel (frontend), SQLite/PostgreSQL support, and initial backend unit test scaffolding.

---

## 2. Technology Stack

All versions below are verified from `backend/backend/requirements.txt`, `frontend/shikshasetu-haryana/package.json`, and `.github/workflows/main_hshecshikshasetu.yml`.

### Frontend (`frontend/shikshasetu-haryana/`)
- **Framework & Language:** React `^19.2.5`, JavaScript (ES Modules, JSX)
- **Build Tool:** Vite `^8.0.9` with `@vitejs/plugin-react` `^6.0.1`
- **Routing:** `react-router-dom` `^7.14.2`
- **State Management:** React Context API (`AuthContext.jsx`) + component-local state (`useState`, `useEffect`)
- **UI & Visualization:** CSS Modules (`*.module.css`), `lucide-react` `^1.8.0`, `react-icons` `^5.6.0`, `framer-motion` `^12.40.0`, `recharts` `^3.8.1`
- **Analytics:** `@vercel/analytics` `^1.3.1`
- **Linting:** ESLint `^9.39.4` (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)
- **Hosting:** Vercel (`vercel.json` SPA rewrite to `/index.html`)

### Backend (`backend/backend/`)
- **Framework & Language:** Django `6.0.4`, Python `3.12` (per CI workflow)
- **API Framework:** Django REST Framework `3.17.1`
- **Authentication:** `djangorestframework_simplejwt` `5.5.1` (`PyJWT` `2.12.1`) with `rest_framework_simplejwt.token_blacklist`
- **CORS & Static Files:** `django-cors-headers` `4.9.0`, `whitenoise` `6.12.0`
- **Database:** SQLite (`db.sqlite3` default in `development.py`) / PostgreSQL (`psycopg2-binary` `2.9.12`, `dj-database-url` `3.1.2` in `production.py` or when `DATABASE_URL` is set)
- **Document & Report Generation:** `openpyxl` `3.1.5` (Excel), `reportlab` `5.0.0` (PDF), `pillow` `12.3.0`
- **Testing & Quality Tools (in `requirements.txt`):** `pytest` `8.1.1`, `pytest-django` `4.8.0`, `pytest-cov` `4.1.0`, `model-bakery` `1.17.0`, `ruff` `0.3.4`, `black` `24.3.0`, `mypy` `1.9.0` (`django-stubs`, `djangorestframework-stubs`)
- **WSGI Server & Hosting:** `gunicorn` `26.0.0` (`Procfile`), deployed to Azure Web App via `.github/workflows/main_hshecshikshasetu.yml`
- **External Integrations:** Brevo SMTP (`smtp-relay.brevo.com`) for transactional emails, Cloudinary URLs for static logos in email templates, optional Sentry (`SENTRY_DSN` in `production.py`).

---

## 3. System Architecture

MSCMEP follows a decoupled client-server architecture: a React SPA served via Vercel communicates over HTTPS/JSON REST APIs with a Django REST Framework backend hosted on Azure App Service.

```mermaid
flowchart LR
    U["Users (Principal / Mentor / Admin / Public)"] --> FE["React SPA (Vite, Port 5173 / Vercel)"]
    FE -->|"REST JSON + Bearer JWT"| API["Django REST Framework (/api/)"]
    API --> MW["Middleware (DebugAuthCSRF, Security, WhiteNoise, CORS, Auth)"]
    MW --> VIEWS["Core Views (backend/backend/core/views/)"]
    VIEWS -->|"ORM"| DB[("SQLite (Dev) / PostgreSQL (Prod)")]
    VIEWS -->|"SMTP (Brevo)"| EMAIL["Password Reset Emails"]
    VIEWS -->|"openpyxl / reportlab"| EXPORT["Excel & PDF Audit Reports"]
```

### Authentication & Request Flow

```mermaid
sequenceDiagram
    participant C as React Client (api.js)
    participant A as AuthContext.jsx
    participant B as Django API (/api/auth/)
    C->>B: POST /api/auth/login/ (email, password)
    B-->>C: { success: true, data: { access, refresh, user } }
    C->>A: Store access_token, refresh_token, user in localStorage
    C->>B: GET /api/dashboard/college/ (Authorization: Bearer <access>)
    alt Access token expired (401)
        C->>B: POST /api/auth/token/refresh/ ({ refresh })
        B-->>C: New access & rotated refresh token
        C->>B: Retry original request with new access token
    end
```

---

## 4. Repository Structure

```text
MSCMEP/
├── PROJECT_CONTEXT.md                  # Authoritative project & architecture reference
├── AGENTS.md                           # AI agent instructions & skill index
├── README.md                           # Root project overview & quickstart
├── .gitignore                          # Git ignore rules
├── .github/
│   └── workflows/
│       └── main_hshecshikshasetu.yml   # Azure Web App CI/CD for backend
├── docs/                               # Engineering reports & assets
├── skills/                             # Reusable AI agent engineering skills (10 skills)
├── backend/
│   └── backend/
│       ├── manage.py                   # Django CLI entry point
│       ├── Procfile                    # Gunicorn process definition
│       ├── requirements.txt            # Python dependencies
│       ├── backend/
│       │   ├── urls.py                 # Root URL routing (/admin/, /api/)
│       │   ├── wsgi.py / asgi.py       # WSGI/ASGI entry points
│       │   └── settings/
│       │       ├── base.py             # Shared Django/DRF/JWT/CORS/logging settings
│       │       ├── development.py      # SQLite/local dev overrides
│       │       └── production.py       # PostgreSQL, WhiteNoise, HTTPS, Sentry
│       └── core/
│           ├── models.py               # All 20 domain models + UserManager
│           ├── serializers.py          # DRF serializers
│           ├── services.py             # Token & email services
│           ├── responses.py            # Standard success_response / error_response
│           ├── exceptions.py           # custom_exception_handler
│           ├── middleware.py           # DebugAuthCSRFMiddleware
│           ├── urls.py                 # All /api/ endpoints
│           ├── tests.py                # Unit tests (SelfAssessmentScoringTestCase)
│           ├── migrations/             # Django schema migrations
│           ├── templates/emails/       # HTML email templates (password_reset.html)
│           └── views/                  # Modular API views (16 domain modules + permissions)
└── frontend/
    └── shikshasetu-haryana/            # Frontend React application (directory name retained for deployment compatibility)
        ├── index.html                  # HTML shell (title: MSCMEP | Haryana State Higher Education Council)
        ├── package.json                # Package metadata ("name": "mscmep") & scripts
        ├── vite.config.js              # Vite configuration
        ├── eslint.config.js            # ESLint flat config
        ├── vercel.json                 # Vercel SPA rewrite rules
        ├── USER_MANUAL.md              # End-user manual
        └── src/
            ├── App.jsx                 # Router, ProtectedRoute, role-based routes
            ├── main.jsx                # React root mount
            ├── context/AuthContext.jsx # Auth state & localStorage session sync
            ├── services/api.js         # Centralized fetch wrapper + JWT refresh
            ├── components/             # Shared UI components & CSS modules
            ├── pages/                  # Route-level page components & dashboards
            ├── layouts/                # Page layout wrappers
            ├── utils/                  # Auth helpers & utilities
            ├── data/                   # Static frontend datasets
            └── styles/                 # Global styles & design tokens
```

---

## 5. Core Application Modules

### Backend Modules (`backend/backend/core/`)
- **Authentication & Profile (`views/auth.py`, `views/profile.py`, `services.py`):** Registration, login, JWT refresh, logout (token blacklisting), user profile retrieval/update, and password reset token generation/validation/email delivery.
- **College Profile — Annexure I (`views/profile.py`, `models.py`):** Institutional metadata (`CollegeProfile`), `StatutoryRecognition`, `ProgrammeOffered`, `Department`, `StudentAdmission`.
- **Self-Assessment — Annexure II (`views/assessment.py`, `models.py`):** `SelfAssessment` model storing `criteria_data` JSON and computing `calculate_scores()` across academic/NAAC-aligned metrics.
- **Annual Action Plan — Annexure III (`views/action_plan.py`, `views/pdf_export.py`, `views/performance_export.py`):** `AnnualActionPlan` and `ActionPlanBenchmark` evaluation (`evaluate_criterion`), matrix aggregation, Excel export, and ReportLab PDF export.
- **Documents & Applications (`views/documents.py`, `views/applications.py`):** `CollegeDocument` storage/listing/deletion and `Application` completion tracking, submission, and `SubmissionHistory` audit trail.
- **Dashboards & Form Config (`views/dashboards.py`, `views/form_configs.py`):** Role-specific dashboards for College Principal, Mentor, and Admin, plus per-college `FormConfiguration` toggles.
- **Mentor Workflow (`views/mentor_views.py`):** `MentorAssignment` management by admins and `MentorReview` submission/history by mentors.
- **Public CMS (`views/public.py`, `views/notices.py`, `views/events_downloads.py`, `views/hero.py`):** Public college directory, district stats, `NewsNotice`, `Event`, `Download` (with tracking), and `HeroSectionConfig`.

### Frontend Modules (`frontend/shikshasetu-haryana/src/`)
- **API & Auth Layer (`services/api.js`, `context/AuthContext.jsx`, `utils/auth.js`):** Centralized `request()` wrapper injecting `Bearer` tokens, handling 401 refresh retries, and exposing `login`, `register`, `logout`, `updateProfile`.
- **Routing & Access Control (`App.jsx`):** `ProtectedRoute` enforces authentication and `allowedRoles` (`principal`, `mentor`, `admin`), redirecting to `/auth/login` or `/unauthorized`.
- **Dashboards (`pages/CollegeDashboard/`, `pages/CollegeAdminDashboardV2/`, `pages/MentorDashboard/`):** Role-specific workspaces with tabbed navigation, submission viewers (`CollegeFormViewer`), shortlisting, and export actions.
- **Forms (`pages/CollegeProfile/`, `pages/SelfAssessment/`, `pages/AnnualActionPlan/`):** Multi-section institutional data entry forms corresponding to Annexures I–III.
- **Public Pages (`pages/Home/`, `pages/Colleges/`, `pages/Schemes/`, `pages/NewsNotices/`, `pages/Events/`, `pages/Download/`, `pages/About/`, `pages/UserManual/`):** Public-facing portal pages.

---

## 6. Database Architecture

- **Engine:** SQLite (`db.sqlite3`) in local development (`settings/development.py` when `DATABASE_URL` and `POSTGRES_DB` are unset); PostgreSQL in production (`settings/production.py`, via `DATABASE_URL` or `POSTGRES_*` env vars).
- **Primary Entities (`backend/backend/core/models.py`):**
  - `User` (custom `AbstractBaseUser` + `PermissionsMixin`, `AUTH_USER_MODEL = 'core.User'`, email-based login, roles: `principal`, `mentor`, `admin`).
  - `College` (master institutional registry; linked to `User`, `CollegeProfile`, `MentorAssignment`).
  - `CollegeProfile` + child models (`StatutoryRecognition`, `ProgrammeOffered`, `Department`, `StudentAdmission`).
  - `SelfAssessment` (linked to `college_user`, stores `criteria_data` and computed scores).
  - `AnnualActionPlan` & `ActionPlanBenchmark` (targets/benchmarks evaluated via `evaluate_criterion`).
  - `CollegeDocument`, `Application`, `SubmissionHistory`, `FormConfiguration`.
  - `MentorAssignment`, `MentorReview`.
  - `NewsNotice`, `Event`, `Download`, `HeroSectionConfig`.
- **Migration Strategy:** Standard Django migrations in `backend/backend/core/migrations/`. Always run `python manage.py makemigrations` and `python manage.py migrate` for schema changes; never modify or delete applied migrations or rename existing database tables without a verified migration plan.
- **Legacy Compatibility Note:** `settings/production.py` retains `'shikshasetu'` as the default fallback string for `POSTGRES_DB` and `POSTGRES_USER` when environment variables are omitted.

---

## 7. API Documentation

All API routes are mounted under `/api/` (`backend/backend/backend/urls.py` -> `core.urls`).

- **Response Envelope (`core/responses.py` & `core/exceptions.py`):**
  - Success: `{ "success": true, "message": "<str>", "data": <any> }`
  - Error: `{ "success": false, "message": "<str>", "errors": <dict|list|null> }`
- **Endpoint Groups (`backend/backend/core/urls.py`):**
  - **Auth & Profile:** `/api/auth/register/`, `/api/auth/login/`, `/api/auth/logout/`, `/api/auth/token/refresh/`, `/api/auth/profile/`, `/api/auth/csrf/`, `/api/auth/forgot-password/`, `/api/auth/reset-password/`, `/api/auth/reset-password/validate-token/`
  - **Dashboards:** `/api/dashboard/college/`, `/api/dashboard/admin/`, `/api/dashboard/mentor/`
  - **Annexure I–III:** `/api/college/profile/...`, `/api/college/self-assessment/...`, `/api/college/action-plan/...` (including `/matrix/`, `/export/`, `/export-pdf/`, `/export-performance/`)
  - **Documents & Application:** `/api/college/documents/...`, `/api/application/my/`, `/api/application/completion/`, `/api/application/submit/`, `/api/application/status/<college_id>/`
  - **Mentor & Admin:** `/api/admin/mentors/`, `/api/admin/mentor-assignments/...`, `/api/mentor/assignments/`, `/api/mentor/review/<college_user_id>/...`, `/api/admin/form-configurations/...`
  - **Public & CMS:** `/api/colleges/`, `/api/public/colleges/...`, `/api/public/districts/`, `/api/action-plan-benchmarks/`, `/api/public/news-notices/`, `/api/admin/news-notices/...`, `/api/public/events/...`, `/api/admin/events/...`, `/api/public/downloads/...`, `/api/admin/downloads/...`, `/api/hero-config/`

---

## 8. Authentication & Security

- **Authentication Mechanism:** Stateless JWT via `djangorestframework_simplejwt` (`Authorization: Bearer <token>`). Access token lifetime: 15 minutes; refresh token lifetime: 7 days with `ROTATE_REFRESH_TOKENS = True` and `BLACKLIST_AFTER_ROTATION = True`.
- **Default Permissions:** `IsAuthenticated` globally (`REST_FRAMEWORK['DEFAULT_PERMISSION_CLASSES']`); public endpoints explicitly override `permission_classes`.
- **RBAC (`core/views/permissions.py`):** `IsAdminRole`, `IsCollegeRole` / `IsPrincipalRole`, `IsMentorRole`, `IsAdminOrMentorRole`, plus object-level helper `_is_mentor_for_college(user, college)`.
- **Throttling (`settings/base.py`):** `anon: 60/min`, `user: 1000/day`, `auth: 50/min`, `auth_forgot: 30/hour`, `auth_reset: 30/hour`.
- **Production Hardening (`settings/production.py`):** Enforces non-default `DJANGO_SECRET_KEY`, `SECURE_SSL_REDIRECT`, HSTS (`31536000`s), `SESSION_COOKIE_SECURE = True`, `X_FRAME_OPTIONS = 'DENY'`, `SECURE_CONTENT_TYPE_NOSNIFF = True`.
- **Frontend Token Handling:** `access_token`, `refresh_token`, and `user` are stored in `localStorage` (`AuthContext.jsx`, `api.js`).

---

## 9. Development Environment Setup

### Prerequisites
- Python 3.10+ (CI uses Python 3.12)
- Node.js 18+ and npm 9+

### Backend Setup
```powershell
cd backend/backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
Backend runs at `http://127.0.0.1:8000/`. Environment variables are loaded from `backend/.env` (see `settings/base.py` line 13).

### Frontend Setup
```powershell
cd frontend/shikshasetu-haryana
npm install
npm run dev
```
Frontend runs at `http://localhost:5173/`. Set `VITE_API_BASE` in `.env` to override the default `http://localhost:8000/api`.

### Production Builds
- **Frontend:** `cd frontend/shikshasetu-haryana && npm run build` (outputs to `dist/`).
- **Backend:** `gunicorn backend.wsgi:application` with `DJANGO_SETTINGS_MODULE=backend.settings.production` and required env vars (`DJANGO_SECRET_KEY`, `DATABASE_URL` or `POSTGRES_*`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`).

---

## 10. Testing Strategy

- **Backend Tests:** Located in `backend/backend/core/tests.py` (`SelfAssessmentScoringTestCase` using `django.test.TestCase`). `pytest`, `pytest-django`, `pytest-cov`, and `model-bakery` are listed in `requirements.txt`.
  - Run with Django: `cd backend/backend && python manage.py test`
  - Run with pytest: `cd backend/backend && pytest`
- **Frontend Linting & Build:**
  - Lint: `cd frontend/shikshasetu-haryana && npm run lint`
  - Build verification: `cd frontend/shikshasetu-haryana && npm run build`
- **Limitations:** No frontend unit or E2E test suite (e.g., Vitest/Playwright) is currently configured; backend test coverage is limited to `SelfAssessmentScoringTestCase`.

---

## 11. Coding Standards & Engineering Conventions

- **Backend:**
  - Modularize views by domain under `backend/backend/core/views/` and re-export in `views/__init__.py`.
  - Use `success_response` / `error_response` from `core/responses.py` for all JSON API responses.
  - Enforce role checks via `core/views/permissions.py` classes.
  - Use `ruff` / `black` / `mypy` conventions where configured.
- **Frontend:**
  - Co-locate component JSX and CSS Modules (`ComponentName.jsx` + `ComponentName.module.css`).
  - Route all HTTP calls through `src/services/api.js` rather than raw `fetch` calls.
  - Follow ESLint flat config (`eslint.config.js`) including `react-hooks` and `no-unused-vars` rules.

---

## 12. Known Issues & Technical Debt

### Confirmed Issues (Observed in Codebase)
1. **Sensitive Header Logging (`backend/backend/core/middleware.py`):** `DebugAuthCSRFMiddleware` logs `Authorization` and `Cookie` headers at `INFO` level for `/api/auth/` requests. This should be gated behind `settings.DEBUG` or removed before production exposure of auth logs.
2. **Stdout Traceback Printing (`backend/backend/core/exceptions.py`):** `custom_exception_handler` calls `traceback.print_exception(...)` directly to stdout on every handled DRF exception instead of using Python `logging`.
3. **Minimal Automated Test Coverage:** `backend/backend/core/tests.py` contains only 1 test case (`SelfAssessmentScoringTestCase`), and the frontend has no automated test runner configured.

### Potential Risks & Future Improvements
- **JWT in `localStorage`:** `AuthContext.jsx` and `api.js` store JWTs in `localStorage`, which is susceptible to XSS if any third-party script or unsanitized HTML is introduced.
- **Legacy Directory Name:** `frontend/shikshasetu-haryana/` retains its original directory name to preserve `.gitignore`, CI, and Vercel root directory compatibility; migrating it later requires coordinated updates across deployment configs.
- **Large Monolithic Files:** `backend/backend/core/models.py` (~1850+ lines) and `frontend/shikshasetu-haryana/src/services/api.js` (~976 lines) could be split by domain incrementally.

---

## 13. Development Guidelines for AI Agents

1. **Inspect before modifying:** Read relevant files and check `PROJECT_CONTEXT.md` and `AGENTS.md` before proposing or making edits.
2. **Understand dependencies:** Check callers of shared helpers (`api.js`, `responses.py`, `permissions.py`, `AuthContext.jsx`) before changing signatures or response shapes.
3. **Avoid unnecessary rewrites:** Make targeted, minimal edits; preserve existing architecture and routes.
4. **Maintain backward compatibility:** Keep `/api/` contracts, `{ success, message, data, errors }` envelopes, and existing DB table names intact.
5. **Never assume schemas or endpoints:** Verify exact field names in `core/models.py` and routes in `core/urls.py`.
6. **Follow existing conventions:** Use CSS Modules on frontend and `core/views/` + `responses.py` on backend.
7. **Test changes:** Run `npm run lint`, `npm run build`, and `python manage.py test` (or `pytest`) after changes; never claim tests passed without running them.
8. **Update documentation:** Keep `PROJECT_CONTEXT.md` synchronized when modules, endpoints, or models change.
9. **Protect secrets:** Never read, print, or commit `.env`, credentials, or tokens.

---

## 14. Project Maintenance

- **Adding a Backend Module/Endpoint:** Define/update model in `core/models.py` -> create migration (`makemigrations`) -> add serializer in `core/serializers.py` -> add view in `core/views/<domain>.py` using `permissions.py` and `responses.py` -> export in `core/views/__init__.py` -> register route in `core/urls.py` -> add tests in `core/tests.py`.
- **Adding a Frontend Page/Component:** Create component folder with `.jsx` and `.module.css` -> add API function in `src/services/api.js` -> register route in `src/App.jsx` wrapped in `ProtectedRoute` if role-restricted -> run `npm run lint` and `npm run build`.
- **Updating Documentation:** Update `PROJECT_CONTEXT.md` and relevant skill files in `skills/` whenever architectural patterns, endpoints, or setup steps change.
