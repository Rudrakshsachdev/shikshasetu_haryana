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
		from django.db import IntegrityError
		try:
			serializer.save(college_user=request.user)
		except IntegrityError as e:
			logger.error("Integrity error creating college profile: %s", e)
			return error_response(
				'Profile already exists or application ID conflict.',
				status_code=status.HTTP_400_BAD_REQUEST
			)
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
		res_data = serializer.data

		# Check if resubmitted and compare
		if profile.status == 'resubmitted' or request.query_params.get('compare') == 'true':
			college = getattr(profile.college_user, 'college', None)
			if college:
				from ..models import SubmissionHistory
				from .form_configs import compute_form_diff
				histories = SubmissionHistory.objects.filter(college=college, form_type='profile').order_by('submitted_at')
				if len(histories) > 1:
					prev_history = list(histories)[len(histories) - 2]
					res_data['changes'] = compute_form_diff('profile', prev_history.data, res_data)
				else:
					res_data['changes'] = {}

		# Inject edit permission
		if request.user.role == User.Role.PRINCIPAL:
			college = getattr(request.user, 'college', None)
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				res_data['can_edit_profile'] = config.can_edit_profile
			else:
				res_data['can_edit_profile'] = False

		return success_response('Profile retrieved successfully.', res_data)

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

		# Cannot update a submitted profile unless temporary edit access is granted
		if profile.status in [CollegeProfile.Status.SUBMITTED, 'resubmitted']:
			college = getattr(profile.college_user, 'college', None)
			has_permission = False
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				has_permission = config.can_edit_profile
			if not has_permission:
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

		was_submitted = profile.status in [CollegeProfile.Status.SUBMITTED, 'resubmitted']
		if was_submitted:
			college = getattr(request.user, 'college', None)
			has_permission = False
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				has_permission = config.can_edit_profile
			if not has_permission:
				return error_response(
					'Profile has already been submitted and edit access is not active.',
					status_code=status.HTTP_400_BAD_REQUEST,
				)

		now = timezone.now()
		profile.status = 'resubmitted' if was_submitted else CollegeProfile.Status.SUBMITTED
		profile.submitted_at = now
		profile.save(update_fields=['status', 'submitted_at'])

		# Create submission history snapshot
		from ..models import SubmissionHistory, Application
		
		college = getattr(request.user, 'college', None)
		if college:
			serialized_data = CollegeProfileSerializer(profile).data
			SubmissionHistory.objects.create(
				college=college,
				form_type='profile',
				submitted_by=request.user,
				data=serialized_data
			)

			# Revoke edit permission
			from ..models import FormConfiguration
			config, _ = FormConfiguration.objects.get_or_create(college=college)
			config.can_edit_profile = False
			config.save()

			# Update Application status if resubmitted
			if was_submitted:
				app = Application.objects.filter(college_user=request.user).first()
				if app:
					app.status = 'resubmitted'
					app.submitted_at = now
					history = app.status_history or []
					history.append({
						'status': 'resubmitted',
						'changed_at': now.isoformat(),
						'changed_by': request.user.id,
						'remarks': 'Profile form resubmitted by principal. Temporary edit access revoked.',
					})
					app.status_history = history
					app.save(update_fields=['status', 'submitted_at', 'status_history'])

		serializer = CollegeProfileSerializer(profile)
		return success_response('Profile submitted successfully.', serializer.data)
