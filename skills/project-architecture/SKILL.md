---
name: project-architecture
description: Understand MSCMEP system architecture, frontend-backend dependencies, module boundaries, and architectural impact before making changes.
---

# Project Architecture Understanding (MSCMEP)

## Activation Conditions
Use this skill before implementing cross-cutting features, modifying shared modules (`api.js`, `AuthContext.jsx`, `core/models.py`, `core/urls.py`, `core/views/permissions.py`), or onboarding onto an unfamiliar part of MSCMEP.

## Step-by-Step Workflow
1. **Read Source of Truth:** Review `PROJECT_CONTEXT.md` sections 3–6 to confirm system boundaries and data flow.
2. **Trace Entry Points:**
   - **Frontend:** Start at `frontend/shikshasetu-haryana/src/App.jsx` for routes and `ProtectedRoute` role gates, then follow imports to `src/pages/`, `src/components/`, `src/context/AuthContext.jsx`, and `src/services/api.js`.
   - **Backend:** Start at `backend/backend/backend/urls.py` -> `backend/backend/core/urls.py` -> `backend/backend/core/views/<module>.py` -> `core/serializers.py` -> `core/models.py`.
3. **Identify Shared Dependencies:**
   - Frontend: `api.js` (JWT injection, 401 refresh), `AuthContext.jsx` (user session), `Toast`, `GlobalLoader`.
   - Backend: `core/responses.py` (`success_response`, `error_response`), `core/exceptions.py`, `core/views/permissions.py`, `core/services.py`.
4. **Assess Impact:** Map every caller of a shared function, API endpoint, or model field before editing. Check whether changes affect `principal`, `mentor`, `admin`, or public flows.

## Constraints & Validation Criteria
- Do not restructure `frontend/shikshasetu-haryana/` or `backend/backend/` directory layouts.
- Preserve existing `/api/` route prefixes and `{ success, message, data, errors }` response envelopes.
- Confirm all impacted modules are identified before writing code.
