from django.db import models as db_models
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import (
	CollegeSerializer,
	PublicCollegeListSerializer,
	PublicCollegeDetailSerializer,
	ActionPlanBenchmarkSerializer,
)
from ..models import College, ActionPlanBenchmark


class CollegeListView(APIView):
	"""
	This class defines an API view for retrieving a list of active colleges. It allows any user to access the endpoint without authentication. The view queries the College model for active colleges, serializes the data using the CollegeSerializer, and returns a success response with the serialized data. This endpoint is useful for providing clients with a list of colleges that they can choose from when registering or updating their profile.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		colleges = College.objects.filter(is_active=True)
		serializer = CollegeSerializer(colleges, many=True)
		return success_response('Colleges retrieved successfully.', serializer.data)


class PublicCollegeListView(APIView):
	"""
	GET /api/public/colleges/
	Public endpoint for the college explorer page.
	Supports filtering by district, college_type, naac_grade,
	model_sanskriti flag, and free-text search.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		qs = College.objects.filter(is_active=True)

		# Filter by district
		district = request.query_params.get('district')
		if district:
			districts = [d.strip() for d in district.split(',') if d.strip()]
			qs = qs.filter(district__in=districts)

		# Filter by college type
		college_type = request.query_params.get('type')
		if college_type:
			qs = qs.filter(college_type=college_type)

		# Filter by NAAC grade
		naac = request.query_params.get('naac')
		if naac:
			grades = [g.strip() for g in naac.split(',') if g.strip()]
			qs = qs.filter(naac_grade__in=grades)

		# Filter Model Sanskiti only
		model_sanskriti = request.query_params.get('model_sanskriti')
		if model_sanskriti and model_sanskriti.lower() == 'true':
			qs = qs.filter(is_model_sanskriti=True)

		# Free-text search
		search = request.query_params.get('search')
		if search:
			qs = qs.filter(
						db_models.Q(name__icontains=search)
						| db_models.Q(district__icontains=search)
						| db_models.Q(affiliated_university__icontains=search)
			)

		# Sorting
		sort = request.query_params.get('sort', 'name')
		sort_map = {
			'name': 'name',
			'district': 'district',
			'naac': '-naac_grade',
		}
		qs = qs.order_by(sort_map.get(sort, 'name'))

		serializer = PublicCollegeListSerializer(qs, many=True)
		return success_response(
			f'{qs.count()} college(s) found.',
			{
				'count': qs.count(),
				'colleges': serializer.data,
			},
		)


class PublicCollegeDetailView(APIView):
	"""
	GET /api/public/colleges/<pk>/
	Public endpoint for viewing a single college's full details.
	"""
	permission_classes = [AllowAny]

	def get(self, request, pk):
		try:
			college = College.objects.get(pk=pk, is_active=True)
		except College.DoesNotExist:
			return error_response('College not found.', status_code=status.HTTP_404_NOT_FOUND)

		serializer = PublicCollegeDetailSerializer(college)
		return success_response('College details retrieved.', serializer.data)


class PublicDistrictStatsView(APIView):
	"""
	GET /api/public/districts/
	Returns college count per district for the Haryana map component.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		from django.db.models import Count
		stats = (
			College.objects
			.filter(is_active=True)
			.exclude(district='')
			.values('district')
			.annotate(count=Count('id'))
			.order_by('district')
		)
		district_data = {item['district']: item['count'] for item in stats}
		total = College.objects.filter(is_active=True).count()

		return success_response(
			'District statistics retrieved.',
			{
				'total_colleges': total,
				'districts': district_data,
			},
		)


class ActionPlanBenchmarkListView(APIView):
	"""
	GET /api/action-plan-benchmarks/
	Returns all active evaluation and scoring benchmarks, ordered by criteria_id.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		benchmarks = ActionPlanBenchmark.objects.filter(is_active=True).order_by('criteria_id')
		serializer = ActionPlanBenchmarkSerializer(benchmarks, many=True)
		return success_response('Action plan benchmarks retrieved successfully.', serializer.data)
