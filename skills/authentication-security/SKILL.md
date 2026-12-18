---
name: authentication-security
description: Implement and audit JWT authentication, RBAC permissions, input validation, and security controls in MSCMEP.
---

# Authentication & Security (MSCMEP)

## Activation Conditions
Use this skill when modifying authentication flows (`/api/auth/`, `AuthContext.jsx`, `api.js`), role permissions (`core/views/permissions.py`, `ProtectedRoute`), password reset, or production security settings.

## Step-by-Step Workflow
1. **Verify Auth Architecture:**
   - Backend uses `djangorestframework_simplejwt` (15m access, 7d rotating/blacklisted refresh) and `AUTH_USER_MODEL = 'core.User'`.
   - Frontend stores tokens in `localStorage` via `AuthContext.jsx` and refreshes automatically on 401 in `src/services/api.js`.
2. **Enforce RBAC:**
   - Backend: Every non-public view must declare appropriate `permission_classes` (`IsAdminRole`, `IsPrincipalRole`, `IsMentorRole`, `IsAdminOrMentorRole`) and object-level checks (e.g., `_is_mentor_for_college`).
   - Frontend: Wrap protected routes in `<ProtectedRoute allowedRoles={[...]}>` in `src/App.jsx`.
3. **Protect Sensitive Data:**
   - Never log, print, or commit `.env` values, passwords, tokens, or `DJANGO_SECRET_KEY`.
   - Avoid logging `Authorization` or `Cookie` headers in production.
   - Validate all user inputs via DRF serializers and Django password validators.

## Constraints & Validation Criteria
- Public endpoints must explicitly justify `AllowAny` and avoid exposing PII or internal admin data.
- Role-restricted endpoints must reject unauthorized roles with HTTP 403.
- No secrets or credentials appear in code, docs, or logs.
