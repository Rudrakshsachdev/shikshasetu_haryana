from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from ..responses import success_response, error_response
from ..serializers import ApplicationSerializer
from ..models import User, CollegeProfile, SelfAssessment, AnnualActionPlan, Application
from .permissions import IsPrincipalRole, _institution_queryset, _get_application_polymorphic, sync_application_completion, _is_mentor_for_college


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
			app = Application.objects.filter(college_user=user).first()
		if not app:
			return error_response('Application record not found.', status_code=status.HTTP_404_NOT_FOUND)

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

		# Mentor access control check
		if request.user.role == User.Role.MENTOR:
			college = app.college_user.college if app.college_user else None
			if not college or not _is_mentor_for_college(request.user, college):
				raise PermissionDenied('You are not assigned to review this college.')
		elif request.user.role != User.Role.ADMIN:
			raise PermissionDenied('Access denied.')

		serializer = ApplicationSerializer(app)
		return success_response('Application status retrieved.', serializer.data)

	def put(self, request, college_id):
		if request.user.role not in [User.Role.ADMIN, User.Role.MENTOR]:
			raise PermissionDenied('Only admin/committee can update application status.')

		app = _get_application_polymorphic(college_id)
		if not app:
			return error_response('Application not found.', status_code=status.HTTP_404_NOT_FOUND)

		# Mentor access control check
		if request.user.role == User.Role.MENTOR:
			college = app.college_user.college if app.college_user else None
			if not college or not _is_mentor_for_college(request.user, college):
				raise PermissionDenied('You are not assigned to review this college.')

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
