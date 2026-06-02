from django.utils import timezone
from django.db.models import Q
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from ..models import NewsNotice
from ..serializers import NewsNoticeSerializer
from ..responses import success_response, error_response
from .permissions import IsAdminRole


class NewsNoticePublicListView(APIView):
	"""
	Public-facing API to fetch active, published news and notices.
	Excludes expired or draft items.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		now = timezone.now()
		notices = NewsNotice.objects.filter(
			is_published=True
		).filter(
			Q(expiry_date__isnull=True) | Q(expiry_date__gt=now)
		).order_by('-is_pinned', '-publish_date', '-created_at')
		
		serializer = NewsNoticeSerializer(notices, many=True)
		return success_response('Public news/notices retrieved successfully.', serializer.data)


class NewsNoticeAdminListCreateView(APIView):
	"""
	Admin-only view to fetch all news/notices or post a new one.
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		notices = NewsNotice.objects.all().order_by('-is_pinned', '-publish_date', '-created_at')
		serializer = NewsNoticeSerializer(notices, many=True)
		return success_response('All news/notices retrieved successfully.', serializer.data)

	def post(self, request):
		serializer = NewsNoticeSerializer(data=request.data)
		if serializer.is_valid():
			serializer.save()
			return success_response('Announcement created successfully.', serializer.data, status_code=status.HTTP_201_CREATED)
		return error_response('Failed to create announcement.', errors=serializer.errors, status_code=status.HTTP_400_BAD_REQUEST)


class NewsNoticeAdminDetailView(APIView):
	"""
	Admin-only view to retrieve, edit or delete a specific announcement.
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get_object(self, pk):
		try:
			return NewsNotice.objects.get(pk=pk)
		except NewsNotice.DoesNotExist:
			return None

	def get(self, request, pk):
		notice = self.get_object(pk)
		if not notice:
			return error_response('Announcement not found.', status_code=status.HTTP_404_NOT_FOUND)
		serializer = NewsNoticeSerializer(notice)
		return success_response('Announcement retrieved successfully.', serializer.data)

	def put(self, request, pk):
		notice = self.get_object(pk)
		if not notice:
			return error_response('Announcement not found.', status_code=status.HTTP_444_NOT_FOUND)
		serializer = NewsNoticeSerializer(notice, data=request.data)
		if serializer.is_valid():
			serializer.save()
			return success_response('Announcement updated successfully.', serializer.data)
		return error_response('Failed to update announcement.', errors=serializer.errors, status_code=status.HTTP_400_BAD_REQUEST)

	def delete(self, request, pk):
		notice = self.get_object(pk)
		if not notice:
			return error_response('Announcement not found.', status_code=status.HTTP_404_NOT_FOUND)
		notice.delete()
		return success_response('Announcement deleted successfully.', data=None)
