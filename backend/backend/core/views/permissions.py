from django.middleware.csrf import CsrfViewMiddleware
from django.utils import timezone
from zoneinfo import ZoneInfo
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission

from ..models import College, User, CollegeProfile, SelfAssessment, AnnualActionPlan, CollegeDocument, Application, ActionPlanBenchmark, MentorAssignment


class IsAdminRole(BasePermission):
	def has_permission(self, request, view):
		return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')


class IsCollegeRole(BasePermission):
	"""Allow access to users associated with a college (principal role)."""
	def has_permission(self, request, view):
		return bool(
			request.user
			and request.user.is_authenticated
			and request.user.role == User.Role.PRINCIPAL
		)


class IsPrincipalRole(BasePermission):
	"""Allow operations only for the College Principal role."""
	def has_permission(self, request, view):
		return bool(
			request.user
			and request.user.is_authenticated
			and request.user.role == User.Role.PRINCIPAL
		)


class IsMentorRole(BasePermission):
	"""Allow access only for users with the Mentor role."""
	def has_permission(self, request, view):
		return bool(
			request.user
			and request.user.is_authenticated
			and request.user.role == User.Role.MENTOR
		)


class IsAdminOrMentorRole(BasePermission):
	"""Allow access for either Admin or Mentor roles."""
	def has_permission(self, request, view):
		return bool(
			request.user
			and request.user.is_authenticated
			and request.user.role in [User.Role.ADMIN, User.Role.MENTOR]
		)


def _get_mentor_colleges(user):
	"""Return the queryset of colleges assigned to a mentor."""
	if user.role != User.Role.MENTOR:
		return College.objects.none()
	return College.objects.filter(
		mentor_assignments__mentor=user,
		mentor_assignments__is_active=True,
	)


def _is_mentor_for_college(user, college):
	"""Check if a mentor is assigned to a specific college."""
	if user.role != User.Role.MENTOR:
		return False
	return MentorAssignment.objects.filter(
		mentor=user,
		college=college,
		is_active=True,
	).exists()


def _enforce_csrf(request):
	check = CsrfViewMiddleware(lambda req: None)
	check.process_request(request)
	reason = check.process_view(request, None, (), {})
	if reason:
		raise PermissionDenied(f'CSRF Failed: {reason}')


def evaluate_criterion(value, benchmark_value, benchmark_type):
	try:
		num_value = float(value)
		target = float(benchmark_value)
	except (ValueError, TypeError):
		return "empty"
	
	if benchmark_type == "gte":
		return "green" if num_value >= target else "red"
	elif benchmark_type == "lte":
		return "green" if num_value <= target else "red"
	elif benchmark_type == "lt":
		return "green" if num_value < target else "red"
	elif benchmark_type == "exact":
		return "green" if num_value >= target else "red"
	elif benchmark_type == "eq":
		return "green" if num_value == target else "red"
	return "empty"


def get_current_academic_year():
	"""
	This function calculates the current academic year based on the current date. It uses the timezone-aware current time in the 'Asia/Kolkata' timezone to determine the year and month. If the month is June or later, it considers the academic year to start in the current year; otherwise, it starts in the previous year. The function then returns a string representation of the academic year in the format "AY YYYY–YY", where YYYY is the starting year and YY is the last two digits of the ending year. This function is useful for dynamically displaying the current academic year in various parts of the application, such as dashboards or reports.
	"""
	now = timezone.localtime(timezone.now(), ZoneInfo('Asia/Kolkata'))
	year = now.year
	month = now.month
	if month >= 6:
		start_year = year
	else:
		start_year = year - 1
	end_year = start_year + 1
	return f"AY {start_year}–{str(end_year)[2:]}"


def _get_institution_college(user):
	return getattr(user, 'college', None)


def _institution_queryset(model, user):
	college = _get_institution_college(user)
	if college:
		return model.objects.filter(college_user__college=college)
	return model.objects.filter(college_user=user)


def _same_institution(record_user, user):
	record_college_id = getattr(record_user, 'college_id', None)
	user_college_id = getattr(user, 'college_id', None)
	if record_college_id and user_college_id:
		return record_college_id == user_college_id
	return record_user.id == user.id


def _get_object_polymorphic(model, pk):
	"""
	Retrieve a record polymorphically by its numeric PK or its alphanumeric application_id.
	"""
	if not pk:
		return None
	if str(pk).isdigit():
		try:
			return model.objects.get(pk=pk)
		except (model.DoesNotExist, ValueError):
			return None
	else:
		try:
			return model.objects.get(application_id=pk)
		except (model.DoesNotExist, ValueError):
			return None


