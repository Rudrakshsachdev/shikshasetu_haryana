from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenRefreshView

from .responses import success_response
from .services import build_token_pair
from .serializers import (
	CollegeSerializer,
	LoginSerializer,
	UserProfileSerializer,
	UserRegistrationSerializer,
)
from .models import College


class CollegeListView(APIView):
	"""
	This class defines an API view for retrieving a list of active colleges. It allows any user to access the endpoint without authentication. The view queries the College model for active colleges, serializes the data using the CollegeSerializer, and returns a success response with the serialized data. This endpoint is useful for providing clients with a list of colleges that they can choose from when registering or updating their profile.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		colleges = College.objects.filter(is_active=True)
		serializer = CollegeSerializer(colleges, many=True)
		return success_response('Colleges retrieved successfully.', serializer.data)


class RegisterView(APIView):
	"""
	This class defines an API view for user registration. It allows any user to access the endpoint without authentication. The view handles the creation of new user accounts, validates the input data using the UserRegistrationSerializer, and returns a success response with the created user's profile and authentication tokens.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		serializer = UserRegistrationSerializer(data=request.data, context={'request': request})
		serializer.is_valid(raise_exception=True)
		user = serializer.save()
		tokens = build_token_pair(user)

		return success_response(
			'Account created successfully.',
			{
				'user': UserProfileSerializer(user).data,
				'tokens': tokens,
			},
			status_code=status.HTTP_201_CREATED,
		)


class LoginView(APIView):

	"""
	This class defines an API view for user login. It allows any user to access the endpoint without authentication. The view validates the user's credentials using the LoginSerializer, authenticates the user, and returns a success response with the user's profile and authentication tokens if the login is successful. This endpoint is essential for allowing users to access protected resources by providing valid credentials and receiving the necessary tokens for authentication in subsequent requests.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		serializer = LoginSerializer(data=request.data, context={'request': request})
		serializer.is_valid(raise_exception=True)
		user = serializer.validated_data['user']
		tokens = build_token_pair(user)

		return success_response(
			'Login successful.',
			{
				'user': UserProfileSerializer(user).data,
				'tokens': tokens,
			},
		)


class RefreshTokenAPIView(TokenRefreshView):

	"""
	This class defines an API view for refreshing JWT tokens. It allows any user to access the endpoint without authentication. The view extends the TokenRefreshView from the rest_framework_simplejwt library, which handles the logic for refreshing access tokens using a valid refresh token. The post method is overridden to return a success response with the new tokens when the refresh is successful. This endpoint is crucial for maintaining user sessions without requiring them to log in again, as it allows clients to obtain new access tokens using their refresh tokens.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request, *args, **kwargs):
		response = super().post(request, *args, **kwargs)
		return success_response('Token refreshed successfully.', response.data)


class ProfileView(APIView):
	"""
	This class defines an API view for retrieving the authenticated user's profile information. It requires the user to be authenticated to access the endpoint. The view retrieves the user's profile data using the UserProfileSerializer and returns a success response with the serialized data. This endpoint allows users to view their own profile information, which can include details such as their email, name, phone number, role, associated college, and date joined. It is an essential part of the user experience, enabling users to access and review their account information securely
	"""

	permission_classes = [IsAuthenticated]

	def get(self, request):
		return success_response('Profile retrieved successfully.', UserProfileSerializer(request.user).data)
