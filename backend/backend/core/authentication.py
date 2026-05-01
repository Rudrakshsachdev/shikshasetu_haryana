"""
This module defines a custom authentication class for a Django REST Framework application that uses JSON Web Tokens (JWT) for authentication. The `CookieJWTAuthentication` class extends the standard `JWTAuthentication` to read the JWT access token from an HttpOnly cookie instead of the Authorization header. It also enforces Cross-Site Request Forgery (CSRF) protection for unsafe HTTP methods (POST, PUT, DELETE, etc.) by implementing a custom CSRF check. This approach enhances security by preventing CSRF attacks while still allowing stateless authentication using JWTs. The authentication class ensures that only valid tokens are accepted and that the user associated with the token is authenticated before granting access to protected resources.
"""

from django.conf import settings
from django.middleware.csrf import CsrfViewMiddleware
from rest_framework import exceptions
from rest_framework_simplejwt.authentication import JWTAuthentication


class _CSRFCheck(CsrfViewMiddleware):

    """
    This class checks for CSRF protection by extending the CsrfViewMiddleware. In simple 
    terms, CSRF protection is a security measure that prevents Cross-Site Request Forgery 
    attacks.
    """

    """
    This function is called when CSRF protection is required but the token is invalid or missing.
    In simple terms, it rejects the request if the CSRF token is invalid or missing.

    args:
    request: The request object.
    reason: The reason for the CSRF check failure.

    Returns:
    reason: The reason for the CSRF check failure.
    """
    def _reject(self, request, reason):
        return reason


class CookieJWTAuthentication(JWTAuthentication):
    """
    Read JWT access token from HttpOnly cookie and enforce CSRF for unsafe methods.
    In simple terms, it reads the JWT access token from an HttpOnly cookie and enforces 
    CSRF protection for unsafe HTTP methods (POST, PUT, DELETE, etc.) by implementing 
    a custom CSRF check. This approach enhances security by preventing CSRF attacks 
    while still allowing stateless authentication using JWTs. The authentication class 
    ensures that only valid tokens are accepted and that the user associated with the 
    token is authenticated before granting access to protected resources.
    """


    """
    This method is called when the request is authenticated. In simple terms, it 
    authenticates the request and returns the user and token if the token is valid and 
    not expired. Otherwise, it returns None.

    args:
    request: The request object.

    Returns:
    (user, token): The user and token if the token is valid and not expired, otherwise None.
    """
    def authenticate(self, request):

        # here, in this line we get the header from the request.
        header = self.get_header(request)

        # here, in this line we initialize the raw token to None.
        raw_token = None

        # here, in this line we check if the header is not None.
        if header is not None:

            # here, in this line we get the raw token from the header.
            raw_token = self.get_raw_token(header)

        # here, in this line we check if the raw token is None.
        if raw_token is None:

            # here, in this line we get the raw token from the cookie.
            raw_token = request.COOKIES.get(settings.JWT_ACCESS_COOKIE_NAME)

        # here, in this line we check if the raw token is None.
        if raw_token is None:

            # here, in this line we return None.
            return None

        try:
            # here, in this line we get the validated token from the raw token.
            validated_token = self.get_validated_token(raw_token)

        except Exception:
            # Token is invalid/expired — return None so AllowAny views
            # still work. Protected views will get a 401 from the
            # permission layer instead.
            return None

        # here, in this line we enforce the CSRF check.
        self.enforce_csrf(request)

        # here, in this line we return the user and token.
        return self.get_user(validated_token), validated_token

    """
    This method enforces the CSRF check. In simple terms, it checks if the request 
    has a valid CSRF token. If the token is invalid or missing, it raises a 
    PermissionDenied exception.

    args:
    request: The request object.

    Returns:
    None: If the CSRF check is successful.

    Raises:
    exceptions.PermissionDenied: If the CSRF check fails.
    """
    def enforce_csrf(self, request):

        # here, in this line we check if the method is GET, HEAD, OPTIONS, or TRACE.
        if request.method in ('GET', 'HEAD', 'OPTIONS', 'TRACE'):
            return

        # here, in this line we create a CSRF check object.
        check = _CSRFCheck(lambda req: None)
        
        # here, in this line we process the request.
        check.process_request(request)

        # here, in this line we get the reason for the CSRF check failure.
        reason = check.process_view(request, None, (), {})

        # here, in this line we raise a PermissionDenied exception if the CSRF check fails.
        if reason:
            raise exceptions.PermissionDenied(f'CSRF Failed: {reason}')
