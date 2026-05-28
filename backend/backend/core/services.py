"""
This module contains core services for a Django application, specifically related to user authentication and token generation. The `build_token_pair` function generates a pair of JWT tokens (refresh and access) for a given user using the `RefreshToken` class from the `rest_framework_simplejwt` library. This allows the application to manage user sessions securely by providing tokens that can be used for authentication in subsequent API requests. The refresh token can be used to obtain new access tokens without requiring the user to log in again, enhancing the user experience while maintaining security.
"""

import logging
import os
from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User

logger = logging.getLogger(__name__)


def build_token_pair(user):
    """
    This function generates a pair of JWT tokens (refresh and access) for a given user. It utilizes the `RefreshToken` class from the `rest_framework_simplejwt` library to create a refresh token, which can then be used to generate an access token. The function returns a dictionary containing both the refresh and access tokens as strings, allowing the application to manage user authentication securely and efficiently.

    Args:
        user: The user object for which tokens are to be generated.

    Returns:
        A dictionary containing the refresh and access tokens.
    """

    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def set_auth_cookies(response, access_token, refresh_token):
    """
    This function sets the access and refresh tokens in the response cookies.

    Args:
        response: The response object.
        access_token: The access token.
        refresh_token: The refresh token.
    
    Returns:
        The response object with the cookies set.
    """

    # Set access token cookie
    response.set_cookie(
        key=settings.JWT_ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=settings.JWT_COOKIE_HTTPONLY,
        secure=settings.JWT_COOKIE_SECURE,
        samesite=settings.JWT_COOKIE_SAMESITE,
        path=settings.JWT_COOKIE_PATH,
    )

    # Set refresh token cookie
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
    """
    This function clears the access and refresh tokens from the response cookies.

    Args:
        response: The response object.
    
    Returns:
        The response object with the cookies cleared.
    """

    # Delete access token cookie
    response.delete_cookie(
        key=settings.JWT_ACCESS_COOKIE_NAME,
        path=settings.JWT_COOKIE_PATH,
        samesite=settings.JWT_COOKIE_SAMESITE,
    )

    # Delete refresh token cookie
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
    Uses a rich HTML template matching the ShikshaSetu portal design language,
    with a plain-text fallback for email clients that don't render HTML.
    """
    from django.template.loader import render_to_string

    subject = 'Reset Your Password — ShikshaSetu Portal'

    # Build display name
    user_name = user.first_name or user.email.split('@')[0]
    if user.first_name and user.last_name:
        user_name = f"{user.first_name} {user.last_name}"

    # College name (if associated)
    college_name = user.college.name if user.college else 'your affiliated institution'

    # Portal base URL
    portal_url = settings.FRONTEND_RESET_PASSWORD_URL.rsplit('/', 1)[0]

    # Backend static files base URL (for logo images in email)
    # In development: http://localhost:8000, in production: your domain
    backend_url = os.getenv(
        'BACKEND_BASE_URL',
        'http://localhost:8000'
    )

    # Template context
    context = {
        'user_name': user_name,
        'user_email': user.email,
        'college_name': college_name,
        'reset_link': reset_link,
        'portal_url': portal_url,
        'haryana_logo_url': "https://res.cloudinary.com/da5qvjbmw/image/upload/v1777172052/haryana-logo_nik8mu.png",
        'hshec_logo_url': "https://res.cloudinary.com/da5qvjbmw/image/upload/v1777172014/hshec_logo_sbxgs5.png",
    }

    # Render HTML template
    html_message = render_to_string('emails/password_reset.html', context)

    # Plain-text fallback
    plain_message = (
        f"Dear {user_name},\n\n"
        f"We received a request to reset the password for your ShikshaSetu account "
        f"registered under {college_name}.\n\n"
        f"Click the link below to reset your password:\n"
        f"{reset_link}\n\n"
        f"This link is valid for 30 minutes.\n\n"
        f"If you did not request this reset, please ignore this email — "
        f"your account remains secure.\n\n"
        f"For assistance, contact our helpdesk at support@shikshasetu.haryana.gov.in "
        f"or call 0172-2560888.\n\n"
        f"Regards,\n"
        f"ShikshaSetu Portal Administration Team\n"
        f"Haryana State Higher Education Council, Government of Haryana"
    )

    try:
        send_mail(
            subject=subject,
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL.strip(),
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False,
        )
        logger.info("Successfully sent password reset email to %s via Brevo SMTP relay.", user.email)
        return True
    except Exception:
        logger.exception('Failed to send password reset email to %s via Brevo SMTP relay', user.email)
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
    except Exception:
        logger.exception('Failed to invalidate tokens for user %s', user.email)