def _get_application_polymorphic(college_id):
	"""
	Resolve college_id polymorphically to an Application object:
	1. Numeric college_user_id
	2. Alphanumeric application_id (starts with "MSC-")
	3. Alphanumeric college slug/code (e.g. pjn-gov-college-faridabad)
	"""
	if not college_id:
		return None

	# 1. Numeric college_user_id
	if str(college_id).isdigit():
		try:
			return Application.objects.get(college_user_id=int(college_id))
		except Application.DoesNotExist:
			pass

	# 2. Alphanumeric application_id (starts with "MSC-")
	if str(college_id).startswith("MSC-"):
		# Try looking up direct Application by application_id
		try:
			return Application.objects.get(application_id=college_id)
		except Application.DoesNotExist:
			pass

		# Try looking up via CollegeProfile
		try:
			profile = CollegeProfile.objects.get(application_id=college_id)
			return Application.objects.get(college_user=profile.college_user)
		except (CollegeProfile.DoesNotExist, Application.DoesNotExist):
			pass

		# Try looking up via SelfAssessment
		try:
			assessment = SelfAssessment.objects.get(application_id=college_id)
			return Application.objects.get(college_user=assessment.college_user)
		except (SelfAssessment.DoesNotExist, Application.DoesNotExist):
			pass

		# Try looking up via AnnualActionPlan
		try:
			plan = AnnualActionPlan.objects.get(application_id=college_id)
			return Application.objects.get(college_user=plan.college_user)
		except (AnnualActionPlan.DoesNotExist, Application.DoesNotExist):
			pass

	# 3. Alphanumeric college slug/code
	try:
		college = College.objects.get(code=college_id)
		principal = User.objects.filter(college=college, role=User.Role.PRINCIPAL).first()
		if principal:
			return Application.objects.get(college_user=principal)
	except (College.DoesNotExist, Application.DoesNotExist):
		pass

	return None


def sync_application_completion(app, user):
	sections = app.section_completion or {}
	
	# 1. Check Annexure I (CollegeProfile)
	profile = _institution_queryset(CollegeProfile, user).first()
	if profile:
		is_submitted = profile.status == 'submitted' or app.status == 'submitted'
		
		has_basic = is_submitted or bool(profile.college_name and profile.city)
		sections['basicInfo'] = {'isComplete': has_basic, 'completionPercent': 100 if has_basic else 0}
		
		has_comm = is_submitted or bool(profile.communication and profile.communication.get('principal', {}).get('mobile'))
		sections['communication'] = {'isComplete': has_comm, 'completionPercent': 100 if has_comm else 0}
		
		has_inst = is_submitted or bool(profile.affiliated_university)
		sections['institutionalDetails'] = {'isComplete': has_inst, 'completionPercent': 100 if has_inst else 0}
		
		has_stat = is_submitted or (profile.statutory_recognitions.exists() if profile.id else False)
		sections['statutoryRecognitions'] = {'isComplete': has_stat, 'completionPercent': 100 if has_stat else 0}
		
		has_loc = is_submitted or bool(profile.location_type)
		sections['locationArea'] = {'isComplete': has_loc, 'completionPercent': 100 if has_loc else 0}
		
		has_prog = is_submitted or (profile.programmes_offered.exists() if profile.id else False)
		sections['programmesOffered'] = {'isComplete': has_prog, 'completionPercent': 100 if has_prog else 0}
		
		has_dept = is_submitted or (profile.departments.exists() if profile.id else False)
		sections['departments'] = {'isComplete': has_dept, 'completionPercent': 100 if has_dept else 0}
		
		has_staff = is_submitted or bool(profile.staff_positions)
		sections['staffPositions'] = {'isComplete': has_staff, 'completionPercent': 100 if has_staff else 0}
		
		has_qual = is_submitted or bool(profile.staff_qualifications)
		sections['staffQualifications'] = {'isComplete': has_qual, 'completionPercent': 100 if has_qual else 0}
		
		has_adm = is_submitted or (profile.student_admissions.exists() if profile.id else False)
		sections['studentAdmissions'] = {'isComplete': has_adm, 'completionPercent': 100 if has_adm else 0}
		
		has_enr = is_submitted or bool(profile.student_enrollment)
		sections['studentEnrollment'] = {'isComplete': has_enr, 'completionPercent': 100 if has_enr else 0}

	# 2. Check Annexure II (SelfAssessment)
	assessment = _institution_queryset(SelfAssessment, user).first()
	if assessment:
		is_submitted = assessment.status == 'submitted' or app.status == 'submitted'
		for i in range(1, 8):
			key = f'selfAssessmentCriterion{i}'
			c_data = assessment.criteria_data.get(f'criteria_{i}') if (assessment.criteria_data and isinstance(assessment.criteria_data, dict)) else None
			is_comp = is_submitted or bool(c_data)
			sections[key] = {'isComplete': is_comp, 'completionPercent': 100 if is_comp else 0}
	
	# 3. Check Documents
	docs_count = _institution_queryset(CollegeDocument, user).filter(is_active=True).count()
	is_profile_submitted = (profile.status == 'submitted' or app.status == 'submitted') if profile else False
	docs_comp = is_profile_submitted or docs_count >= 7
	sections['documents'] = {
		'isComplete': docs_comp,
		'completionPercent': 100 if docs_comp else min(100, round((docs_count / 7) * 100)),
		'uploaded': docs_count,
		'total': 7
	}

	app.section_completion = sections
	app.recalculate_completion()
	
	# Auto-bypass missing validation if profile/app are submitted
	if (profile and profile.status == 'submitted') or app.status == 'submitted':
		app.overall_completion = 100
		app.can_submit = True
		
	app.save()
