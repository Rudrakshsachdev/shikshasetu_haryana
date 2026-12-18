---
name: ui-ux-design
description: Maintain visual consistency, responsive layouts, design tokens, and accessibility across the MSCMEP frontend.
---

# UI/UX & Design Consistency (MSCMEP)

## Activation Conditions
Use this skill when styling components, building new UI screens, updating layouts, or modifying CSS Modules in `frontend/shikshasetu-haryana/src/`.

## Step-by-Step Workflow
1. **Use Existing Design System:**
   - Inspect `src/styles/` and `index.html` (uses `Inter` and `Noto Sans Devanagari` fonts).
   - Reuse existing color variables, spacing, card patterns, and status badges from sibling `*.module.css` files.
2. **Preserve Branding:**
   - Display `MSCMEP` (or `MSCMEP | Haryana State Higher Education Council` in document titles) consistently.
   - Retain official HSHEC/Government of Haryana emblems and address (`Takniki Shiksha Sadan, Sector-04, Panchkula`).
3. **Ensure Responsiveness & Accessibility:**
   - Support both desktop and mobile viewports (reference `HeroV2` / `MobHero` or `AuthLayout` responsive patterns).
   - Provide semantic HTML (`<header>`, `<main>`, `<aside>`, `<button>`), `aria-label` attributes on icon-only controls, and keyboard focusability.
4. **Verify:** Run `npm run lint` and `npm run build`.

## Constraints & Validation Criteria
- Avoid unrequested redesigns of existing dashboards or landing pages.
- Do not introduce global CSS overrides that leak into unrelated CSS Modules.
- No legacy `ShikshaSetu` branding in visible UI text.
