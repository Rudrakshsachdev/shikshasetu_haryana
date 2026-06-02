from django.utils import timezone
from django.db.models import Q
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from ..models import Event, Download
from ..serializers import EventSerializer, DownloadSerializer
from ..responses import success_response, error_response
from .permissions import IsAdminRole


class EventPublicListView(APIView):
	"""
	Public view to list upcoming/featured published events.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		now = timezone.now()
		# Filter to only published events
		events = Event.objects.filter(is_published=True).order_by('-is_pinned', 'start_date', '-created_at')
		
		# Optional search query filter
		search_query = request.query_params.get('search', '')
		if search_query:
			events = events.filter(
				Q(title__icontains=search_query) |
				Q(description__icontains=search_query) |
				Q(location__icontains=search_query) |
				Q(organizer__icontains=search_query)
			)
			
		# Optional active/upcoming filter
		upcoming_only = request.query_params.get('upcoming', 'false').lower() == 'true'
		if upcoming_only:
			events = events.filter(end_date__gte=now)
			
		serializer = EventSerializer(events, many=True)
		return success_response('Public events retrieved successfully.', serializer.data)


class EventPublicDetailView(APIView):
	"""
	Public detail view for a specific event.
	"""
	permission_classes = [AllowAny]

	def get(self, request, pk):
		try:
			event = Event.objects.get(pk=pk, is_published=True)
		except Event.DoesNotExist:
			return error_response('Event not found or not published.', status_code=status.HTTP_404_NOT_FOUND)
		
		serializer = EventSerializer(event)
		return success_response('Event detail retrieved successfully.', serializer.data)


class EventAdminListCreateView(APIView):
	"""
	Admin view to list all events or create a new event.
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		events = Event.objects.all().order_by('-is_pinned', 'start_date', '-created_at')
		serializer = EventSerializer(events, many=True)
		return success_response('All events retrieved successfully.', serializer.data)

	def post(self, request):
		serializer = EventSerializer(data=request.data)
		if serializer.is_valid():
			serializer.save()
			return success_response('Event created successfully.', serializer.data, status_code=status.HTTP_201_CREATED)
		return error_response('Failed to create event.', errors=serializer.errors, status_code=status.HTTP_400_BAD_REQUEST)


class EventAdminDetailView(APIView):
	"""
	Admin view to retrieve, update, or delete a specific event.
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get_object(self, pk):
		try:
			return Event.objects.get(pk=pk)
		except Event.DoesNotExist:
			return None

	def get(self, request, pk):
		event = self.get_object(pk)
		if not event:
			return error_response('Event not found.', status_code=status.HTTP_404_NOT_FOUND)
		serializer = EventSerializer(event)
		return success_response('Event retrieved successfully.', serializer.data)

	def put(self, request, pk):
		event = self.get_object(pk)
		if not event:
			return error_response('Event not found.', status_code=status.HTTP_404_NOT_FOUND)
		serializer = EventSerializer(event, data=request.data)
		if serializer.is_valid():
			serializer.save()
			return success_response('Event updated successfully.', serializer.data)
		return error_response('Failed to update event.', errors=serializer.errors, status_code=status.HTTP_400_BAD_REQUEST)

	def delete(self, request, pk):
		event = self.get_object(pk)
		if not event:
			return error_response('Event not found.', status_code=status.HTTP_404_NOT_FOUND)
		event.delete()
		return success_response('Event deleted successfully.', data=None)


class DownloadPublicListView(APIView):
	"""
	Public view to list published downloads/documents.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		downloads = Download.objects.filter(is_published=True).order_by('-is_featured', '-created_at')
		
		# Category filter
		category = request.query_params.get('category', '')
		if category and category != 'all':
			downloads = downloads.filter(category=category)
			
		# Search filter
		search_query = request.query_params.get('search', '')
		if search_query:
			downloads = downloads.filter(
				Q(title__icontains=search_query) |
				Q(description__icontains=search_query) |
				Q(file_name__icontains=search_query)
			)
			
		serializer = DownloadSerializer(downloads, many=True)
		return success_response('Public downloads retrieved successfully.', serializer.data)


class DownloadTrackAPIView(APIView):
	"""
	Public API to increment download counters.
	"""
	permission_classes = [AllowAny]

	def post(self, request, pk):
		try:
			download = Download.objects.get(pk=pk, is_published=True)
		except Download.DoesNotExist:
			return error_response('Document not found.', status_code=status.HTTP_404_NOT_FOUND)
		
		download.download_count += 1
		download.save(update_fields=['download_count'])
		
		serializer = DownloadSerializer(download)
		return success_response('Download count tracked successfully.', serializer.data)


class DownloadAdminListCreateView(APIView):
	"""
	Admin view to list or create document records.
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		downloads = Download.objects.all().order_by('-is_featured', '-created_at')
		serializer = DownloadSerializer(downloads, many=True)
		return success_response('All downloads retrieved successfully.', serializer.data)

	def post(self, request):
		serializer = DownloadSerializer(data=request.data)
		if serializer.is_valid():
			serializer.save()
			return success_response('Document registered successfully.', serializer.data, status_code=status.HTTP_201_CREATED)
		return error_response('Failed to register document.', errors=serializer.errors, status_code=status.HTTP_400_BAD_REQUEST)


class DownloadAdminDetailView(APIView):
	"""
	Admin view to read, update or delete a specific document download config.
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get_object(self, pk):
		try:
			return Download.objects.get(pk=pk)
		except Download.DoesNotExist:
			return None

	def get(self, request, pk):
		download = self.get_object(pk)
		if not download:
			return error_response('Document not found.', status_code=status.HTTP_404_NOT_FOUND)
		serializer = DownloadSerializer(download)
		return success_response('Document retrieved successfully.', serializer.data)

	def put(self, request, pk):
		download = self.get_object(pk)
		if not download:
			return error_response('Document not found.', status_code=status.HTTP_404_NOT_FOUND)
		serializer = DownloadSerializer(download, data=request.data)
		if serializer.is_valid():
			serializer.save()
			return success_response('Document updated successfully.', serializer.data)
		return error_response('Failed to update document.', errors=serializer.errors, status_code=status.HTTP_400_BAD_REQUEST)

	def delete(self, request, pk):
		download = self.get_object(pk)
		if not download:
			return error_response('Document not found.', status_code=status.HTTP_404_NOT_FOUND)
		download.delete()
		return success_response('Document configuration deleted successfully.', data=None)
