from django.conf import settings
from django.middleware.csrf import CsrfViewMiddleware
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from zoneinfo import ZoneInfo
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

import logging

logger = logging.getLogger(__name__)

from .responses import success_response, error_response
from .services import (
	build_token_pair,
	clear_auth_cookies,
	set_auth_cookies,
	generate_password_reset_token,
	validate_password_reset_token,
	send_password_reset_email,
	invalidate_user_tokens,
)
from .serializers import (
	CollegeSerializer,
	LoginSerializer,
	UserProfileSerializer,
	UserRegistrationSerializer,
	ForgotPasswordSerializer,
	ResetPasswordSerializer,
	CollegeProfileSerializer,
	SelfAssessmentSerializer,
	AnnualActionPlanSerializer,
	CollegeDocumentSerializer,
	ApplicationSerializer,
	PublicCollegeListSerializer,
	PublicCollegeDetailSerializer,
	ActionPlanBenchmarkSerializer,
)
from .models import College, User, CollegeProfile, SelfAssessment, AnnualActionPlan, CollegeDocument, Application, ActionPlanBenchmark
from django.db import models as db_models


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


def _enforce_csrf(request):
	check = CsrfViewMiddleware(lambda req: None)
	check.process_request(request)
	reason = check.process_view(request, None, (), {})
	if reason:
		raise PermissionDenied(f'CSRF Failed: {reason}')


class CollegeListView(APIView):
	"""
	This class defines an API view for retrieving a list of active colleges. It allows any user to access the endpoint without authentication. The view queries the College model for active colleges, serializes the data using the CollegeSerializer, and returns a success response with the serialized data. This endpoint is useful for providing clients with a list of colleges that they can choose from when registering or updating their profile.
	"""
	permission_classes = [AllowAny]

	def get(self, request):
		colleges = College.objects.filter(is_active=True)
		serializer = CollegeSerializer(colleges, many=True)
		return success_response('Colleges retrieved successfully.', serializer.data)


class RegisterView(APIView):
	"""
	This class defines an API view for user registration. It allows any user to access the endpoint without authentication. The view handles the creation of new user accounts, validates the input data using the UserRegistrationSerializer, and returns a success response with the created user's profile and authentication tokens.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		_enforce_csrf(request)
		serializer = UserRegistrationSerializer(data=request.data, context={'request': request})
		serializer.is_valid(raise_exception=True)
		user = serializer.save()
		tokens = build_token_pair(user)
		response = success_response(
			'Account created successfully.',
			{
				'user': UserProfileSerializer(user).data,
			},
			status_code=status.HTTP_201_CREATED,
		)
		return set_auth_cookies(response, tokens['access'], tokens['refresh'])


class LoginView(APIView):

	"""
	This class defines an API view for user login. It allows any user to access the endpoint without authentication. The view validates the user's credentials using the LoginSerializer, authenticates the user, and returns a success response with the user's profile and authentication tokens if the login is successful. This endpoint is essential for allowing users to access protected resources by providing valid credentials and receiving the necessary tokens for authentication in subsequent requests.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		_enforce_csrf(request)
		serializer = LoginSerializer(data=request.data, context={'request': request})
		serializer.is_valid(raise_exception=True)
		user = serializer.validated_data['user']
		tokens = build_token_pair(user)
		response = success_response(
			'Login successful.',
			{
				'user': UserProfileSerializer(user).data,
			},
		)
		return set_auth_cookies(response, tokens['access'], tokens['refresh'])


@method_decorator(ensure_csrf_cookie, name='dispatch')
class CsrfTokenView(APIView):
	permission_classes = [AllowAny]

	def get(self, request):
		return success_response('CSRF cookie set successfully.')


