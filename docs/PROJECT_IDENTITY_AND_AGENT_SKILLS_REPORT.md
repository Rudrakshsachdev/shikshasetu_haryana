# MSCMEP — Project Identity Migration & Agent Skills Engineering Report

> **Project:** `MSCMEP` (Model Sanskrit Colleges Monitoring and Evaluation Platform)  
> **Date:** 2026-12-09  
> **Scope:** Phases 1–6 (Identity Migration, `PROJECT_CONTEXT.md`, 10 Engineering Skills, `AGENTS.md` Integration, Verification, Reporting)

---

## 1. Executive Summary

The repository has been migrated from the legacy `ShikshaSetu` / `ShikshaSetu Haryana` branding to its official identity **MSCMEP** across documentation, package metadata, backend email/export templates, settings docstrings, and frontend UI components. Alongside the identity migration, an evidence-based architectural source of truth (`PROJECT_CONTEXT.md`), 10 domain-specific engineering skills (`skills/*/SKILL.md`), and a root-level agent instruction index (`AGENTS.md`) were created and verified.

All deliverables were completed without altering business logic, breaking existing API routes, modifying database schemas, or restructuring application directories.

---

## 2. Project Identity Migration Details

A repository-wide `git grep -i -n "shiksha"` audit identified all occurrences of `shikshasetu_haryana`, `ShikshaSetu Haryana`, `ShikshaSetu`, `Shiksha Setu`, and `SHIKSHA SETU - HARYANA`. Each occurrence was evaluated to separate user-facing/documentation branding from functional compatibility identifiers.

- **Consistent Brand:** `MSCMEP` (and `MSCMEP Portal` / `MSCMEP | Haryana State Higher Education Council` where contextually appropriate).
- **Preserved Functionality:** No database tables, API URLs, RBAC roles, or deployment targets were altered.

---

## 3. Files and Directories Updated

