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
		return success_response('Self-assessment retrieved successfully.', serializer.data)

	def put(self, request, pk):
		if request.user.role != User.Role.PRINCIPAL:
			raise PermissionDenied('Only College Principals can update self-assessments.')

		assessment = self.get_object(pk)
		if not assessment:
			return error_response('Self-assessment not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(assessment.college_user, request.user):
			raise PermissionDenied('You can only update self-assessments for your own institution.')

		if assessment.status == SelfAssessment.Status.SUBMITTED:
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

		if assessment.status == SelfAssessment.Status.SUBMITTED:
			return error_response(
				'Self-assessment has already been submitted.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		assessment.status = SelfAssessment.Status.SUBMITTED
		assessment.submitted_at = timezone.now()
		assessment.save(update_fields=['status', 'submitted_at'])

		serializer = SelfAssessmentSerializer(assessment)
		return success_response('Self-assessment submitted successfully.', serializer.data)