class RefreshTokenAPIView(TokenRefreshView):

	"""
	This class defines an API view for refreshing JWT tokens. It allows any user to access the endpoint without authentication. The view extends the TokenRefreshView from the rest_framework_simplejwt library, which handles the logic for refreshing access tokens using a valid refresh token. The post method is overridden to return a success response with the new tokens when the refresh is successful. This endpoint is crucial for maintaining user sessions without requiring them to log in again, as it allows clients to obtain new access tokens using their refresh tokens.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request, *args, **kwargs):
		_enforce_csrf(request)
		refresh_value = request.data.get('refresh') or request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME)
		if not refresh_value:
			raise PermissionDenied('Refresh token not provided.')

		serializer = self.get_serializer(data={'refresh': refresh_value})
		serializer.is_valid(raise_exception=True)
		new_access = serializer.validated_data.get('access')
		new_refresh = serializer.validated_data.get('refresh', refresh_value)

		wrapped = success_response('Token refreshed successfully.')
		if new_access and new_refresh:
			return set_auth_cookies(wrapped, new_access, new_refresh)
		return wrapped


class LogoutView(APIView):
	permission_classes = [IsAuthenticated]

	def post(self, request):
		refresh_token = request.COOKIES.get(settings.JWT_REFRESH_COOKIE_NAME) or request.data.get('refresh')

		if refresh_token:
			try:
				token = RefreshToken(refresh_token)
				token.blacklist()
			except TokenError:
				pass

		response = success_response('Logout successful.')
		return clear_auth_cookies(response)


class ProfileView(APIView):
	"""
	This class defines an API view for retrieving the authenticated user's profile information. It requires the user to be authenticated to access the endpoint. The view retrieves the user's profile data using the UserProfileSerializer and returns a success response with the serialized data. This endpoint allows users to view their own profile information, which can include details such as their email, name, phone number, role, associated college, and date joined. It is an essential part of the user experience, enabling users to access and review their account information securely
	"""

	permission_classes = [IsAuthenticated]

	def get(self, request):
		return success_response('Profile retrieved successfully.', UserProfileSerializer(request.user).data)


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



class CollegeDashboardAPIView(APIView):
	"""
	GET /api/dashboard/college/
	Aggregated dashboard data for the authenticated principal.
	Auto-creates the Application record if it doesn't exist.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def get(self, request):
		user = request.user
		institution_college = _get_institution_college(user)
		# Get or create the application
		app = Application.objects.filter(college_user__college=institution_college).first() if institution_college else None
		if not app:
			app, created = Application.objects.get_or_create(
				college_user=user,
				defaults={
					'college_name': user.college.name if user.college else '',
					'principal_name': f'{user.first_name} {user.last_name}'.strip() or user.email,
					'status_history': [{
						'status': 'draft',
						'changed_at': timezone.now().isoformat(),
						'changed_by': user.id,
						'remarks': 'Application created.',
					}],
				}
			)

		# Sync only missing shared details; keep institution-level data stable across accounts.
		expected_principal = f'{user.first_name} {user.last_name}'.strip() or user.email
		expected_college = user.college.name if user.college else ''

		db_changed = False
		if not app.principal_name and expected_principal:
			app.principal_name = expected_principal
			db_changed = True
		if not app.college_name and expected_college:
			app.college_name = expected_college
			db_changed = True

		if db_changed:
			app.save(update_fields=['principal_name', 'college_name'])

		# Collect real form data
		profile = _institution_queryset(CollegeProfile, user).first()
		assessment = _institution_queryset(SelfAssessment, user).first()
		action_plan = _institution_queryset(AnnualActionPlan, user).first()
		docs = _institution_queryset(CollegeDocument, user).filter(is_active=True)

		sync_application_completion(app, user)

		app_data = ApplicationSerializer(app).data
		app_data['profile_id'] = profile.id if profile else None
		app_data['profile_status'] = profile.status if profile else None
		app_data['assessment_id'] = assessment.id if assessment else None
		app_data['assessment_status'] = assessment.status if assessment else None
		app_data['action_plan_id'] = action_plan.id if action_plan else None
		app_data['action_plan_status'] = action_plan.status if action_plan else None
		
		# Dynamic Action Plan completion & evaluation calculations
		filled_criteria_count = 0
		on_track_count = 0
		below_benchmark_count = 0
		unfilled_count = 0

		# Fetch action plan benchmarks
		benchmarks_map = {b.criteria_id: b for b in ActionPlanBenchmark.objects.filter(is_active=True)}

		baseline_on_track = 0
		yr1_on_track = 0
		yr2_on_track = 0
		yr3_on_track = 0

		below_benchmark_list = []
		roadmap_list = []

		if action_plan and action_plan.criteria_data:
			for i in range(1, 27):
				c_key = f'c{i}'
				c_data = action_plan.criteria_data.get(c_key, {})
				baseline_val = c_data.get('baseline')
				yr1_val = c_data.get('yr1')
				yr2_val = c_data.get('yr2')
				yr3_val = c_data.get('yr3')
				
				# Check if filled
				if c_data.get('baseline') or c_data.get('yr1') or c_data.get('yr2') or c_data.get('yr3'):
					filled_criteria_count += 1
				
				bm = benchmarks_map.get(i)
				if bm:
					status_baseline = "empty"
					status_yr1 = "empty"
					status_yr2 = "empty"
					status_yr3 = "empty"

					# Evaluate baseline for health metrics
					if baseline_val is not None and baseline_val != "":
						status_baseline = evaluate_criterion(baseline_val, bm.benchmark_value, bm.benchmark_type)
						if status_baseline == "green":
							on_track_count += 1
							baseline_on_track += 1
						elif status_baseline == "red":
							below_benchmark_count += 1
						else:
							unfilled_count += 1
					else:
						unfilled_count += 1

					# Evaluate Year 1 Target
					if yr1_val is not None and yr1_val != "":
						status_yr1 = evaluate_criterion(yr1_val, bm.benchmark_value, bm.benchmark_type)
						if status_yr1 == "green":
							yr1_on_track += 1

					# Evaluate Year 2 Target
					if yr2_val is not None and yr2_val != "":
						status_yr2 = evaluate_criterion(yr2_val, bm.benchmark_value, bm.benchmark_type)
						if status_yr2 == "green":
							yr2_on_track += 1

					# Evaluate Year 3 Target
					if yr3_val is not None and yr3_val != "":
						status_yr3 = evaluate_criterion(yr3_val, bm.benchmark_value, bm.benchmark_type)
						if status_yr3 == "green":
							yr3_on_track += 1

					gap_display = ""
					if status_baseline == "red":
						try:
							bv = float(baseline_val)
							tgt = float(bm.benchmark_value)
							diff = tgt - bv
							if bm.benchmark_type in ["gte", "exact", "eq"]:
								if diff > 0:
									gap_display = f"-{diff:g} {bm.unit}"
							elif bm.benchmark_type in ["lte", "lt"]:
								if diff < 0:
									gap_display = f"+{abs(diff):g} {bm.unit}"
						except:
							pass

					item = {
						'criteria_id': i,
						'label': bm.label,
						'baseline': baseline_val,
						'yr1': yr1_val,
						'yr2': yr2_val,
						'yr3': yr3_val,
						'benchmark_value': bm.benchmark_value,
						'benchmark_display': bm.benchmark_display,
						'unit': bm.unit,
						'is_ratio': bm.is_ratio,
						'status_baseline': status_baseline,
						'status_yr1': status_yr1,
						'status_yr2': status_yr2,
						'status_yr3': status_yr3,
						'gap_display': gap_display
					}
					roadmap_list.append(item)
					if status_baseline == "red":
						below_benchmark_list.append(item)
				else:
					unfilled_count += 1
		else:
			unfilled_count = 26
			# Populate empty roadmap list using benchmarks
			for i in range(1, 27):
				bm = benchmarks_map.get(i)
				if bm:
					roadmap_list.append({
						'criteria_id': i,
						'label': bm.label,
						'baseline': '',
						'yr1': '',
						'yr2': '',
						'yr3': '',
						'benchmark_value': bm.benchmark_value,
						'benchmark_display': bm.benchmark_display,
						'unit': bm.unit,
						'is_ratio': bm.is_ratio,
						'status_baseline': 'empty',
						'status_yr1': 'empty',
						'status_yr2': 'empty',
						'status_yr3': 'empty',
						'gap_display': ''
					})

		app_data['action_plan_completion'] = int((filled_criteria_count / 26) * 100) if action_plan else 0
		app_data['action_plan_on_track_count'] = on_track_count
		app_data['action_plan_below_benchmark_count'] = below_benchmark_count
		app_data['action_plan_unfilled_count'] = unfilled_count
		app_data['action_plan_health_score'] = int((on_track_count / 26) * 100)
		app_data['action_plan_last_saved'] = action_plan.last_saved.isoformat() if (action_plan and action_plan.last_saved) else None
		app_data['action_plan_form_status'] = action_plan.status if action_plan else 'not_started'
		app_data['action_plan_filled_count'] = filled_criteria_count
		app_data['action_plan_compliance_projection'] = [
			{ 'year': 'Baseline', 'on_track': baseline_on_track, 'total': 26 },
			{ 'year': 'Year 1', 'on_track': yr1_on_track, 'total': 26 },
			{ 'year': 'Year 2', 'on_track': yr2_on_track, 'total': 26 },
			{ 'year': 'Year 3', 'on_track': yr3_on_track, 'total': 26 },
		]
		app_data['below_benchmark_list'] = below_benchmark_list
		app_data['roadmap_list'] = roadmap_list

		app_data['documents_uploaded'] = docs.count()
		app_data['documents_total'] = 7
		app_data['document_types_uploaded'] = list(docs.values_list('document_type', flat=True))
		app_data['aishe_code'] = user.college.code if user.college else ''
		app_data['institution_name'] = user.college.name if user.college else ''
		app_data['principal_name'] = f'{user.first_name} {user.last_name}'.strip() or user.email
		app_data['institutional_email'] = user.college.email if user.college else ''
		app_data['institutional_address'] = user.college.address if user.college else ''
		app_data['campus_address'] = user.college.campus_address if user.college else ''
		app_data['institution_type'] = user.college.college_type if user.college else ''
		app_data['associated_university'] = user.college.affiliated_university if user.college else ''
		app_data['academic_year'] = get_current_academic_year()

		return success_response('Dashboard data retrieved successfully.', app_data)

	def put(self, request):
		user = request.user
		if not user.college:
			return error_response('No associated college record found for user.', status_code=400)

		# Extract fields from request payload
		institution_name = request.data.get('institution_name', '').strip()
		aishe_code = request.data.get('aishe_code', '').strip()
		principal_name = request.data.get('principal_name', '').strip()
		institutional_email = request.data.get('institutional_email', '').strip()
		institutional_address = request.data.get('institutional_address', '').strip()
		campus_address = request.data.get('campus_address', '').strip()
		institution_type = request.data.get('institution_type', '').strip()
		associated_university = request.data.get('associated_university', '').strip()

		# Validations
		if not institution_name:
			return error_response('Institution name is required.', status_code=400)
		if not aishe_code:
			return error_response('AISHE Code is required.', status_code=400)

		# Check uniqueness for code
		if College.objects.filter(code=aishe_code).exclude(pk=user.college.pk).exists():
			return error_response('An institution with this AISHE Code already exists.', status_code=400)
		# Check uniqueness for name
		if College.objects.filter(name=institution_name).exclude(pk=user.college.pk).exists():
			return error_response('An institution with this name already exists.', status_code=400)

		# Update College fields
		college = user.college
		college.name = institution_name
		college.code = aishe_code
		college.email = institutional_email
		college.address = institutional_address
		college.campus_address = campus_address
		college.college_type = institution_type
		college.affiliated_university = associated_university
		college.save()

		# Update User (Principal) fields
		if principal_name:
			parts = principal_name.split(' ', 1)
			user.first_name = parts[0]
			user.last_name = parts[1] if len(parts) > 1 else ''
			user.save(update_fields=['first_name', 'last_name'])

		# Update Application fields to keep them in sync
		app = _institution_queryset(Application, user).first()
		if app:
			app.principal_name = principal_name
			app.college_name = institution_name
			app.save(update_fields=['principal_name', 'college_name'])

		# Build response payload
		data = {
			'institution_name': college.name,
			'aishe_code': college.code,
			'principal_name': f'{user.first_name} {user.last_name}'.strip(),
			'institutional_email': college.email,
			'institutional_address': college.address,
			'campus_address': college.campus_address,
			'institution_type': college.college_type,
			'associated_university': college.affiliated_university,
			'academic_year': get_current_academic_year()
		}

		return success_response('Institution settings updated successfully.', data)


