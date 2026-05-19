"""
Development settings for ShikshaSetu backend.
SQLite, DEBUG=True, console emails, relaxed security.
"""

from .base import *  # noqa: F401,F403

DEBUG = True

# ── Database ─────────────────────────────────────────────────────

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
