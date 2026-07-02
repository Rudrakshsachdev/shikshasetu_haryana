from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.utils import timezone
from .models import User, CollegeProfile, SelfAssessment, AnnualActionPlan, CollegeDocument, Application, College


@receiver(post_save, sender=User)
def handle_user_post_save(sender, instance, created, **kwargs):
	"""
	Automatically create Application tracker for Principal users,
	or keep name and college name synchronized.
	"""
	if instance.role == User.Role.PRINCIPAL:
		app, app_created = Application.objects.get_or_create(
			college_user=instance,
			defaults={
				'college_name': instance.college.name if instance.college else '',
				'principal_name': f'{instance.first_name} {instance.last_name}'.strip() or instance.email,
				'status_history': [{
					'status': 'draft',
					'changed_at': timezone.now().isoformat(),
					'changed_by': instance.id,
					'remarks': 'Application created.',
				}],
			}
		)
		if not app_created:
			expected_principal = f'{instance.first_name} {instance.last_name}'.strip() or instance.email
			expected_college = instance.college.name if instance.college else ''
			db_changed = False
			if app.principal_name != expected_principal:
				app.principal_name = expected_principal
				db_changed = True
			if app.college_name != expected_college:
				app.college_name = expected_college
				db_changed = True
			if db_changed:
				app.save(update_fields=['principal_name', 'college_name'])


@receiver(post_save, sender=CollegeProfile)
@receiver(post_save, sender=SelfAssessment)
@receiver(post_save, sender=AnnualActionPlan)
@receiver(post_save, sender=CollegeDocument)
@receiver(post_delete, sender=CollegeDocument)
def trigger_application_sync(sender, instance, **kwargs):
	"""
	Whenever user's profile, self-assessment, annual action plan, or college documents
	are created, modified, or deleted, recalculate application completion state.
	"""
	user = instance.college_user
	if user:
		college = getattr(user, 'college', None)
		if college:
			apps = Application.objects.filter(college_user__college=college)
		else:
			apps = Application.objects.filter(college_user=user)
		for app in apps:
			from .views.permissions import sync_application_completion
			sync_application_completion(app, app.college_user)


@receiver(post_save, sender=College)
def handle_college_post_save(sender, instance, created, **kwargs):
	"""
	If college name/details change, sync them to user's Application,
	and ensure profile/assessment/plan have application_id set.
	"""
	for user in instance.users.filter(role=User.Role.PRINCIPAL):
		app = getattr(user, 'application', None)
		if app and app.college_name != instance.name:
			app.college_name = instance.name
			app.save(update_fields=['college_name'])
		
		profile = getattr(user, 'college_profile', None)
		if profile and not profile.application_id:
			profile.save()
		
		assessment = getattr(user, 'self_assessment', None)
		if assessment and not assessment.application_id:
			assessment.save()
		
		plan = getattr(user, 'annual_action_plan', None)
		if plan and not plan.application_id:
			plan.save()
