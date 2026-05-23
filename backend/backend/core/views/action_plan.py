from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import AnnualActionPlanSerializer
from ..models import User, AnnualActionPlan
from .permissions import IsPrincipalRole, _institution_queryset, _get_object_polymorphic, _same_institution


class AnnualActionPlanCreateView(APIView):
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		existing = _institution_queryset(AnnualActionPlan, request.user).first()
		if existing:
			serializer = AnnualActionPlanSerializer(existing)
			return success_response('Action plan already exists.', serializer.data)

		serializer = AnnualActionPlanSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		serializer.save(college_user=request.user)
		return success_response(
			'Action plan created successfully.',
			serializer.data,
			status_code=status.HTTP_201_CREATED,
		)


class AnnualActionPlanDetailView(APIView):
	permission_classes = [IsAuthenticated]

	def get_object(self, pk):
		return _get_object_polymorphic(AnnualActionPlan, pk)

	def get(self, request, pk):
		plan = self.get_object(pk)
		if not plan:
			return error_response('Action plan not found.', status_code=status.HTTP_404_NOT_FOUND)
		if request.user.role == User.Role.PRINCIPAL and not _same_institution(plan.college_user, request.user):
			raise PermissionDenied('You can only view action plans for your own institution.')
		serializer = AnnualActionPlanSerializer(plan)
		return success_response('Action plan retrieved successfully.', serializer.data)

	def put(self, request, pk):
		if request.user.role != User.Role.PRINCIPAL:
			raise PermissionDenied('Only College Principals can update action plans.')

		plan = self.get_object(pk)
		if not plan:
			return error_response('Action plan not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(plan.college_user, request.user):
			raise PermissionDenied('You can only update action plans for your own institution.')

		if plan.status == AnnualActionPlan.Status.SUBMITTED:
			return error_response(
				'Cannot update a submitted action plan.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		serializer = AnnualActionPlanSerializer(plan, data=request.data, partial=True)
		serializer.is_valid(raise_exception=True)
		serializer.save()
		return success_response('Action plan saved successfully.', serializer.data)


class AnnualActionPlanSubmitView(APIView):
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request, pk):
		plan = _get_object_polymorphic(AnnualActionPlan, pk)
		if not plan:
			return error_response('Action plan not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(plan.college_user, request.user):
			raise PermissionDenied('You can only submit action plans for your own institution.')

		if plan.status == AnnualActionPlan.Status.SUBMITTED:
			return error_response(
				'Action plan has already been submitted.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		plan.status = AnnualActionPlan.Status.SUBMITTED
		plan.submitted_at = timezone.now()
		plan.save(update_fields=['status', 'submitted_at'])

		serializer = AnnualActionPlanSerializer(plan)
		return success_response('Action plan submitted successfully.', serializer.data)
