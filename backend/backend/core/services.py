"""
This module contains core services for a Django application, specifically related to user authentication and token generation. The `build_token_pair` function generates a pair of JWT tokens (refresh and access) for a given user using the `RefreshToken` class from the `rest_framework_simplejwt` library. This allows the application to manage user sessions securely by providing tokens that can be used for authentication in subsequent API requests. The refresh token can be used to obtain new access tokens without requiring the user to log in again, enhancing the user experience while maintaining security.
"""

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