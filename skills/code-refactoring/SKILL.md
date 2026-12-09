---
name: code-refactoring
description: Incrementally refactor and optimize MSCMEP backend and frontend code while preserving behavior.
---

# Code Refactoring & Optimization (MSCMEP)

## Activation Conditions
Use this skill when reducing duplication, splitting oversized modules (such as `core/models.py`, `core/views/action_plan.py`, or `src/services/api.js`), or optimizing slow queries/renders.

## Step-by-Step Workflow
1. **Establish Baseline Behavior:**
   - Identify all callers and tests for the target code before changing anything.
   - Run existing checks (`python manage.py test`, `npm run lint`, `npm run build`) to confirm a clean baseline.
2. **Refactor Incrementally:**
   - Extract shared helpers rather than duplicating logic across views or components.
   - Keep re-exports in place (e.g., `core/views/__init__.py`, `src/services/api.js`) so existing imports do not break.
   - Avoid premature abstractions or speculative rewrites of working modules.
3. **Verify Equivalence:**
   - Re-run tests, lint, and build after each logical step.
   - Confirm API responses, routes, and UI behavior remain unchanged.

## Constraints & Validation Criteria
- Zero breaking changes to public/internal module interfaces unless all callers are updated and verified.
- No behavior changes disguised as refactoring.
- All baseline checks pass after refactoring.