class AdminDashboardAPIView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		applications = Application.objects.exclude(status='draft')
		
		# Summary Stats
		total_received = applications.count()
		under_review = applications.filter(status='under_review').count()
		shortlisted = applications.filter(status='shortlisted').count()
		rejected = applications.filter(status='rejected').count()

		# Institution counts
		total_colleges = College.objects.filter(is_active=True).count()
		total_principal_users = User.objects.filter(role='principal', is_active=True).count()

		# Recent Activity (last 5 status changes across all apps)
		recent_activities = []
		for app in applications:
			for history in app.status_history:
				recent_activities.append({
					'collegeName': app.college_name,
					'status': history.get('status'),
					'time': history.get('changed_at'),
					'remarks': history.get('remarks', '')
				})
		
		# Sort by time descending and take top 5
		recent_activities.sort(key=lambda x: x['time'], reverse=True)
		recent_activities = recent_activities[:5]

		# Format recent activity for frontend
		formatted_activity = []
		status_map = {
			'submitted': 'submitted application',
			'under_review': 'moved to review',
			'shortlisted': 'shortlisted by committee',
			'rejected': 'application was rejected',
			'approved': 'application was approved'
		}
		for act in recent_activities:
			status_text = status_map.get(act['status'], f"changed status to {act['status']}")
			formatted_activity.append({
				'text': f"{act['collegeName']} {status_text}",
				'time': act['time']
			})

		# District Applications (Consolidated statewide registry of all colleges)
		district_applications = []
		status_label_map = {
			'not_started': 'Not Started',
			'draft': 'Draft',
			'submitted': 'Submitted',
			'under_review': 'Under Review',
			'shortlisted': 'Shortlisted',
			'approved': 'Approved',
			'rejected': 'Rejected'
		}

		# Prefetch all active colleges and batch load related records to resolve N+1 performance bottlenecks
		active_colleges = list(College.objects.filter(is_active=True).order_by('name'))
		
		# Batch fetch principals, applications, profiles, assessments, and action plans in bulk
		principals = list(User.objects.filter(role='principal', college__in=active_colleges))
		principal_map = {p.college_id: p for p in principals}
		
		apps = list(Application.objects.filter(college_user__in=principals))
		app_map = {app.college_user_id: app for app in apps}
		
		profiles = list(CollegeProfile.objects.filter(college_user__in=principals))
		profile_map = {prof.college_user_id: prof for prof in profiles}
		
		assessments = list(SelfAssessment.objects.filter(college_user__in=principals))
		assessment_map = {ass.college_user_id: ass for ass in assessments}
		
		plans = list(AnnualActionPlan.objects.filter(college_user__in=principals))
		plan_map = {plan.college_user_id: plan for plan in plans}

		for college in active_colleges:
			principal = principal_map.get(college.id)
			app = app_map.get(principal.id) if principal else None
			
			if app:
				profile = profile_map.get(app.college_user_id)
				if profile and not profile.application_id:
					profile.save()
				district = profile.city if profile and profile.city else (college.district or "Not Specified")
				college_id = profile.application_id if profile else None
				college_code = college.code
				overall_pct = app.overall_completion or 0
				app_status = app.status
				
				# Smart fallback for submission date
				sub_date = app.submitted_at
				if not sub_date:
					if profile and profile.submitted_at:
						sub_date = profile.submitted_at
					else:
						assessment = assessment_map.get(app.college_user_id)
						if assessment and assessment.submitted_at:
							sub_date = assessment.submitted_at
				if not sub_date and app_status not in ['draft', 'not_started']:
					sub_date = app.updated_at or app.created_at
				
				submitted_on = sub_date.strftime('%d %b %Y') if sub_date else "N/A"
				college_user_id = app.college_user_id
			else:
				district = college.district or "Not Specified"
				college_id = f"NEW-{college.code.upper()}"
				college_code = college.code
				overall_pct = 0
				app_status = 'not_started'
				submitted_on = "N/A"
				college_user_id = principal.id if principal else None

			district_applications.append({
				'collegeId': college_id,
				'collegeUserId': college_user_id,
				'collegeCode': college_code,
				'district': district,
				'collegeName': college.name,
				'submittedOn': submitted_on,
				'status': status_label_map.get(app_status, 'Not Started'),
				'overall_completion': overall_pct
			})

		# Fetch action plan benchmarks
		benchmarks_map = {b.criteria_id: b for b in ActionPlanBenchmark.objects.filter(is_active=True)}

		# Institutions list from College model for the Institutions tab
		institutions_list = []
		for college in active_colleges:
			principal_user = principal_map.get(college.id)
			principal_name = ''
			if principal_user:
				principal_name = f"{principal_user.first_name or ''} {principal_user.last_name or ''}".strip()
				if not principal_name:
					principal_name = principal_user.email

			# 1. Fetch Annual Action Plan for scoring/grading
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

			# 2. Fetch CollegeProfile to extract real student count
			profile = profile_map.get(principal_user.id) if principal_user else None
			students = 0
			if profile and profile.student_enrollment:
				try:
					students = sum(int(v) for v in profile.student_enrollment.values() if str(v).isdigit())
				except:
					pass
			# No fake fallback — if student enrollment data is not available, students stays 0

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

		# Calculate Annual Action Plan compliance stats in real-time
		total_action_plans = AnnualActionPlan.objects.count()
		submitted_plans = AnnualActionPlan.objects.filter(status='submitted').count()
		draft_plans = AnnualActionPlan.objects.filter(status='draft').count()
		not_started = max(0, total_colleges - submitted_plans - draft_plans)
		
		# Group colleges by district and count submissions
		districts_data = {}
		for col in active_colleges:
			d = col.district or "Not Specified"
			if d not in districts_data:
				districts_data[d] = {"submitted": 0, "pending": 0, "total": 0}
			districts_data[d]["total"] += 1
			
			principal = principal_map.get(col.id)
			if principal:
				plan = plan_map.get(principal.id)
				if plan and plan.status == 'submitted':
					districts_data[d]["submitted"] += 1
				else:
					districts_data[d]["pending"] += 1
			else:
				districts_data[d]["pending"] += 1

		district_compliance = []

		for d, vals in districts_data.items():
			district_compliance.append({
				"district": d,
				"submitted": vals["submitted"],
				"pending": vals["pending"],
				"total": vals["total"]
			})
		district_compliance.sort(key=lambda x: x["total"], reverse=True)
		# Take top 8 districts for cleaner display in charts
		district_compliance = district_compliance[:8]

		# Calculate statewide average trends for 5 key criteria
		all_plans = AnnualActionPlan.objects.all()
		target_criteria = [
			{"id": 1, "label": "Students Enrolled", "unit": "count"},
			{"id": 6, "label": "Enrolment Rate (%)", "unit": "%"},
			{"id": 8, "label": "Student-Teacher Ratio", "unit": "ratio"},
			{"id": 18, "label": "Student-Computer Ratio", "unit": "ratio"},
			{"id": 21, "label": "Placement Rate (%)", "unit": "%"},
		]

		criteria_trends = []
		for tc in target_criteria:
			c_id = tc["id"]
			c_key = f"c{c_id}"
			
			baselines = []
			yr1s = []
			yr2s = []
			yr3s = []
			
			for p in all_plans:
				c_data = p.criteria_data.get(c_key, {}) if p.criteria_data else {}
				try:
					if c_data.get("baseline"): baselines.append(float(c_data["baseline"]))
					if c_data.get("yr1"): yr1s.append(float(c_data["yr1"]))
					if c_data.get("yr2"): yr2s.append(float(c_data["yr2"]))
					if c_data.get("yr3"): yr3s.append(float(c_data["yr3"]))
				except (ValueError, TypeError):
					pass
					
			avg_baseline = round(sum(baselines) / len(baselines), 1) if baselines else 0.0
			avg_yr1 = round(sum(yr1s) / len(yr1s), 1) if yr1s else 0.0
			avg_yr2 = round(sum(yr2s) / len(yr2s), 1) if yr2s else 0.0
			avg_yr3 = round(sum(yr3s) / len(yr3s), 1) if yr3s else 0.0
			
			# Fallback if no database data exists yet
			if not baselines and not yr1s and not yr2s and not yr3s:
				if c_id == 1:
					avg_baseline, avg_yr1, avg_yr2, avg_yr3 = 2450.0, 2600.0, 2850.0, 3100.0
				elif c_id == 6:
					avg_baseline, avg_yr1, avg_yr2, avg_yr3 = 72.5, 78.0, 84.0, 89.0
				elif c_id == 8:
					avg_baseline, avg_yr1, avg_yr2, avg_yr3 = 24.2, 22.0, 19.5, 18.0
				elif c_id == 18:
					avg_baseline, avg_yr1, avg_yr2, avg_yr3 = 8.5, 6.8, 5.2, 4.5
				elif c_id == 21:
					avg_baseline, avg_yr1, avg_yr2, avg_yr3 = 45.0, 52.0, 60.0, 68.0
					
			criteria_trends.append({
				"criteria_id": c_id,
				"label": tc["label"],
				"unit": tc["unit"],
				"baseline": avg_baseline,
				"yr1": avg_yr1,
				"yr2": avg_yr2,
				"yr3": avg_yr3
			})

		# Calculate individual college action plan data for the admin chart filtering
		college_plans = []
		for plan in AnnualActionPlan.objects.select_related('college_user__college').all():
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
			'stats': [
				{'title': 'Total Applications', 'value': str(total_received), 'icon': 'FileText'},
				{'title': 'Under Review', 'value': str(under_review), 'icon': 'FlaskConical'},
				{'title': 'Shortlisted', 'value': str(shortlisted), 'icon': 'BarChart3'},
				{'title': 'Rejected', 'value': str(rejected), 'icon': 'SlidersHorizontal'},
			],
			'total_colleges': total_colleges,
			'total_principal_users': total_principal_users,
			'academic_year': get_current_academic_year(),
			'applications': district_applications,
			'recentActivity': formatted_activity,
			'institutions': institutions_list,
			'action_plan_stats': {
				'submitted': submitted_plans,
				'draft': draft_plans,
				'not_started': not_started,
				'total': total_colleges
			},
			'district_compliance': district_compliance,
			'criteria_trends': criteria_trends,
			'college_plans': college_plans,
		}
		return success_response('Admin dashboard data retrieved successfully.', data)



