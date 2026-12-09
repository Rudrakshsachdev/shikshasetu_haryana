# AGENTS.md — AI Coding Agent Instructions for MSCMEP

> **Project Name:** `MSCMEP` (Model Sanskrit Colleges Monitoring and Evaluation Platform)  
> **Primary Architecture Reference:** [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md)

## 1. Purpose & Discovery

This repository uses `PROJECT_CONTEXT.md` as the authoritative architecture reference and `skills/` for reusable, task-specific engineering workflows.

**Before making changes:**
1. Read [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md) for system architecture, directory layout, database models, API conventions, and known technical debt.
2. Identify the relevant skill(s) from the **Skill Index** below based on your task.
3. Load and read the full `SKILL.md` file(s) using relative paths (`skills/<skill-name>/SKILL.md`) before writing code or modifying configuration.

---

## 2. Non-Negotiable Engineering Rules

- **Official Identity:** Always use `MSCMEP` for user-facing branding, documentation, and new metadata. Do not rename legacy compatibility identifiers (`frontend/shikshasetu-haryana/` directory, `hshecshikshasetu` Azure Web App target, or `shikshasetu` PostgreSQL fallback defaults) without an explicit migration plan.
- **Inspect First:** Verify exact file paths, model fields (`backend/backend/core/models.py`), and API routes (`backend/backend/core/urls.py`) before editing.
- **Preserve Contracts:** Keep `/api/` endpoints, `{ success, message, data, errors }` response envelopes, and RBAC roles (`principal`, `mentor`, `admin`) backward-compatible.
- **Protect Secrets:** Never read, print, log, or commit `.env` files, tokens, passwords, or private keys.
- **Evidence-Based Verification:** Run relevant checks (`npm run lint`, `npm run build`, `python manage.py test`) after your final edit and report only observed results.

---

## 3. Skill Index

| Skill | Path | Activate When |
| :--- | :--- | :--- |
| **Project Architecture** | [`skills/project-architecture/SKILL.md`](skills/project-architecture/SKILL.md) | Tracing cross-module dependencies, onboarding, or modifying shared core files (`App.jsx`, `api.js`, `AuthContext.jsx`, `models.py`, `urls.py`). |
| **Frontend Development** | [`skills/frontend-development/SKILL.md`](skills/frontend-development/SKILL.md) | Building or editing React components, pages, routes, or `src/services/api.js` calls. |
| **Backend Development** | [`skills/backend-development/SKILL.md`](skills/backend-development/SKILL.md) | Creating or modifying Django REST Framework views, serializers, services, or URL routes. |
| **Database Engineering** | [`skills/database-engineering/SKILL.md`](skills/database-engineering/SKILL.md) | Editing `core/models.py`, generating/applying migrations, or optimizing ORM queries. |
| **Authentication & Security** | [`skills/authentication-security/SKILL.md`](skills/authentication-security/SKILL.md) | Modifying JWT auth, RBAC permissions (`permissions.py`, `ProtectedRoute`), password reset, or security headers. |
| **Testing & QA** | [`skills/testing-quality-assurance/SKILL.md`](skills/testing-quality-assurance/SKILL.md) | Writing tests, running `manage.py test` / `pytest`, `npm run lint`, or `npm run build`. |
| **UI/UX & Design** | [`skills/ui-ux-design/SKILL.md`](skills/ui-ux-design/SKILL.md) | Updating CSS Modules, responsive layouts, typography, branding, or accessibility. |
| **API & Integration** | [`skills/api-integration/SKILL.md`](skills/api-integration/SKILL.md) | Modifying `/api/` contracts, `api.js` wrappers, SMTP email, Cloudinary assets, or Excel/PDF exports. |
| **Code Refactoring** | [`skills/code-refactoring/SKILL.md`](skills/code-refactoring/SKILL.md) | Reducing duplication, splitting large modules, or optimizing performance while preserving behavior. |
| **Documentation Engineering** | [`skills/documentation-engineering/SKILL.md`](skills/documentation-engineering/SKILL.md) | Updating `README.md`, `PROJECT_CONTEXT.md`, `AGENTS.md`, `USER_MANUAL.md`, `skills/`, or `docs/` reports. |

---

## 4. How Agents Should Follow Skills

1. **Select:** Match your task to one or more skills in the table above (e.g., adding a new API-backed React page activates `frontend-development`, `backend-development`, and `api-integration`).
2. **Load:** Read the target `skills/<name>/SKILL.md` file(s) completely.
3. **Execute & Validate:** Follow the skill's step-by-step workflow and verify every item in its **Constraints & Validation Criteria** before concluding.
