from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..models import (
	College, User, CollegeProfile, SelfAssessment, AnnualActionPlan,
	CollegeDocument, Application, MentorAssignment, MentorReview,
)
from .permissions import (
	IsAdminRole,
	IsMentorRole,
	IsAdminOrMentorRole,
	_get_mentor_colleges,
	_is_mentor_for_college,
	_get_application_polymorphic,
)


# ──────────────────────────────────────────────────────────────────
# Mentor Assignment Views (Admin manages assignments)
# ──────────────────────────────────────────────────────────────────

class MentorListView(APIView):
	"""
	GET /api/admin/mentors/
	List all users with the Mentor role (for admin assignment UI).
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		mentors = User.objects.filter(role=User.Role.MENTOR, is_active=True)
		data = []
		for m in mentors:
			assignment_count = MentorAssignment.objects.filter(
				mentor=m, is_active=True
			).count()
			data.append({
				'id': m.id,
				'email': m.email,
				'first_name': m.first_name,
				'last_name': m.last_name,
				'full_name': f'{m.first_name} {m.last_name}'.strip() or m.email,
				'phone_number': m.phone_number,
				'date_joined': m.date_joined.isoformat(),
				'assigned_colleges_count': assignment_count,
			})
		return success_response('Mentors list retrieved.', data)


class MentorAssignmentAdminView(APIView):
	"""
	GET  /api/admin/mentor-assignments/           — List all assignments
	POST /api/admin/mentor-assignments/           — Create a new assignment
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		# Optional filter by mentor_id
		mentor_id = request.query_params.get('mentor_id')
		qs = MentorAssignment.objects.filter(is_active=True).select_related(
			'mentor', 'college', 'assigned_by'
		)
		if mentor_id:
			qs = qs.filter(mentor_id=mentor_id)

		data = []
		for a in qs:
			data.append({
				'id': a.id,
				'mentor_id': a.mentor_id,
				'mentor_email': a.mentor.email,
				'mentor_name': f'{a.mentor.first_name} {a.mentor.last_name}'.strip() or a.mentor.email,
				'college_id': a.college_id,
				'college_name': a.college.name,
				'college_code': a.college.code,
				'college_district': a.college.district or 'Not Specified',
				'assigned_by_email': a.assigned_by.email if a.assigned_by else None,
				'assigned_at': a.assigned_at.isoformat(),
				'notes': a.notes,
			})
		return success_response('Mentor assignments retrieved.', data)

	def post(self, request):
		mentor_id = request.data.get('mentor_id')
		college_id = request.data.get('college_id')
		notes = request.data.get('notes', '')

		if not mentor_id or not college_id:
			return error_response(
				'mentor_id and college_id are required.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		try:
			mentor = User.objects.get(id=mentor_id, role=User.Role.MENTOR)
		except User.DoesNotExist:
			return error_response('Mentor not found.', status_code=status.HTTP_404_NOT_FOUND)

		try:
			college = College.objects.get(id=college_id)
		except College.DoesNotExist:
			return error_response('College not found.', status_code=status.HTTP_404_NOT_FOUND)

		assignment, created = MentorAssignment.objects.get_or_create(
			mentor=mentor,
			college=college,
			defaults={
				'assigned_by': request.user,
				'notes': notes,
				'is_active': True,
			}
		)

		if not created:
			if not assignment.is_active:
				assignment.is_active = True
				assignment.assigned_by = request.user
				assignment.notes = notes
				assignment.save()
				return success_response('Mentor assignment reactivated.', {'id': assignment.id})
			return error_response(
				'This college is already assigned to this mentor.',
				status_code=status.HTTP_400_BAD_REQUEST,
			)

		return success_response('Mentor assignment created.', {'id': assignment.id}, status_code=status.HTTP_201_CREATED)


class MentorAssignmentAdminDetailView(APIView):
	"""
	PUT    /api/admin/mentor-assignments/<id>/  — Update assignment
	DELETE /api/admin/mentor-assignments/<id>/  — Deactivate assignment
	"""
	permission_classes = [IsAuthenticated, IsAdminRole]

	def put(self, request, pk):
		try:
			assignment = MentorAssignment.objects.get(pk=pk)
		except MentorAssignment.DoesNotExist:
			return error_response('Assignment not found.', status_code=status.HTTP_404_NOT_FOUND)

		notes = request.data.get('notes')
		is_active = request.data.get('is_active')

		if notes is not None:
			assignment.notes = notes
		if is_active is not None:
			assignment.is_active = is_active

		assignment.save()
		return success_response('Assignment updated.')

	def delete(self, request, pk):
		try:
			assignment = MentorAssignment.objects.get(pk=pk)
		except MentorAssignment.DoesNotExist:
			return error_response('Assignment not found.', status_code=status.HTTP_404_NOT_FOUND)

		assignment.is_active = False
		assignment.save()
		return success_response('Assignment deactivated.')


# ──────────────────────────────────────────────────────────────────
# Mentor Review Views
# ──────────────────────────────────────────────────────────────────

class MentorReviewView(APIView):
	"""
	GET /api/mentor/review/<college_user_id>/
	    Retrieve existing review for the specified college application.

	PUT /api/mentor/review/<college_user_id>/
	    Create or update the mentor's review for the application.
	"""
	permission_classes = [IsAuthenticated, IsMentorRole]

	def _get_app_and_validate(self, request, college_user_id):
		"""Resolve application and validate mentor access."""
		app = _get_application_polymorphic(college_user_id)
		if not app:
			return None, error_response('Application not found.', status_code=status.HTTP_404_NOT_FOUND)

		# Validate mentor is assigned to this college
		college = app.college_user.college if app.college_user else None
		if not college or not _is_mentor_for_college(request.user, college):
			return None, error_response(
				'You are not assigned to review this college.',
				status_code=status.HTTP_403_FORBIDDEN,
			)
		return app, None

	def get(self, request, college_user_id):
		app, err = self._get_app_and_validate(request, college_user_id)
		if err:
			return err

		review = MentorReview.objects.filter(
			mentor=request.user,
			application=app,
		).first()

		if not review:
			return success_response('No review found.', {
				'exists': False,
				'college_name': app.college_name,
				'application_status': app.status,
			})

		data = {
			'exists': True,
			'id': review.id,
			'status': review.status,
			'status_display': review.get_status_display(),
			'overall_observations': review.overall_observations,
			'recommendations': review.recommendations,
			'overall_rating': review.overall_rating,
			'section_feedback': review.section_feedback,
			'criteria_feedback': review.criteria_feedback,
			'college_name': app.college_name,
			'application_status': app.status,
			'created_at': review.created_at.isoformat(),
			'updated_at': review.updated_at.isoformat(),
		}
		return success_response('Mentor review retrieved.', data)

	def put(self, request, college_user_id):
		app, err = self._get_app_and_validate(request, college_user_id)
		if err:
			return err

		review, created = MentorReview.objects.get_or_create(
			mentor=request.user,
			application=app,
			defaults={'status': MentorReview.ReviewStatus.IN_PROGRESS},
		)

		# Update fields from request
		review_status = request.data.get('status')
		if review_status and review_status in [c[0] for c in MentorReview.ReviewStatus.choices]:
			review.status = review_status

		for field in ['overall_observations', 'recommendations']:
			val = request.data.get(field)
			if val is not None:
				setattr(review, field, val)

		rating = request.data.get('overall_rating')
		if rating is not None:
			try:
				rating = int(rating)
				if 1 <= rating <= 5:
					review.overall_rating = rating
			except (ValueError, TypeError):
				pass

		section_feedback = request.data.get('section_feedback')
		if section_feedback and isinstance(section_feedback, dict):
			# Merge with existing
			existing = review.section_feedback or {}
			existing.update(section_feedback)
			review.section_feedback = existing

		criteria_feedback = request.data.get('criteria_feedback')
		if criteria_feedback and isinstance(criteria_feedback, dict):
			existing = review.criteria_feedback or {}
			existing.update(criteria_feedback)
			review.criteria_feedback = existing

		review.save()

		# Update Application review fields
		app.reviewed_by = request.user
		app.reviewed_at = timezone.now()
		if review.overall_observations:
			app.review_remarks = review.overall_observations
		app.save(update_fields=['reviewed_by', 'reviewed_at', 'review_remarks'])

		action = 'created' if created else 'updated'
		return success_response(f'Mentor review {action} successfully.', {
			'id': review.id,
			'status': review.status,
		})


class MentorReviewHistoryView(APIView):
	"""
	GET /api/mentor/review/<college_user_id>/history/
	    Retrieve all reviews for a specific college application.
	    Accessible by mentors (assigned), admins, and the college principal.
	"""
	permission_classes = [IsAuthenticated]

	def get(self, request, college_user_id):
		app = _get_application_polymorphic(college_user_id)
		if not app:
			return error_response('Application not found.', status_code=status.HTTP_404_NOT_FOUND)

		# Access control: admin, assigned mentor, or the college principal
		user = request.user
		if user.role == User.Role.PRINCIPAL:
			# Principals can only see reviews for their own application
			if app.college_user_id != user.id:
				# Also check if they're from the same institution
				if not (user.college and app.college_user and app.college_user.college_id == user.college_id):
					raise PermissionDenied('You can only view reviews for your own college.')
		elif user.role == User.Role.MENTOR:
			college = app.college_user.college if app.college_user else None
			if not college or not _is_mentor_for_college(user, college):
				raise PermissionDenied('You are not assigned to this college.')
		elif user.role != User.Role.ADMIN:
			raise PermissionDenied('Access denied.')

		reviews = MentorReview.objects.filter(application=app).select_related('mentor')
		data = []
		for r in reviews:
			data.append({
				'id': r.id,
				'mentor_name': f'{r.mentor.first_name} {r.mentor.last_name}'.strip() or r.mentor.email,
				'mentor_email': r.mentor.email,
				'status': r.status,
				'status_display': r.get_status_display(),
				'overall_observations': r.overall_observations,
				'recommendations': r.recommendations,
				'overall_rating': r.overall_rating,
				'section_feedback': r.section_feedback,
				'criteria_feedback': r.criteria_feedback,
				'created_at': r.created_at.isoformat(),
				'updated_at': r.updated_at.isoformat(),
			})

		return success_response('Review history retrieved.', data)


class MentorAssignedCollegesView(APIView):
	"""
	GET /api/mentor/assignments/
	    List all colleges assigned to the current mentor with detailed status.
	"""
	permission_classes = [IsAuthenticated, IsMentorRole]

	def get(self, request):
		assignments = MentorAssignment.objects.filter(
			mentor=request.user,
			is_active=True,
		).select_related('college')

		data = []
		for a in assignments:
			college = a.college
			principal = User.objects.filter(
				role=User.Role.PRINCIPAL,
				college=college,
			).first()

			app = Application.objects.filter(college_user=principal).first() if principal else None
			profile = CollegeProfile.objects.filter(college_user=principal).first() if principal else None
			assessment = SelfAssessment.objects.filter(college_user=principal).first() if principal else None
			action_plan = AnnualActionPlan.objects.filter(college_user=principal).first() if principal else None

			review = MentorReview.objects.filter(
				mentor=request.user,
				application=app,
			).first() if app else None

			data.append({
				'assignment_id': a.id,
				'college_id': college.id,
				'college_code': college.code,
				'college_name': college.name,
				'district': college.district or 'Not Specified',
				'college_type': college.get_college_type_display() if college.college_type else '',
				'naac_grade': college.naac_grade or '',
				'principal_name': f'{principal.first_name} {principal.last_name}'.strip() if principal else 'N/A',
				'principal_email': principal.email if principal else 'N/A',
				'college_user_id': principal.id if principal else None,
				'application_status': app.status if app else 'not_started',
				'profile_status': profile.status if profile else 'not_started',
				'assessment_status': assessment.status if assessment else 'not_started',
				'action_plan_status': action_plan.status if action_plan else 'not_started',
				'review_status': review.get_status_display() if review else 'Not Started',
				'assigned_at': a.assigned_at.isoformat(),
				'notes': a.notes,
			})

		return success_response('Assigned colleges retrieved.', data)