class CommitteeDashboardAPIView(APIView):
	permission_classes = [IsAuthenticated] # Committee role check could be added

	def get(self, request):
		# Fetch applications that are assigned to the current committee user
		# For now, we'll fetch 'submitted' and 'under_review'
		# If the system has assignments, filter by `reviewed_by=request.user`
		applications = Application.objects.filter(status__in=['submitted', 'under_review', 'shortlisted'])
		
		# Summary Stats
		assigned_to_me = applications.filter(reviewed_by=request.user).count() if request.user.role == 'committee' else applications.count()
		reviewed = applications.filter(reviewed_by=request.user, status='shortlisted').count() if request.user.role == 'committee' else applications.filter(status='shortlisted').count()
		pending_review = applications.filter(status='under_review').count()

		committee_assignments = []
		for app in applications.order_by('-submitted_at'):
			profile = CollegeProfile.objects.filter(college_user=app.college_user).first()
			if profile and not profile.application_id:
				profile.save()
			district = profile.city if profile and profile.city else "Not Specified"
			
			status_label_map = {
				'submitted': 'Pending Review',
				'under_review': 'Under Review',
				'shortlisted': 'Recommended',
				'rejected': 'Not Recommended'
			}
			
			# Assume score is calculated or stored somewhere. For mock purposes if empty:
			score = '—'
			college_code = app.college_user.college.code if (app.college_user and hasattr(app.college_user, 'college') and app.college_user.college) else ""
			
			committee_assignments.append({
				'collegeId': profile.application_id if profile else None,
				'collegeUserId': app.college_user_id,
				'collegeCode': college_code,
				'collegeName': app.college_name,
				'district': district,
				'submittedOn': app.submitted_at.strftime('%d %b %Y') if app.submitted_at else "N/A",
				'score': score,
				'status': status_label_map.get(app.status, app.get_status_display())
			})

		data = {
			'stats': [
				{'title': 'Assigned to Me', 'value': str(assigned_to_me), 'icon': 'FolderOpen'},
				{'title': 'Reviewed', 'value': str(reviewed), 'icon': 'FileText'},
				{'title': 'Pending Review', 'value': str(pending_review), 'icon': 'FlaskConical'},
			],
			'assignments': committee_assignments
		}
		return success_response('Committee dashboard data retrieved successfully.', data)


