"""
Settings package for ShikshaSetu backend.
Routes to development or production based on DJANGO_ENV env var.
Default: development
"""
import os

_env = os.getenv('DJANGO_ENV', 'development')

if _env == 'production':
    from .production import *  # noqa: F401,F403
else:
    from .development import *  # noqa: F401,F403
