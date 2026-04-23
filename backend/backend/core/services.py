"""
This module contains core services for a Django application, specifically related to user authentication and token generation. The `build_token_pair` function generates a pair of JWT tokens (refresh and access) for a given user using the `RefreshToken` class from the `rest_framework_simplejwt` library. This allows the application to manage user sessions securely by providing tokens that can be used for authentication in subsequent API requests. The refresh token can be used to obtain new access tokens without requiring the user to log in again, enhancing the user experience while maintaining security.
"""

from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken


def build_token_pair(user):
    """
    This function generates a pair of JWT tokens (refresh and access) for a given user. It utilizes the `RefreshToken` class from the `rest_framework_simplejwt` library to create a refresh token, which can then be used to generate an access token. The function returns a dictionary containing both the refresh and access tokens as strings, allowing the application to manage user authentication securely and efficiently.
    """

    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def set_auth_cookies(response, access_token, refresh_token):
    response.set_cookie(
        key=settings.JWT_ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=settings.JWT_COOKIE_HTTPONLY,
        secure=settings.JWT_COOKIE_SECURE,
        samesite=settings.JWT_COOKIE_SAMESITE,
        path=settings.JWT_COOKIE_PATH,
    )
    response.set_cookie(
        key=settings.JWT_REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=settings.JWT_COOKIE_HTTPONLY,
        secure=settings.JWT_COOKIE_SECURE,
        samesite=settings.JWT_COOKIE_SAMESITE,
        path=settings.JWT_COOKIE_PATH,
    )
    return response


def clear_auth_cookies(response):
    response.delete_cookie(
        key=settings.JWT_ACCESS_COOKIE_NAME,
        path=settings.JWT_COOKIE_PATH,
        samesite=settings.JWT_COOKIE_SAMESITE,
    )
    response.delete_cookie(
        key=settings.JWT_REFRESH_COOKIE_NAME,
        path=settings.JWT_COOKIE_PATH,
        samesite=settings.JWT_COOKIE_SAMESITE,
    )
    return response