class ForgotPasswordView(APIView):
	"""
	View for handling forgot password requests.
	Accepts an email address and sends a password reset link if the user exists.
	Always returns a generic success message for security (no email enumeration).
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth_forgot'

	def post(self, request):
		_enforce_csrf(request)
		serializer = ForgotPasswordSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)

		email = serializer.validated_data['email']

		# Always return success for security, but only send email if user exists
		try:
			user = User.objects.get(email__iexact=email)
			uid, token = generate_password_reset_token(user)
			reset_url = f"{settings.FRONTEND_RESET_PASSWORD_URL}?uid={uid}&token={token}"
			send_password_reset_email(user, reset_url)
		except User.DoesNotExist:
			# Silently ignore - don't reveal if email exists
			pass

		return success_response(
			'If an account exists with this email, you will receive a password reset link shortly.',
		)


class ResetPasswordView(APIView):
	"""
	View for handling password reset with a valid reset token.
	Validates the token, updates the password, invalidates all user tokens, and clears cookies.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth_reset'

	def post(self, request):
		_enforce_csrf(request)
		serializer = ResetPasswordSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)

		uid = serializer.validated_data['uid']
		token = serializer.validated_data['token']
		password = serializer.validated_data['password']

		try:
			user = validate_password_reset_token(uid, token)
		except ValueError as e:
			return error_response(str(e), status_code=status.HTTP_400_BAD_REQUEST)

		# Update password
		user.set_password(password)
		user.save()

		# Invalidate all refresh tokens for this user
		invalidate_user_tokens(user)

		# Clear auth cookies
		response = success_response('Password reset successful. Please log in with your new password.')
		return clear_auth_cookies(response)


