---
name: backend-development
description: Develop and maintain Django REST Framework views, serializers, services, and URL routes in the MSCMEP backend.
---

# Backend Development (MSCMEP)

## Activation Conditions
Use this skill when adding or modifying Django views, serializers, services, middleware, or URL routes under `backend/backend/`.

## Step-by-Step Workflow
1. **Locate the Domain Module:** Find the relevant view module in `backend/backend/core/views/` (e.g., `auth.py`, `profile.py`, `assessment.py`, `action_plan.py`, `mentor_views.py`, `dashboards.py`).
2. **Follow DRF & Response Conventions:**
   - Use `success_response(message, data, status_code)` and `error_response(message, errors, status_code)` from `core/responses.py`.
   - Rely on `core.exceptions.custom_exception_handler` for consistent error formatting.
   - Keep business logic in `core/services.py` or model methods rather than duplicating it across views.
3. **Enforce Permissions & Validation:**
   - Apply role permissions from `core/views/permissions.py` (`IsAdminRole`, `IsPrincipalRole`, `IsMentorRole`, `IsAdminOrMentorRole`).
   - Validate request payloads using DRF serializers in `core/serializers.py`.
4. **Wire Routes & Exports:** Export new views in `core/views/__init__.py` and register routes in `core/urls.py`.
5. **Verify:** Run `python manage.py check` and `python manage.py test` (or `pytest`) in `backend/backend/`.

## Constraints & Validation Criteria
- Preserve backward compatibility of existing `/api/` endpoints and JSON payload keys.
- Never hardcode secrets or bypass `DEFAULT_PERMISSION_CLASSES` unintentionally.
- All Django system checks and tests pass after changes.
