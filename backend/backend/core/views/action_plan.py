from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import AnnualActionPlanSerializer
from ..models import User, AnnualActionPlan, College, CollegeProfile, ActionPlanBenchmark
from .permissions import (
	IsPrincipalRole,
	_institution_queryset,
	_get_object_polymorphic,
	_same_institution,
	evaluate_criterion,
	_is_mentor_for_college,
)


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
		
		# Access control checks
		if request.user.role == User.Role.PRINCIPAL:
			if not _same_institution(plan.college_user, request.user):
				raise PermissionDenied('You can only view action plans for your own institution.')
		elif request.user.role == User.Role.MENTOR:
			college = getattr(plan.college_user, 'college', None)
			if not college or not _is_mentor_for_college(request.user, college):
				raise PermissionDenied('You are not assigned to review this college.')
		elif request.user.role != User.Role.ADMIN:
			raise PermissionDenied('Access denied.')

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


class AnnualActionPlanMatrixAPIView(APIView):
	permission_classes = [IsAuthenticated]

	def get(self, request):
		# Fetch all active colleges and batch load related records to resolve N+1 performance bottlenecks
		active_colleges = list(College.objects.filter(is_active=True).order_by('name'))
		
		# Batch fetch principals, applications, profiles, assessments, and action plans in bulk
		principals = list(User.objects.filter(role='principal', college__in=active_colleges))
		principal_map = {p.college_id: p for p in principals}
		
		profiles = list(CollegeProfile.objects.filter(college_user__in=principals))
		profile_map = {prof.college_user_id: prof for prof in profiles}
		
		plans = list(AnnualActionPlan.objects.filter(college_user__in=principals))
		plan_map = {plan.college_user_id: plan for plan in plans}

		# Fetch action plan benchmarks
		benchmarks_map = {b.criteria_id: b for b in ActionPlanBenchmark.objects.filter(is_active=True)}

		# Institutions list
		institutions_list = []
		for college in active_colleges:
			principal_user = principal_map.get(college.id)
			principal_name = ''
			if principal_user:
				principal_name = f"{principal_user.first_name or ''} {principal_user.last_name or ''}".strip()
				if not principal_name:
					principal_name = principal_user.email

			# Fetch Annual Action Plan for scoring/grading
			plan = plan_map.get(principal_user.id) if principal_user else None
			score = None
			grade = None
			has_action_plan = False
			if plan and plan.criteria_data:
				has_action_plan = True
				on_track_count = 0
				for i in range(1, 27):
					c_key = f'c{i}'
					c_data = plan.criteria_data.get(c_key, {})
					baseline_val = c_data.get('baseline')
					bm = benchmarks_map.get(i)
					if bm and baseline_val is not None and baseline_val != "":
						status_baseline = evaluate_criterion(baseline_val, bm.benchmark_value, bm.benchmark_type)
						if status_baseline == "green":
							on_track_count += 1
				score = int((on_track_count / 26) * 100)
				
				# Grade Logic
				if score >= 90:
					grade = 'A++'
				elif score >= 80:
					grade = 'A+'
				elif score >= 70:
					grade = 'A'
				elif score >= 60:
					grade = 'B+'
				elif score >= 50:
					grade = 'B'
				else:
					grade = 'C'

			# Fetch CollegeProfile to extract real student count
			profile = profile_map.get(principal_user.id) if principal_user else None
			students = 0
			if profile and profile.student_enrollment:
				try:
					students = sum(int(v) for v in profile.student_enrollment.values() if str(v).isdigit())
				except:
					pass

			institutions_list.append({
				'code': college.code,
				'name': college.name,
				'district': college.district or 'Not Specified',
				'type': college.get_college_type_display() if college.college_type else 'Not Specified',
				'typeValue': college.college_type or '',
				'naacGrade': college.naac_grade or '—',
				'establishedYear': college.established_year,
				'email': college.email or '',
				'affiliatedUniversity': college.affiliated_university or '',
				'principalName': principal_name,
				'isVerified': college.is_verified,
				'isModelSanskriti': college.is_model_sanskriti,
				'score': score,
				'grade': grade,
				'students': students,
				'hasActionPlan': has_action_plan,
			})

		# Calculate individual college action plan data
		college_plans = []
		for plan in plans:
			college = plan.college_user.college
			if college:
				college_plans.append({
					'college_id': college.id,
					'college_code': college.code,
					'college_name': college.name,
					'status': plan.status,
					'criteria_data': plan.criteria_data
				})

		data = {
			'colleges': institutions_list,
			'college_plans': college_plans,
		}
		return success_response('Annual Action Plan matrix data retrieved successfully.', data)