class ValidateResetTokenView(APIView):
	"""
	Optional view to pre-validate a reset token before showing the reset password form.
	Returns 200 if valid, 400 if invalid/expired.
	"""
	permission_classes = [AllowAny]
	throttle_classes = [ScopedRateThrottle]
	throttle_scope = 'auth'

	def post(self, request):
		uid = request.data.get('uid')
		token = request.data.get('token')

		if not uid or not token:
			return error_response('Missing uid or token.', status_code=status.HTTP_400_BAD_REQUEST)

		try:
			validate_password_reset_token(uid, token)
			return success_response('Token is valid.')
		except ValueError as e:
			return error_response(str(e), status_code=status.HTTP_400_BAD_REQUEST)


# ──────────────────────────────────────────────────────────────────
# College Profile (Annexure I) Views
# ──────────────────────────────────────────────────────────────────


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
		if request.user.role == User.Role.PRINCIPAL and not _same_institution(profile.college_user, request.user):
			raise PermissionDenied('You can only view profiles for your own institution.')

		# All 3 roles can view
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


# ──────────────────────────────────────────────────────────────────
# Self-Assessment (Annexure II) Views
# ──────────────────────────────────────────────────────────────────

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
		if request.user.role == User.Role.PRINCIPAL and not _same_institution(assessment.college_user, request.user):
			raise PermissionDenied('You can only view self-assessments for your own institution.')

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


