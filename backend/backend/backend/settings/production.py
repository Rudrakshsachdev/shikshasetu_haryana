"""
Production settings for ShikshaSetu backend.
PostgreSQL, security hardened, structured logging, WhiteNoise static files.
"""

import os

from .base import *  # noqa: F401,F403

DEBUG = False

# ── Enforce a real secret key in production ──────────────────────

if SECRET_KEY == 'django-insecure-dev-only-change-me':
    raise ValueError('DJANGO_SECRET_KEY must be set to a strong random value in production.')

# ── Database (PostgreSQL) ────────────────────────────────────────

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
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.getenv('POSTGRES_DB', 'shikshasetu'),
            'USER': os.getenv('POSTGRES_USER', 'shikshasetu'),
            'PASSWORD': os.getenv('POSTGRES_PASSWORD', ''),
            'HOST': os.getenv('POSTGRES_HOST', 'localhost'),
            'PORT': os.getenv('POSTGRES_PORT', '5432'),
            'CONN_MAX_AGE': 600,
            'OPTIONS': {
                'connect_timeout': 10,
            },
        }
    }


CORS_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        'CORS_ALLOWED_ORIGINS',
        'http://localhost:3000,http://127.0.0.1:3000',
    ).split(',')
    if origin.strip()
]
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        'CSRF_TRUSTED_ORIGINS',
        'http://localhost:3000,http://127.0.0.1:3000',
    ).split(',')
    if origin.strip()
]



ALLOWED_HOSTS = [
    "shikshasetu-hshec-gkg2fqggfbc4dwet.westindia-01.azurewebsites.net",
    "localhost",
    "127.0.0.1",
] + [f"169.254.129.{i}" for i in range(1, 255)]

# ── Email (SMTP) ─────────────────────────────────────────────────

EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'

# ── JWT Cookies (secure in production) ───────────────────────────

JWT_COOKIE_SECURE = True
JWT_COOKIE_SAMESITE = 'None'

# ── Static files with WhiteNoise ─────────────────────────────────

MIDDLEWARE.insert(1, 'whitenoise.middleware.WhiteNoiseMiddleware')
STORAGES = {
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
    },
}

# ── Security headers ────────────────────────────────────────────

SECURE_SSL_REDIRECT = os.getenv('SECURE_SSL_REDIRECT', 'True').lower() == 'true'
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
CSRF_COOKIE_SAMESITE = 'None'
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_BROWSER_XSS_FILTER = True
X_FRAME_OPTIONS = 'DENY'
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

# ── Production logging (JSON structured) ─────────────────────────

LOGGING['handlers']['console']['formatter'] = 'verbose'
LOGGING['root']['level'] = 'WARNING'
LOGGING['loggers']['core']['level'] = 'INFO'

# ── Sentry (optional) ───────────────────────────────────────────

SENTRY_DSN = os.getenv('SENTRY_DSN', '')
if SENTRY_DSN:
    import sentry_sdk
    from sentry_sdk.integrations.django import DjangoIntegration
    sentry_sdk.init(
        dsn=SENTRY_DSN,
        integrations=[DjangoIntegration()],
        traces_sample_rate=float(os.getenv('SENTRY_TRACES_SAMPLE_RATE', '0.1')),
        send_default_pii=False,
    )
