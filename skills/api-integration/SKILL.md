---
name: api-integration
description: Maintain REST API contracts, frontend-backend integration, email/export integrations, and error handling in MSCMEP.
---

# API & Integration Engineering (MSCMEP)

## Activation Conditions
Use this skill when adding or modifying API endpoints in `core/urls.py`, client methods in `src/services/api.js`, or external integrations (Brevo SMTP email, Cloudinary assets, Vercel/Azure configs, Excel/PDF exports).

## Step-by-Step Workflow
1. **Verify Both Sides of the Contract:**
   - Check backend URL in `backend/backend/core/urls.py`, serializer fields in `core/serializers.py`, and response shape (`success_response` / `error_response`).
   - Check matching client method in `frontend/shikshasetu-haryana/src/services/api.js`.
2. **Handle Failures Gracefully:**
   - Backend: Catch external service errors (e.g., `send_mail` in `core/services.py`) and return structured `error_response` with appropriate HTTP status codes.
   - Frontend: Let `request()` in `api.js` normalize `{ success: false, message, errors }` into thrown `Error` objects with `.status` and `.errors`.
3. **Protect Integration Boundaries:**
   - Do not modify Azure Web App resource name (`hshecshikshasetu` in `.github/workflows/main_hshecshikshasetu.yml`) or `vercel.json` rewrites unless explicitly migrating infrastructure.
   - Use environment variables (`VITE_API_BASE`, `EMAIL_HOST*`, `SENTRY_DSN`) rather than hardcoded endpoints or credentials.

## Constraints & Validation Criteria
- Request and response schemas match between `api.js` and `core/urls.py` views.
- No production credentials or API keys are hardcoded or logged.
- File exports (`openpyxl`, `reportlab`) set appropriate `Content-Type` and `Content-Disposition` headers.