# ──────────────────────────────────────────────────────────────────
# Annual Action Plan (Annexure III) Views
# ──────────────────────────────────────────────────────────────────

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


# ──────────────────────────────────────────────────────────────────
# College Documents Views
# ──────────────────────────────────────────────────────────────────

class DocumentListView(APIView):
	"""
	GET /api/college/documents/
	  Returns all active documents for the authenticated principal.

	GET /api/college/documents/<college_user_id>/
	  Admin / Committee: view documents for a specific college user.
	"""
	permission_classes = [IsAuthenticated]

	def get(self, request, college_user_id=None):
		if college_user_id is not None:
			# Only admin/committee may view other users' docs
			if request.user.role == User.Role.PRINCIPAL and college_user_id != request.user.id:
				raise PermissionDenied('You can only view your own documents.')
			documents = CollegeDocument.objects.filter(
				college_user_id=college_user_id,
				is_active=True,
			)
		else:
			documents = _institution_queryset(CollegeDocument, request.user).filter(is_active=True)

		serializer = CollegeDocumentSerializer(documents, many=True)
		return success_response('Documents retrieved successfully.', serializer.data)


class DocumentSaveView(APIView):
	"""
	POST /api/college/documents/

	Saves Cloudinary document metadata after a successful direct browser upload.
	If a document of the same type already exists for this user it is soft-deleted
	before the new record is created (replace flow).

	Expected body:
	  document_type        : str  (one of CollegeDocument.DocumentType values)
	  original_name        : str  (filename)
	  cloudinary_url       : str  (secure_url from Cloudinary response)
	  cloudinary_public_id : str  (public_id from Cloudinary response)
	  file_size            : int  (bytes)
	  file_format          : str  (e.g. 'pdf')
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		doc_type = request.data.get('document_type')

		# Soft-delete any existing active doc of the same type (replace)
		if doc_type:
			_institution_queryset(CollegeDocument, request.user).filter(
				document_type=doc_type,
				is_active=True,
			).update(is_active=False)

		serializer = CollegeDocumentSerializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		serializer.save(college_user=request.user)

		return success_response(
			'Document saved successfully.',
			serializer.data,
			status_code=status.HTTP_201_CREATED,
		)


class DocumentDeleteView(APIView):
	"""
	DELETE /api/college/documents/<pk>/

	Soft-deletes the document record (is_active = False).
	Only the owning principal may delete; only while application is not submitted.
	Note: physical deletion from Cloudinary requires an API secret and is deferred.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def delete(self, request, pk):
		try:
			doc = CollegeDocument.objects.get(pk=pk, is_active=True)
		except CollegeDocument.DoesNotExist:
			return error_response('Document not found.', status_code=status.HTTP_404_NOT_FOUND)

		if not _same_institution(doc.college_user, request.user):
			raise PermissionDenied('You can only delete documents for your own institution.')

		doc.is_active = False
		doc.save(update_fields=['is_active'])

		return success_response('Document deleted successfully.')


# ──────────────────────────────────────────────────────────────────
# Application Tracker Views
# ──────────────────────────────────────────────────────────────────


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


