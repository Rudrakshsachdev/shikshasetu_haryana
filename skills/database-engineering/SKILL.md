---
name: database-engineering
description: Safely design, migrate, and query Django ORM models for SQLite (dev) and PostgreSQL (prod) in MSCMEP.
---

# Database Engineering (MSCMEP)

## Activation Conditions
Use this skill when modifying `backend/backend/core/models.py`, creating or reviewing migrations in `core/migrations/`, or optimizing ORM queries.

## Step-by-Step Workflow
1. **Inspect Existing Schema:** Read the target model and its foreign keys/related names in `backend/backend/core/models.py` before making changes.
2. **Design Safe Changes:**
   - Add nullable fields or sensible defaults for new columns on populated tables.
   - Maintain referential integrity (`on_delete`, `unique_together` / `UniqueConstraint`).
   - Use `django.db.transaction.atomic` for multi-model writes (e.g., submission + `SubmissionHistory`).
3. **Generate & Inspect Migrations:**
   - Run `python manage.py makemigrations` in `backend/backend/`.
   - Inspect the generated migration file in `core/migrations/` to confirm no unintended destructive operations (`DeleteModel`, `RemoveField`, `RenameField` without data migration).
   - Apply with `python manage.py migrate`.
4. **Optimize Queries:** Use `select_related` / `prefetch_related` in list/dashboard/export views to avoid N+1 queries.

## Constraints & Validation Criteria
- Never edit or delete already-applied migration files.
- Never rename existing database tables or legacy `shikshasetu` PostgreSQL fallback defaults in `settings/production.py` without a verified migration plan.
- `python manage.py makemigrations --check --dry-run` reports no pending ungenerated migrations.
