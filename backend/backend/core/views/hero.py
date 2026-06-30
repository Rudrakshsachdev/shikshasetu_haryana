from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from ..models import HeroSectionConfig
from ..serializers import HeroSectionConfigSerializer
from ..responses import success_response, error_response
from .permissions import IsAdminRole


class HeroSectionConfigView(APIView):
	"""
	API View to manage the Hero Section configuration.
	- GET: Retrieve the active config (or create/return a default one if none exists).
	- PUT: Update the active config (Admin only).
	"""

	def get_permissions(self):
		if self.request.method == 'GET':
			return [AllowAny()]
		return [IsAuthenticated(), IsAdminRole()]

	def get(self, request):
		config = HeroSectionConfig.objects.first()
		if not config:
			# Create a default configuration instance
			config = HeroSectionConfig.objects.create()
		
		serializer = HeroSectionConfigSerializer(config)
		return success_response('Hero section configuration retrieved successfully.', serializer.data)

	def put(self, request):
		config = HeroSectionConfig.objects.first()
		if not config:
			config = HeroSectionConfig.objects.create()
		
		serializer = HeroSectionConfigSerializer(config, data=request.data, partial=True)
		if serializer.is_valid():
			serializer.save()
			return success_response('Hero section configuration updated successfully.', serializer.data)
		return error_response('Failed to update Hero section configuration.', errors=serializer.errors, status_code=status.HTTP_400_BAD_REQUEST)