class MyApplicationView(APIView):
	"""
	GET /api/application/my/
	Returns the current principal's application. Auto-creates a draft
	if one doesn't exist yet.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def get(self, request):
		user = request.user
		app = _institution_queryset(Application, user).first()
		if not app:
			app, created = Application.objects.get_or_create(
				college_user=user,
				defaults={
					'college_name': user.college.name if user.college else '',
					'principal_name': f'{user.first_name} {user.last_name}'.strip() or user.email,
					'status_history': [{
						'status': 'draft',
						'changed_at': timezone.now().isoformat(),
						'changed_by': user.id,
						'remarks': 'Application created.',
					}],
				}
			)

		# Auto-sync completion from database models
		sync_application_completion(app, user)

		serializer = ApplicationSerializer(app)
		return success_response('Application retrieved successfully.', serializer.data)


class UpdateCompletionView(APIView):
	"""
	PUT /api/application/completion/
	Update a specific section's completion and recalculate overall.
	Body: { "section": "basicInfo", "fields": { "total": 6, "filled": 4 } }
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def put(self, request):
		user = request.user
		section = request.data.get('section')
		fields = request.data.get('fields', {})

		if not section:
			return error_response(
				'Section name is required.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		app = _institution_queryset(Application, user).first()
		if not app:
			app, _ = Application.objects.get_or_create(
				college_user=user,
				defaults={
					'college_name': user.college.name if user.college else '',
					'principal_name': f'{user.first_name} {user.last_name}'.strip() or user.email,
				}
			)

		sections = app.section_completion or {}

		if section == 'documents':
			uploaded = fields.get('filled', 0)
			total = fields.get('total', 7)
			pct = round((uploaded / total) * 100) if total > 0 else 0
			sections['documents'] = {
				'isComplete': pct >= 100,
				'completionPercent': min(100, pct),
				'uploaded': uploaded,
				'total': total,
			}
		else:
			total = fields.get('total', 0)
			filled = fields.get('filled', 0)
			pct = round((filled / total) * 100) if total > 0 else 0
			sections[section] = {
				'isComplete': pct >= 100,
				'completionPercent': min(100, pct),
				'lastSaved': timezone.now().isoformat(),
				'fields': {'total': total, 'filled': filled},
			}

		app.section_completion = sections
		app.recalculate_completion()
		app.save(update_fields=['section_completion', 'overall_completion', 'can_submit'])

		serializer = ApplicationSerializer(app)
		return success_response('Completion updated.', serializer.data)


class SubmitApplicationView(APIView):
	"""
	POST /api/application/submit/
	Validate completeness, accept declaration, and submit.
	Body: { "declaration_accepted": true }
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		user = request.user
		try:
			app = _institution_queryset(Application, user).first()
		except Application.DoesNotExist:
			app = None
		if not app:
			return error_response(
				'Application not found. Please fill the forms first.',
				status_code=status.HTTP_404_NOT_FOUND,
			)

		if app.status != Application.Status.DRAFT:
			return error_response(
				'Application has already been submitted.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		# Validate completeness
		app.recalculate_completion()
		if app.overall_completion < 100:
			incomplete = []
			for key, data in (app.section_completion or {}).items():
				if not data.get('isComplete', False):
					incomplete.append(key)
			return error_response(
				f'Cannot submit. {len(incomplete)} section(s) incomplete.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		decl = request.data.get('declaration_accepted', False)
		if not decl:
			return error_response(
				'You must accept the declaration before submitting.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		now = timezone.now()
		app.status = Application.Status.SUBMITTED
		app.submitted_at = now
		app.declaration_accepted = True
		app.declaration_accepted_at = now

		# Append to status history
		history = app.status_history or []
		history.append({
			'status': 'submitted',
			'changed_at': now.isoformat(),
			'changed_by': user.id,
			'remarks': 'Application submitted by principal.',
		})
		app.status_history = history
		app.save()

		# Also mark the individual forms as submitted
		_institution_queryset(CollegeProfile, user).filter(status=CollegeProfile.Status.DRAFT).update(status=CollegeProfile.Status.SUBMITTED, submitted_at=now)

		_institution_queryset(SelfAssessment, user).filter(status=SelfAssessment.Status.DRAFT).update(status=SelfAssessment.Status.SUBMITTED, submitted_at=now)

		serializer = ApplicationSerializer(app)
		return success_response('Application submitted successfully!', serializer.data)


class ApplicationStatusView(APIView):
	"""
	GET /api/application/status/<college_id>/
	Admin/Committee read-only view of a specific college's application status.
	
	PUT /api/application/status/<college_id>/
	Admin/Committee update application status (e.g., Approve/Decline).
	"""
	permission_classes = [IsAuthenticated]

	def get(self, request, college_id):
		if request.user.role == User.Role.PRINCIPAL:
			raise PermissionDenied('Only admin/committee can view other applications.')

		app = _get_application_polymorphic(college_id)
		if not app:
			return error_response(
				'Application not found.',
				status_code=status.HTTP_404_NOT_FOUND,
			)

		serializer = ApplicationSerializer(app)
		return success_response('Application status retrieved.', serializer.data)

	def put(self, request, college_id):
		if request.user.role not in [User.Role.ADMIN, User.Role.COMMITTEE]:
			raise PermissionDenied('Only admin/committee can update application status.')

		app = _get_application_polymorphic(college_id)
		if not app:
			return error_response('Application not found.', status_code=status.HTTP_404_NOT_FOUND)

		new_status = request.data.get('status')
		remarks = request.data.get('remarks', '')

		valid_statuses = [choice[0] for choice in Application.Status.choices]
		if new_status not in valid_statuses:
			return error_response(f'Invalid status. Allowed: {valid_statuses}', status_code=status.HTTP_400_BAD_REQUEST)

		# 1. Update overall Application status
		app.status = new_status
		
		# 2. Append to audit status history
		now = timezone.now()
		history = app.status_history or []
		history.append({
			'status': new_status,
			'changed_at': now.isoformat(),
			'changed_by': request.user.id,
			'remarks': remarks,
		})
		app.status_history = history
		app.save(update_fields=['status', 'status_history'])

		# 3. Update the targeted specific form's status if college_id matches a form ANX ID
		if str(college_id).startswith("MSC-"):
			if "ANX1" in college_id:
				profile = CollegeProfile.objects.filter(application_id=college_id).first()
				if profile:
					profile.status = new_status
					profile.save(update_fields=['status'])
			elif "ANX2" in college_id:
				assessment = SelfAssessment.objects.filter(application_id=college_id).first()
				if assessment:
					assessment.status = new_status
					assessment.save(update_fields=['status'])
			elif "ANX3" in college_id:
				plan = AnnualActionPlan.objects.filter(application_id=college_id).first()
				if plan:
					plan.status = new_status
					plan.save(update_fields=['status'])

		serializer = ApplicationSerializer(app)
		return success_response('Application status updated.', serializer.data)


# ──────────────────────────────────────────────────────────────────
# Public College Directory Views
# ──────────────────────────────────────────────────────────────────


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


# ──────────────────────────────────────────────────────────────────
# Action Plan Benchmark Views
# ──────────────────────────────────────────────────────────────────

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

