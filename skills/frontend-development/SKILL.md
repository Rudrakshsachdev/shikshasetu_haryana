---
name: frontend-development
description: Build and modify React components, pages, routes, and API calls in the MSCMEP frontend following project conventions.
---

# Frontend Development (MSCMEP)

## Activation Conditions
Use this skill when creating or editing React components, pages, routing, or client-side API integrations under `frontend/shikshasetu-haryana/src/`.

## Step-by-Step Workflow
1. **Check Existing Patterns:** Inspect `src/App.jsx` for routing conventions and `src/components/` or `src/pages/` for existing UI components before creating new ones.
2. **Follow Component Structure:**
   - Place shared components in `src/components/<ComponentName>/` with `<ComponentName>.jsx` and `<ComponentName>.module.css`.
   - Place route pages in `src/pages/<PageName>/`.
   - Use `MSCMEP` for all user-facing branding; do not reintroduce legacy `ShikshaSetu` branding.
3. **Integrate with API & Auth:**
   - Add API functions in `src/services/api.js` using the centralized `request()` wrapper (handles `Bearer` token and 401 refresh). Never duplicate raw `fetch` auth logic in components.
   - Access auth state via `useAuth()` from `src/context/AuthContext.jsx`.
   - Gate authenticated/role-specific routes in `src/App.jsx` with `<ProtectedRoute allowedRoles={[...]}>`.
4. **Handle UI States:** Implement explicit loading, error, and empty states (using `GlobalLoader` / `Toast` where appropriate).
5. **Verify:** Run `npm run lint` and `npm run build` in `frontend/shikshasetu-haryana/`.

## Constraints & Validation Criteria
- `npm run lint` passes with zero ESLint errors (`eslint.config.js`).
- `npm run build` completes cleanly.
- Existing navigation, role redirects (`getDefaultDashboardPath`), and workflows remain intact.
