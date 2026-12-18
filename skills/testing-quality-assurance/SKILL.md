---
name: testing-quality-assurance
description: Write, execute, and verify backend tests, frontend lint, and production builds in MSCMEP.
---

# Testing & Quality Assurance (MSCMEP)

## Activation Conditions
Use this skill whenever adding tests, verifying bug fixes, or running quality/build checks before completing a task.

## Step-by-Step Workflow
1. **Backend Testing:**
   - Inspect existing tests in `backend/backend/core/tests.py` (`SelfAssessmentScoringTestCase`).
   - Add unit/integration tests using `django.test.TestCase`, `rest_framework.test.APITestCase`, or `pytest` (`pytest-django`, `model-bakery`).
   - Run: `cd backend/backend && python manage.py test` (or `pytest`).
2. **Backend Static Checks:**
   - Run `python manage.py check` for Django configuration validation.
   - If using `ruff` or `mypy` (listed in `requirements.txt`), run them on modified backend files.
3. **Frontend Verification:**
   - Run ESLint: `cd frontend/shikshasetu-haryana && npm run lint`.
   - Run production build: `cd frontend/shikshasetu-haryana && npm run build`.
4. **Report Truthfully:** Record the exact commands run, pass/fail counts, and any skipped or unconfigured checks.

## Constraints & Validation Criteria
- Never claim tests or builds passed without executing them after the final edit.
- Do not relax assertions or modify unrelated code just to make checks pass.
- Clearly note that frontend automated unit/E2E tests are not yet configured if asked about frontend test coverage.
