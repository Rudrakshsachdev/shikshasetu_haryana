"""
Development settings for ShikshaSetu backend.
SQLite, DEBUG=True, console emails, relaxed security.
"""

from .base import *  # noqa: F401,F403
import os

DEBUG = True

# ── Database ─────────────────────────────────────────────────────

import dj_database_url

DATABASE_URL = os.getenv('DATABASE_URL')

if DATABASE_URL:
    DATABASES = {
        'default': dj_database_url.parse(DATABASE_URL)
    }
    DATABASES['default']['CONN_MAX_AGE'] = 600
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }

# ── Email ────────────────────────────────────────────────────────

EMAIL_BACKEND = os.getenv('EMAIL_BACKEND', 'django.core.mail.backends.smtp.EmailBackend')

# ── JWT Cookies (no HTTPS in dev) ────────────────────────────────

JWT_COOKIE_SECURE = False
JWT_COOKIE_SAMESITE = 'Lax'
