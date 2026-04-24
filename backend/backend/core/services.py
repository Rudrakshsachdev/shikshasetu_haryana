"""
This module contains core services for a Django application, specifically related to user authentication and token generation. The `build_token_pair` function generates a pair of JWT tokens (refresh and access) for a given user using the `RefreshToken` class from the `rest_framework_simplejwt` library. This allows the application to manage user sessions securely by providing tokens that can be used for authentication in subsequent API requests. The refresh token can be used to obtain new access tokens without requiring the user to log in again, enhancing the user experience while maintaining security.
"""

from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User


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


def generate_password_reset_token(user):
    """
    Generate a password reset token for a user using Django's built-in PasswordResetTokenGenerator.
    Returns a tuple of (uid, token).
    """
    token_generator = PasswordResetTokenGenerator()
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = token_generator.make_token(user)
    return uid, token


def validate_password_reset_token(uid, token):
    """
    Validate a password reset token and return the user if valid.
    Raises ValueError if token is invalid or expired.
    """
    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=user_id)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        raise ValueError('Invalid reset token.')

    token_generator = PasswordResetTokenGenerator()
    if not token_generator.check_token(user, token):
        raise ValueError('Reset token has expired.')

    return user


def send_password_reset_email(user, reset_link):
    """
    Send a password reset email to the user with the reset link.
    """
    subject = 'Reset Your Password - ShikshaSetu Haryana'
    
    message = f"""Hello {user.first_name or user.email},

We received a request to reset the password for your ShikshaSetu Haryana account.

Click the link below to reset your password:
{reset_link}

This link will expire in 24 hours.

If you did not request a password reset, please ignore this email. Your account remains secure.

For support, please contact our team at support@shikshasetu.haryana.gov.in

Best regards,
ShikshaSetu Haryana Team"""

    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"Error sending password reset email to {user.email}: {str(e)}")
        return False


def invalidate_user_tokens(user):
    """
    Invalidate all refresh tokens for a user by blacklisting them.
    This forces the user to re-authenticate after password reset.
    """
    try:
        # Get all refresh tokens for this user and blacklist them
        from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
        outstanding_tokens = OutstandingToken.objects.filter(user=user)
        for outstanding_token in outstanding_tokens:
            if not outstanding_token.blacklistedtoken_set.exists():
                BlacklistedToken.objects.create(token=outstanding_token)
    except Exception as e:
        print(f"Error invalidating tokens for user {user.email}: {str(e)}")
        pass