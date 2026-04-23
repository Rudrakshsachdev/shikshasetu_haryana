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
	permission_classes = [AllowAny]

	def get(self, request):
		colleges = College.objects.filter(is_active=True)
		serializer = CollegeSerializer(colleges, many=True)
		return success_response('Colleges retrieved successfully.', serializer.data)


class RegisterView(APIView):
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
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request, *args, **kwargs):
		response = super().post(request, *args, **kwargs)
		return success_response('Token refreshed successfully.', response.data)


class ProfileView(APIView):
	permission_classes = [IsAuthenticated]

	def get(self, request):
		return success_response('Profile retrieved successfully.', UserProfileSerializer(request.user).data)
