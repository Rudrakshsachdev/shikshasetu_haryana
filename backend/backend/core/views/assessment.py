from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import SelfAssessmentSerializer
from ..models import User, SelfAssessment
from .permissions import IsPrincipalRole, _institution_queryset, _get_object_polymorphic, _same_institution, _is_mentor_for_college


class SelfAssessmentCreateView(APIView):
	"""
	POST /api/college/self-assessment/
	Create a new draft self-assessment for the authenticated principal.
	If one already exists, return it instead (idempotent).
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		existing = _institution_queryset(SelfAssessment, request.user).first()
		if existing:
			if request.data and any(k for k in request.data if k not in ['college_user', 'status']):
				serializer = SelfAssessmentSerializer(existing, data=request.data, partial=True)
				serializer.is_valid(raise_exception=True)
				serializer.save()
				return success_response('Self-assessment saved successfully.', serializer.data)
			serializer = SelfAssessmentSerializer(existing)
			return success_response('Self-assessment already exists.', serializer.data)

		serializer = SelfAssessmentSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		serializer.save(college_user=request.user)
		return success_response(
			'Self-assessment created successfully.',
			serializer.data,
			status_code=status.HTTP_201_CREATED,
		)


class SelfAssessmentDetailView(APIView):
	"""
	GET  /api/college/self-assessment/<pk>/  → Retrieve
	PUT  /api/college/self-assessment/<pk>/  → Update draft
	"""
	permission_classes = [IsAuthenticated]

	def get_object(self, pk):
		return _get_object_polymorphic(SelfAssessment, pk)

	def get(self, request, pk):
		assessment = self.get_object(pk)
		if not assessment:
			return error_response('Self-assessment not found.', status_code=status.HTTP_404_NOT_FOUND)
		
		# Access control checks
		if request.user.role == User.Role.PRINCIPAL:
			if not _same_institution(assessment.college_user, request.user):
				raise PermissionDenied('You can only view self-assessments for your own institution.')
		elif request.user.role == User.Role.MENTOR:
			college = getattr(assessment.college_user, 'college', None)
			if not college or not _is_mentor_for_college(request.user, college):
				raise PermissionDenied('You are not assigned to review this college.')
		elif request.user.role != User.Role.ADMIN:
			raise PermissionDenied('Access denied.')

		serializer = SelfAssessmentSerializer(assessment)
		res_data = serializer.data

		# Check if resubmitted and compare
		if assessment.status == 'resubmitted' or request.query_params.get('compare') == 'true':
			college = getattr(assessment.college_user, 'college', None)
			if college:
				from ..models import SubmissionHistory
				from .form_configs import compute_form_diff
				histories = SubmissionHistory.objects.filter(college=college, form_type='assessment').order_by('submitted_at')
				if len(histories) > 1:
					prev_history = list(histories)[len(histories) - 2]
					res_data['changes'] = compute_form_diff('assessment', prev_history.data, res_data)
				else:
					res_data['changes'] = {}

		# Inject edit permission
		if request.user.role == User.Role.PRINCIPAL:
			college = getattr(request.user, 'college', None)
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				res_data['can_edit_assessment'] = config.can_edit_assessment
			else:
				res_data['can_edit_assessment'] = False

		return success_response('Self-assessment retrieved successfully.', res_data)

	def put(self, request, pk):
		if request.user.role != User.Role.PRINCIPAL:
			raise PermissionDenied('Only College Principals can update self-assessments.')

		assessment = self.get_object(pk)
		if not assessment:
			return error_response('Self-assessment not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(assessment.college_user, request.user):
			raise PermissionDenied('You can only update self-assessments for your own institution.')

		# Cannot update a submitted self-assessment unless temporary edit access is granted
		if assessment.status in [SelfAssessment.Status.SUBMITTED, 'resubmitted']:
			college = getattr(assessment.college_user, 'college', None)
			has_permission = False
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				has_permission = config.can_edit_assessment
			if not has_permission:
				return error_response(
					'Cannot update a submitted self-assessment.',
					status_code=status.HTTP_400_BAD_REQUEST,
				)

		serializer = SelfAssessmentSerializer(assessment, data=request.data, partial=True)
		serializer.is_valid(raise_exception=True)
		serializer.save()
		return success_response('Self-assessment saved successfully.', serializer.data)


class SelfAssessmentSubmitView(APIView):
	"""
	POST /api/college/self-assessment/<pk>/submit/
	Mark the self-assessment as submitted. Only the owning principal can submit.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request, pk):
		assessment = _get_object_polymorphic(SelfAssessment, pk)
		if not assessment:
			return error_response('Self-assessment not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(assessment.college_user, request.user):
			raise PermissionDenied('You can only submit self-assessments for your own institution.')

		was_submitted = assessment.status in [SelfAssessment.Status.SUBMITTED, 'resubmitted']
		if was_submitted:
			college = getattr(request.user, 'college', None)
			has_permission = False
			if college:
				from ..models import FormConfiguration
				config, _ = FormConfiguration.objects.get_or_create(college=college)
				has_permission = config.can_edit_assessment
			if not has_permission:
				return error_response(
					'Self-assessment has already been submitted and edit access is not active.',
					status_code=status.HTTP_400_BAD_REQUEST,
				)

		now = timezone.now()
		assessment.status = 'resubmitted' if was_submitted else SelfAssessment.Status.SUBMITTED
		assessment.submitted_at = now
		assessment.save(update_fields=['status', 'submitted_at'])

		# Create submission history snapshot
		from ..models import SubmissionHistory, Application
		
		college = getattr(request.user, 'college', None)
		if college:
			serialized_data = SelfAssessmentSerializer(assessment).data
			SubmissionHistory.objects.create(
				college=college,
				form_type='assessment',
				submitted_by=request.user,
				data=serialized_data
			)

			# Revoke edit permission
			from ..models import FormConfiguration
			config, _ = FormConfiguration.objects.get_or_create(college=college)
			config.can_edit_assessment = False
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
						'remarks': 'Self-Assessment form resubmitted by principal. Temporary edit access revoked.',
					})
					app.status_history = history
					app.save(update_fields=['status', 'submitted_at', 'status_history'])

		serializer = SelfAssessmentSerializer(assessment)
		return success_response('Self-assessment submitted successfully.', serializer.data)
