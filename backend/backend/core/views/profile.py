import logging
from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import CollegeProfileSerializer
from ..models import User, CollegeProfile
from .permissions import IsPrincipalRole, _institution_queryset, _get_object_polymorphic, _same_institution, _is_mentor_for_college

logger = logging.getLogger(__name__)


class CollegeProfileCreateView(APIView):
	"""
	POST /api/college/profile/
	Create a new draft profile for the authenticated principal.
	If one already exists, return it instead.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		# Idempotent: return existing if already created
		existing = _institution_queryset(CollegeProfile, request.user).first()
		if existing:
			if request.data and any(k for k in request.data if k not in ['college_user', 'status']):
				serializer = CollegeProfileSerializer(existing, data=request.data, partial=True)
				if not serializer.is_valid():
					return error_response('Validation failed', status_code=status.HTTP_400_BAD_REQUEST, errors=serializer.errors)
				serializer.save()
				return success_response('Profile saved successfully.', serializer.data)
			serializer = CollegeProfileSerializer(existing)
			return success_response('Profile already exists.', serializer.data)

		serializer = CollegeProfileSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		serializer.save(college_user=request.user)
		return success_response(
			'Profile created successfully.',
			serializer.data,
			status_code=status.HTTP_201_CREATED,
		)


class CollegeProfileDetailView(APIView):
	"""
	GET  /api/college/profile/<pk>/   → Retrieve profile
	PUT  /api/college/profile/<pk>/   → Update draft profile
	"""
	permission_classes = [IsAuthenticated]

	def get_object(self, pk):
		return _get_object_polymorphic(CollegeProfile, pk)

	def get(self, request, pk):
		profile = self.get_object(pk)
		if not profile:
			return error_response('Profile not found.', status_code=status.HTTP_404_NOT_FOUND)
		
		# Access control checks
		if request.user.role == User.Role.PRINCIPAL:
			if not _same_institution(profile.college_user, request.user):
				raise PermissionDenied('You can only view profiles for your own institution.')
		elif request.user.role == User.Role.MENTOR:
			college = getattr(profile.college_user, 'college', None)
			if not college or not _is_mentor_for_college(request.user, college):
				raise PermissionDenied('You are not assigned to review this college.')
		elif request.user.role != User.Role.ADMIN:
			raise PermissionDenied('Access denied.')

		serializer = CollegeProfileSerializer(profile)
		return success_response('Profile retrieved successfully.', serializer.data)

	def put(self, request, pk):
		# Only principals can update
		if request.user.role != User.Role.PRINCIPAL:
			raise PermissionDenied('Only College Principals can update profiles.')

		profile = self.get_object(pk)
		if not profile:
			return error_response('Profile not found.', status_code=status.HTTP_404_NOT_FOUND)

		# Only the owner can update
		if not _same_institution(profile.college_user, request.user):
			raise PermissionDenied('You can only update profiles for your own institution.')

		# Cannot update a submitted profile
		if profile.status == CollegeProfile.Status.SUBMITTED:
			return error_response(
				'Cannot update a submitted profile.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		serializer = CollegeProfileSerializer(profile, data=request.data, partial=True)
		if not serializer.is_valid():
			logger.warning('CollegeProfile validation errors: %s', serializer.errors)
			return error_response('Validation failed', status_code=status.HTTP_400_BAD_REQUEST, errors=serializer.errors)
		serializer.save()
		return success_response('Profile saved successfully.', serializer.data)


class CollegeProfileSubmitView(APIView):
	"""
	POST /api/college/profile/<pk>/submit/
	Mark the profile as submitted. Only the owning principal can submit.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request, pk):
		profile = _get_object_polymorphic(CollegeProfile, pk)
		if not profile:
			return error_response('Profile not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(profile.college_user, request.user):
			raise PermissionDenied('You can only submit profiles for your own institution.')

		if profile.status == CollegeProfile.Status.SUBMITTED:
			return error_response(
				'Profile has already been submitted.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		profile.status = CollegeProfile.Status.SUBMITTED
		profile.submitted_at = timezone.now()
		profile.save(update_fields=['status', 'submitted_at'])

		serializer = CollegeProfileSerializer(profile)
		return success_response('Profile submitted successfully.', serializer.data)