### Modified Files (Identity Migration)
| File | Change Summary |
| :--- | :--- |
| `README.md` | Updated heading, platform badge, overview text, and root tree label to `MSCMEP`. |
| `backend/backend/backend/settings/__init__.py` | Updated module docstring to `MSCMEP backend`. |
| `backend/backend/backend/settings/base.py` | Updated module docstring to `MSCMEP backend`. |
| `backend/backend/backend/settings/development.py` | Updated module docstring to `MSCMEP backend`. |
| `backend/backend/backend/settings/production.py` | Updated module docstring to `MSCMEP backend`. |
| `backend/backend/core/services.py` | Updated password-reset email docstring, subject, plain-text body, and signature to `MSCMEP`. |
| `backend/backend/core/templates/emails/password_reset.html` | Updated 9 occurrences of `ShikshaSetu` to `MSCMEP`. |
| `backend/backend/core/views/action_plan.py` | Updated Excel cover sheet header `"SHIKSHA SETU - HARYANA"` to `"MSCMEP"` (2 occurrences). |
| `backend/backend/core/views/pdf_export.py` | Updated PDF report title `"SHIKSHA SETU - HARYANA"` to `"MSCMEP"`. |
| `backend/backend/core/views/performance_export.py` | Updated PDF performance report title `"SHIKSHA SETU - HARYANA"` to `"MSCMEP"`. |
| `frontend/shikshasetu-haryana/package.json` | Updated `"name"` from `"shikshasetu-haryana"` to `"mscmep"`. |
| `frontend/shikshasetu-haryana/package-lock.json` | Updated top-level `"name"` from `"shikshasetu-haryana"` to `"mscmep"`. |
| `frontend/shikshasetu-haryana/USER_MANUAL.md` | Updated title and overview from `ShikshaSetu Haryana` to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/AuthLayout/AuthLayout.jsx` | Updated desktop/mobile portal titles to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/HeroV2/HeroV2.jsx` | Updated platform name and description to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/MobHero/MobHero.jsx` | Updated mobile platform name and description to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/PremiumLoader/PremiumLoader.jsx` | Updated loading message to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/ShikshaSetuHero/ShikshaSetuHero.jsx` | Updated `aria-label` to `"MSCMEP landing section"`. |
| `frontend/shikshasetu-haryana/src/pages/Colleges/Colleges.jsx` | Updated registration prompt to reference `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/pages/Schemes/Schemes.jsx` | Updated scheme step description to reference `MSCMEP portal`. |
| `frontend/shikshasetu-haryana/src/components/Footer/Footer.module.css` | Updated CSS header comment to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/HeroV2/HeroV2.module.css` | Updated CSS header comment to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/HomeEventsDownloads/HomeEventsDownloads.module.css` | Updated CSS header comment to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/LatestNews/LatestNews.module.css` | Updated CSS header comment to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/LeadershipMessages/LeadershipMessages.module.css` | Updated CSS header comment to `MSCMEP`. |
| `frontend/shikshasetu-haryana/src/components/MobHero/MobHero.module.css` | Updated CSS header comment to `MSCMEP`. |

### Created Files
- `PROJECT_CONTEXT.md`
- `AGENTS.md`
- `skills/project-architecture/SKILL.md`
- `skills/frontend-development/SKILL.md`
- `skills/backend-development/SKILL.md`
- `skills/database-engineering/SKILL.md`
- `skills/authentication-security/SKILL.md`
- `skills/testing-quality-assurance/SKILL.md`
- `skills/ui-ux-design/SKILL.md`
- `skills/api-integration/SKILL.md`
- `skills/code-refactoring/SKILL.md`
- `skills/documentation-engineering/SKILL.md`
- `docs/PROJECT_IDENTITY_AND_AGENT_SKILLS_REPORT.md`

---

## 4. Legacy References Intentionally Retained

The following references were intentionally preserved to prevent breaking deployments, database defaults, physical addresses, historical data, or existing selectors:

| Reference | Location | Reason Retained |
| :--- | :--- | :--- |
| `hshecshikshasetu` | `.github/workflows/main_hshecshikshasetu.yml` | Azure Web App resource name; renaming would break CI/CD deployment. |
| `frontend/shikshasetu-haryana/` | Directory path, `.gitignore`, `README.md` | Existing workspace & Vercel root directory structure; not restructured per scope. |
| `'shikshasetu'` | `backend/backend/backend/settings/production.py` (`POSTGRES_DB`, `POSTGRES_USER` defaults) | Legacy fallback defaults for existing PostgreSQL instances. |
| `ShikshaSetuHero` / `#shikshasetu-hero` | `src/components/ShikshaSetuHero/ShikshaSetuHero.jsx`, `src/pages/Home/Home.jsx` | Internal component symbol/path and DOM ID preserved for selector compatibility. |
| `Takniki Shiksha Sadan` | `services.py`, `password_reset.html`, `Footer.jsx`, `AdminFooter.jsx`, `InstitutionFooter.jsx`, `UserManual.jsx` | Official physical building name of HSHEC in Sector-04, Panchkula. |
| `ShikshaSetu Haryana` | `backend/backend/neon_data_backup.json` | Historical database backup fixture. |

---

## 5. Project Context Documentation Overview

`PROJECT_CONTEXT.md` was created at the repository root and covers all 14 required sections based on direct inspection of `requirements.txt`, `package.json`, `settings/*.py`, `core/models.py`, `core/urls.py`, `core/views/permissions.py`, `core/responses.py`, `core/exceptions.py`, `core/middleware.py`, `src/App.jsx`, `src/context/AuthContext.jsx`, and `src/services/api.js`. It includes Mermaid architecture and auth-flow diagrams, exact dependency versions, API envelope conventions, RBAC rules, and verified technical debt items.

---

## 6. Skills Created and Their Responsibilities

10 project-specific skills were created under `skills/`:
1. `project-architecture` — Trace MSCMEP cross-module dependencies and assess architectural impact.
2. `frontend-development` — Build React components/pages using CSS Modules, `AuthContext.jsx`, `ProtectedRoute`, and `api.js`.
3. `backend-development` — Develop DRF views, serializers, services, `permissions.py`, and `responses.py` envelopes.
4. `database-engineering` — Manage Django ORM models, non-destructive migrations, and query optimization.
5. `authentication-security` — Maintain JWT auth, RBAC, throttling, and secret/header protection.
6. `testing-quality-assurance` — Run Django tests, `manage.py check`, ESLint, and Vite production builds.
7. `ui-ux-design` — Preserve MSCMEP visual consistency, CSS Modules isolation, responsiveness, and accessibility.
8. `api-integration` — Maintain `/api/` contracts, `api.js` wrappers, SMTP email, and Excel/PDF exports.
9. `code-refactoring` — Incrementally reduce duplication and split large modules while preserving behavior.
10. `documentation-engineering` — Keep `PROJECT_CONTEXT.md`, `AGENTS.md`, `skills/`, and `docs/` synchronized with code.

