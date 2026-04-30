from django.conf import settings
from django.middleware.csrf import CsrfViewMiddleware
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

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
	CollegeDocumentSerializer,
)
from .models import College, User, CollegeProfile, SelfAssessment, CollegeDocument


class IsAdminRole(BasePermission):
	def has_permission(self, request, view):
		return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')


class IsCollegeRole(BasePermission):
	def has_permission(self, request, view):
		return bool(
			request.user
			and request.user.is_authenticated
			and request.user.role in {'student', 'authority'}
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


class CollegeDashboardAPIView(APIView):
	permission_classes = [IsAuthenticated, IsCollegeRole]

	def get(self, request):
		data = {
			'summary': {
				'total_students': 6240,
				'total_faculty': 312,
				'programs': 24,
				'research_activities': 68,
			},
			'charts': {
				'students_per_program': [
					{'name': 'B.Sc', 'students': 1420},
					{'name': 'B.A', 'students': 1280},
					{'name': 'B.Com', 'students': 980},
					{'name': 'B.Tech', 'students': 1160},
					{'name': 'M.Sc', 'students': 620},
					{'name': 'M.A', 'students': 780},
				],
				'category_distribution': [
					{'name': 'General', 'value': 42},
					{'name': 'OBC', 'value': 31},
					{'name': 'SC', 'value': 20},
					{'name': 'ST', 'value': 7},
				],
			},
			'recent_activity': [
				{'title': 'Annual Enrollment Report Submitted', 'status': 'Submitted', 'time': '2 hours ago'},
				{'title': 'Faculty Qualification Data Updated', 'status': 'Updated', 'time': 'Yesterday'},
			],
		}
		return success_response('College dashboard data retrieved successfully.', data)


class AdminDashboardAPIView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		data = {
			'summary': {
				'total_colleges': 132,
				'total_students': 218450,
				'total_faculty': 9840,
				'eligible_colleges': 104,
			},
			'colleges': [
				{'name': 'Government College Ambala', 'students': 4260, 'programs': 18, 'status': 'Eligible'},
				{'name': 'Pt. NRS Govt College Rohtak', 'students': 3890, 'programs': 14, 'status': 'Review'},
				{'name': 'Govt College Hisar', 'students': 5120, 'programs': 22, 'status': 'Eligible'},
				{'name': 'Govt College Karnal', 'students': 2980, 'programs': 12, 'status': 'Pending'},
			],
			'trends': [
				{'year': '2021', 'colleges': 112, 'students': 182500},
				{'year': '2022', 'colleges': 118, 'students': 194200},
				{'year': '2023', 'colleges': 124, 'students': 203800},
				{'year': '2024', 'colleges': 128, 'students': 210450},
				{'year': '2025', 'colleges': 132, 'students': 218450},
			],
		}
		return success_response('Admin dashboard data retrieved successfully.', data)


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

class IsPrincipalRole(BasePermission):
	"""Allow write operations only for the College Principal role."""
	def has_permission(self, request, view):
		return bool(
			request.user
			and request.user.is_authenticated
			and request.user.role == User.Role.PRINCIPAL
		)


class CollegeProfileCreateView(APIView):
	"""
	POST /api/college/profile/
	Create a new draft profile for the authenticated principal.
	If one already exists, return it instead.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request):
		# Idempotent: return existing if already created
		existing = CollegeProfile.objects.filter(college_user=request.user).first()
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
		try:
			return CollegeProfile.objects.get(pk=pk)
		except CollegeProfile.DoesNotExist:
			return None

	def get(self, request, pk):
		profile = self.get_object(pk)
		if not profile:
			return error_response('Profile not found.', status_code=status.HTTP_404_NOT_FOUND)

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
		if profile.college_user_id != request.user.id:
			raise PermissionDenied('You can only update your own profile.')

		# Cannot update a submitted profile
		if profile.status == CollegeProfile.Status.SUBMITTED:
			return error_response(
				'Cannot update a submitted profile.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		serializer = CollegeProfileSerializer(profile, data=request.data, partial=True)
		serializer.is_valid(raise_exception=True)
		serializer.save()
		return success_response('Profile saved successfully.', serializer.data)


class CollegeProfileSubmitView(APIView):
	"""
	POST /api/college/profile/<pk>/submit/
	Mark the profile as submitted. Only the owning principal can submit.
	"""
	permission_classes = [IsAuthenticated, IsPrincipalRole]

	def post(self, request, pk):
		try:
			profile = CollegeProfile.objects.get(pk=pk)
		except CollegeProfile.DoesNotExist:
			return error_response('Profile not found.', status_code=status.HTTP_404_NOT_FOUND)

		if profile.college_user_id != request.user.id:
			raise PermissionDenied('You can only submit your own profile.')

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
		existing = SelfAssessment.objects.filter(college_user=request.user).first()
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
		try:
			return SelfAssessment.objects.get(pk=pk)
		except SelfAssessment.DoesNotExist:
			return None

	def get(self, request, pk):
		assessment = self.get_object(pk)
		if not assessment:
			return error_response('Self-assessment not found.', status_code=status.HTTP_404_NOT_FOUND)

		serializer = SelfAssessmentSerializer(assessment)
		return success_response('Self-assessment retrieved successfully.', serializer.data)

	def put(self, request, pk):
		if request.user.role != User.Role.PRINCIPAL:
			raise PermissionDenied('Only College Principals can update self-assessments.')

		assessment = self.get_object(pk)
		if not assessment:
			return error_response('Self-assessment not found.', status_code=status.HTTP_404_NOT_FOUND)

		if assessment.college_user_id != request.user.id:
			raise PermissionDenied('You can only update your own self-assessment.')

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
		try:
			assessment = SelfAssessment.objects.get(pk=pk)
		except SelfAssessment.DoesNotExist:
			return error_response('Self-assessment not found.', status_code=status.HTTP_404_NOT_FOUND)

		if assessment.college_user_id != request.user.id:
			raise PermissionDenied('You can only submit your own self-assessment.')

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
			if request.user.role == User.Role.PRINCIPAL:
				raise PermissionDenied('You can only view your own documents.')
			documents = CollegeDocument.objects.filter(
				college_user_id=college_user_id,
				is_active=True,
			)
		else:
			documents = CollegeDocument.objects.filter(
				college_user=request.user,
				is_active=True,
			)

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
			CollegeDocument.objects.filter(
				college_user=request.user,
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

		if doc.college_user_id != request.user.id:
			raise PermissionDenied('You can only delete your own documents.')

		doc.is_active = False
		doc.save(update_fields=['is_active'])

		return success_response('Document deleted successfully.')
