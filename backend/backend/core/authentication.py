"""
This module defines a custom authentication class for a Django REST Framework application that uses JSON Web Tokens (JWT) for authentication. The `CookieJWTAuthentication` class extends the standard `JWTAuthentication` to read the JWT access token from an HttpOnly cookie instead of the Authorization header. It also enforces Cross-Site Request Forgery (CSRF) protection for unsafe HTTP methods (POST, PUT, DELETE, etc.) by implementing a custom CSRF check. This approach enhances security by preventing CSRF attacks while still allowing stateless authentication using JWTs. The authentication class ensures that only valid tokens are accepted and that the user associated with the token is authenticated before granting access to protected resources.
"""

from django.conf import settings
from django.middleware.csrf import CsrfViewMiddleware
from rest_framework import exceptions
from rest_framework_simplejwt.authentication import JWTAuthentication


class _CSRFCheck(CsrfViewMiddleware):
    def _reject(self, request, reason):
        return reason


class CookieJWTAuthentication(JWTAuthentication):
    """Read JWT access token from HttpOnly cookie and enforce CSRF for unsafe methods."""

    def authenticate(self, request):
        header = self.get_header(request)
        raw_token = None

        if header is not None:
            raw_token = self.get_raw_token(header)

        if raw_token is None:
            raw_token = request.COOKIES.get(settings.JWT_ACCESS_COOKIE_NAME)

        if raw_token is None:
            return None

        try:
            validated_token = self.get_validated_token(raw_token)
        except Exception:
            # Token is invalid/expired — return None so AllowAny views
            # still work. Protected views will get a 401 from the
            # permission layer instead.
            return None

        self.enforce_csrf(request)
        return self.get_user(validated_token), validated_token

    def enforce_csrf(self, request):
        if request.method in ('GET', 'HEAD', 'OPTIONS', 'TRACE'):
            return

        check = _CSRFCheck(lambda req: None)
        check.process_request(request)
        reason = check.process_view(request, None, (), {})
        if reason:
            raise exceptions.PermissionDenied(f'CSRF Failed: {reason}')