---

## 7. Agent Instruction Integration Details

- Audited the repository for existing `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, and `SKILL.md` files; none existed prior to this task.
- Created `AGENTS.md` at the repository root with:
  - Official `MSCMEP` identity and reference to `PROJECT_CONTEXT.md`.
  - Non-negotiable engineering rules.
  - A complete 10-skill index table with relative paths and activation triggers.
  - Step-by-step instructions for agents to select, load, and validate `skills/<name>/SKILL.md` files without duplicating skill bodies inside `AGENTS.md`.

---

## 8. Testing and Verification Results

All checks were executed after the final code/documentation edits:

| Check | Command | Result | Notes |
| :--- | :--- | :--- | :--- |
| **Legacy Name Audit** | `git grep -i -n "shiksha"` | Passed | Only the 6 categories of intentionally retained legacy references remain. |
| **Skills Presence** | `Get-ChildItem -Path skills -Recurse -Filter SKILL.md` | Passed | All 10 `SKILL.md` files verified present. |
| **Django System Check** | `python manage.py check` | Passed (`exit 0`) | `System check identified no issues (0 silenced).` |
| **Django Unit Tests** | `python manage.py test` | Blocked (`exit 1`) | `backend/.env` sets `DATABASE_URL` to remote Neon PostgreSQL (`load_dotenv(..., override=True)` in `settings/base.py`), which is unreachable in the offline sandbox. |
| **Backend Linter (`ruff`)** | `ruff check ...` | Not Run | `ruff` binary not installed in the active global Python environment. |
| **Frontend Lint** | `npm.cmd run lint` | Failed (`exit 1`) | `144 problems (116 errors, 28 warnings)` — pre-existing lint issues in untouched files (`no-unused-vars`, `react-hooks/*`); left untouched per scope. |
| **Frontend Production Build** | `npm.cmd run build` | Passed (`exit 0`) | `vite v8.0.9` built 2879 modules in 3.10s (`dist/index.html`, `dist/assets/index-isWcNOWx.js`, `dist/assets/index-C_wsy4OL.css`). |

---

## 9. Known Issues and Limitations

1. **Pre-existing ESLint Errors:** 116 ESLint errors and 28 warnings exist in untouched frontend files.
2. **Offline Test Database Override:** `settings/base.py` calls `load_dotenv(_ENV_PATH, override=True)`, forcing `DATABASE_URL` from `backend/.env` even when running `manage.py test` locally without network access.
3. **Minimal Test Coverage:** Backend tests are limited to `SelfAssessmentScoringTestCase` in `core/tests.py`; no frontend unit/E2E test runner is configured.
4. **Auth Header Logging & Stdout Tracebacks:** `DebugAuthCSRFMiddleware` (`core/middleware.py`) logs `Authorization`/`Cookie` headers on `/api/auth/` requests, and `custom_exception_handler` (`core/exceptions.py`) prints tracebacks to stdout.

---

## 10. Recommended Next Steps

1. **Run Backend Tests with Network/Local DB:** Execute `python manage.py test` in an environment with Neon PostgreSQL access or with `DATABASE_URL` commented out in `backend/.env` to use local SQLite.
2. **Resolve Pre-existing ESLint Errors:** Address the 116 ESLint errors (primarily `no-unused-vars` and `react-hooks/set-state-in-effect`) in a dedicated cleanup PR.
3. **Harden `DebugAuthCSRFMiddleware` & `custom_exception_handler`:** Gate auth header debug logging behind `settings.DEBUG` and replace `print`/stdout tracebacks with structured `logger.exception`.
4. **Expand Test Coverage:** Add DRF `APITestCase` coverage for auth, RBAC permissions, and Annexure I–III workflows, and consider adding Vitest for frontend unit testing.
