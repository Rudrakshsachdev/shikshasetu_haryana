---
name: documentation-engineering
description: Maintain accurate, evidence-based architecture docs, setup guides, skills, and engineering reports for MSCMEP.
---

# Documentation & Engineering Reporting (MSCMEP)

## Activation Conditions
Use this skill when updating `README.md`, `PROJECT_CONTEXT.md`, `AGENTS.md`, `USER_MANUAL.md`, `skills/*/SKILL.md`, or writing engineering reports in `docs/`.

## Step-by-Step Workflow
1. **Verify Against Codebase:** Check actual file paths, symbol names, `requirements.txt`, `package.json`, `core/urls.py`, and `core/models.py` before documenting them.
2. **Keep Sources Synchronized:**
   - Update `PROJECT_CONTEXT.md` when architecture, endpoints, models, or setup commands change.
   - Update `AGENTS.md` if new skills are added or renamed under `skills/`.
3. **Enforce Evidence-Based Reporting:**
   - Only report test/lint/build results that were actually executed in the current session.
   - Clearly distinguish completed work, intentionally retained legacy items, and pending/unverified items.
   - Never include `.env` secrets, tokens, or private keys in documentation.

## Constraints & Validation Criteria
- Every file path and command referenced in documentation exists and is accurate.
- Official project identity is consistently `MSCMEP`.
- Mermaid diagrams render valid syntax without unquoted special-character labels.
