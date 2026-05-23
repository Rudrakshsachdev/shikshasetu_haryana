from django.conf import settings
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from ..responses import success_response, error_response
from ..services import (
	build_token_pair,
	clear_auth_cookies,
	set_auth_cookies,
	generate_password_reset_token,
	validate_password_reset_token,
	send_password_reset_email,
	invalidate_user_tokens,
)
from ..serializers import (
	LoginSerializer,
	UserProfileSerializer,
	UserRegistrationSerializer,
	ForgotPasswordSerializer,
	ResetPasswordSerializer,
)
from ..models import User
from .permissions import _enforce_csrf


class RegisterView(APIView):
	"""
	This class defines an API view for user registration. It allows any user to access the endpoint without authentication. The view handles the creation of new user accounts, validates the input data using the UserRegistrationSerializer, and returns a success response with the created user's profile and authentication tokens.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		_enforce_csrf(request)
		serializer = UserRegistrationSerializer(data=request.data, context={'request': request})
		serializer.is_valid(raise_exception=True)
		user = serializer.save()
		tokens = build_token_pair(user)
		response = success_response(
			'Account created successfully.',
			{
				'user': UserProfileSerializer(user).data,
			},
			status_code=status.HTTP_201_CREATED,
		)
		return set_auth_cookies(response, tokens['access'], tokens['refresh'])


class LoginView(APIView):
	"""
	This class defines an API view for user login. It allows any user to access the endpoint without authentication. The view validates the user's credentials using the LoginSerializer, authenticates the user, and returns a success response with the user's profile and authentication tokens if the login is successful. This endpoint is essential for allowing users to access protected resources by providing valid credentials and receiving the necessary tokens for authentication in subsequent requests.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		_enforce_csrf(request)
		serializer = LoginSerializer(data=request.data, context={'request': request})
		serializer.is_valid(raise_exception=True)
		user = serializer.validated_data['user']
		tokens = build_token_pair(user)
		response = success_response(
			'Login successful.',
			{
				'user': UserProfileSerializer(user).data,
			},
		)
		return set_auth_cookies(response, tokens['access'], tokens['refresh'])


@method_decorator(ensure_csrf_cookie, name='dispatch')
class CsrfTokenView(APIView):
	permission_classes = [AllowAny]

	def get(self, request):
		return success_response('CSRF cookie set successfully.')


class RefreshTokenAPIView(TokenRefreshView):
	"""
	This class defines an API view for refreshing JWT tokens. It allows any user to access the endpoint without authentication. The view extends the TokenRefreshView from the rest_framework_simplejwt library, which handles the logic for refreshing access tokens using a valid refresh token. The post method is overridden to return a success response with the new tokens when the refresh is successful. This endpoint is crucial for maintaining user sessions without requiring them to log in again, as it allows clients to obtain new access tokens using their refresh tokens.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request, *args, **kwargs):
		_enforce_csrf(request)
		refresh_value = request.data.get('refresh') or request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME)
		if not refresh_value:
			raise PermissionDenied('Refresh token not provided.')

		serializer = self.get_serializer(data={'refresh': refresh_value})
		serializer.is_valid(raise_exception=True)
		new_access = serializer.validated_data.get('access')
		new_refresh = serializer.validated_data.get('refresh', refresh_value)

		wrapped = success_response('Token refreshed successfully.')
		if new_access and new_refresh:
			return set_auth_cookies(wrapped, new_access, new_refresh)
		return wrapped


class LogoutView(APIView):
	permission_classes = [IsAuthenticated]

	def post(self, request):
		refresh_token = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME) or request.data.get('refresh')

		if refresh_token:
			try:
				token = RefreshToken(refresh_token)
				token.blacklist()
			except TokenError:
				pass

		response = success_response('Logout successful.')
		return clear_auth_cookies(response)


class ProfileView(APIView):
	"""
	This class defines an API view for retrieving the authenticated user's profile information. It requires the user to be authenticated to access the endpoint. The view retrieves the user's profile data using the UserProfileSerializer and returns a success response with the serialized data. This endpoint allows users to view their own profile information, which can include details such as their email, name, phone number, role, associated college, and date joined. It is an essential part of the user experience, enabling users to access and review their account information securely
	"""
	permission_classes = [IsAuthenticated]

	def get(self, request):
		return success_response('Profile retrieved successfully.', UserProfileSerializer(request.user).data)


class ForgotPasswordView(APIView):
	"""
	View for handling forgot password requests.
	Accepts an email address and sends a password reset link if the user exists.
	Always returns a generic success message for security (no email enumeration).
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth_forgot'

	def post(self, request):
		_enforce_csrf(request)
		serializer = ForgotPasswordSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)

		email = serializer.validated_data['email']

		# Always return success for security, but only send email if user exists
		try:
			user = User.objects.get(email__iexact=email)
			uid, token = generate_password_reset_token(user)
			reset_url = f"{settings.FRONTEND_RESET_PASSWORD_URL}?uid={uid}&token={token}"
			send_password_reset_email(user, reset_url)
		except User.DoesNotExist:
			# Silently ignore - don't reveal if email exists
			pass

		return success_response(
			'If an account exists with this email, you will receive a password reset link shortly.',
		)


class ResetPasswordView(APIView):
	"""
	View for handling password reset with a valid reset token.
	Validates the token, updates the password, invalidates all user tokens, and clears cookies.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth_reset'

	def post(self, request):
		_enforce_csrf(request)
		serializer = ResetPasswordSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)

		uid = serializer.validated_data['uid']
		token = serializer.validated_data['token']
		password = serializer.validated_data['password']

		try:
			user = validate_password_reset_token(uid, token)
		except ValueError as e:
			return error_response(str(e), status_code=status.HTTP_400_BAD_REQUEST)

		# Update password
		user.set_password(password)
		user.save()

		# Invalidate all refresh tokens for this user
		invalidate_user_tokens(user)

		# Clear auth cookies
		response = success_response('Password reset successful. Please log in with your new password.')
		return clear_auth_cookies(response)


class ValidateResetTokenView(APIView):
	"""
	Optional view to pre-validate a reset token before showing the reset password form.
	Returns 200 if valid, 400 if invalid/expired.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		uid = request.data.get('uid')
		token = request.data.get('token')

		if not uid or not token:
			return error_response('Missing uid or token.', status_code=status.HTTP_400_BAD_REQUEST)

		try:
			validate_password_reset_token(uid, token)
			return success_response('Token is valid.')
		except ValueError as e:
			return error_response(str(e), status_code=status.HTTP_400_BAD_REQUEST)
