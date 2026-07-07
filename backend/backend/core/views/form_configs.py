from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from ..responses import success_response, error_response
from ..models import College, FormConfiguration, SubmissionHistory, User, CollegeProfile, SelfAssessment, AnnualActionPlan, Application
from .permissions import IsAdminRole
from ..serializers import FormConfigurationSerializer


def compare_nested_dict(old_dict, new_dict, prefix, changes):
	if not old_dict: old_dict = {}
	if not new_dict: new_dict = {}
	all_keys = set(old_dict.keys()) | set(new_dict.keys())
	for k in all_keys:
		old_val = old_dict.get(k)
		new_val = new_dict.get(k)
		path = f"{prefix}.{k}" if prefix else k
		if isinstance(old_val, dict) or isinstance(new_val, dict):
			compare_nested_dict(old_val, new_val, path, changes)
		elif old_val != new_val:
			changes[path] = {'old': old_val, 'new': new_val}


def compare_nested_list(old_list, new_list, prefix, changes):
	if not old_list: old_list = []
	if not new_list: new_list = []
	max_len = max(len(old_list), len(new_list))
	for i in range(max_len):
		old_item = old_list[i] if i < len(old_list) else None
		new_item = new_list[i] if i < len(new_list) else None
		path = f"{prefix}[{i}]"
		if old_item is None:
			for k, new_v in new_item.items():
				if k != 'id':
					changes[f"{path}.{k}"] = {'old': None, 'new': new_v}
		elif new_item is None:
			for k, old_v in old_item.items():
				if k != 'id':
					changes[f"{path}.{k}"] = {'old': old_v, 'new': None}
		else:
			all_keys = set(old_item.keys()) | set(new_item.keys())
			for k in all_keys:
				if k == 'id':
					continue
				old_v = old_item.get(k)
				new_v = new_item.get(k)
				if old_v != new_v:
					changes[f"{path}.{k}"] = {'old': old_v, 'new': new_v}


def compute_form_diff(form_type, old_data, new_data):
	changes = {}
	if not old_data or not new_data:
		return changes

	if form_type == 'profile':
		scalar_fields = [
			'college_name', 'address', 'city', 'pin', 'state', 'website', 
			'established_date', 'affiliated_university', 'location_type', 
			'campus_area', 'built_up_area'
		]
		for field in scalar_fields:
			old_val = old_data.get(field)
			new_val = new_data.get(field)
			if old_val != new_val:
				changes[field] = {'old': old_val, 'new': new_val}

		for field in ['communication', 'staff_positions', 'staff_qualifications', 'student_enrollment']:
			compare_nested_dict(old_data.get(field), new_data.get(field), field, changes)

		for field in ['statutory_recognitions', 'programmes_offered', 'departments', 'student_admissions']:
			compare_nested_list(old_data.get(field), new_data.get(field), field, changes)

	elif form_type in ['assessment', 'action_plan']:
		compare_nested_dict(old_data.get('criteria_data'), new_data.get('criteria_data'), 'criteria_data', changes)

	return changes


class AdminFormConfigurationsView(APIView):
	permission_classes = [IsAuthenticated, IsAdminRole]

	def get(self, request):
		colleges = College.objects.filter(is_active=True).order_by('name')
		data = []
		for college in colleges:
			config, _ = FormConfiguration.objects.get_or_create(college=college)
			principal = User.objects.filter(role=User.Role.PRINCIPAL, college=college).first()
			app = Application.objects.filter(college_user=principal).first() if principal else None
			
			principal_name = 'No Principal'
			if principal:
				name_parts = [principal.first_name, principal.last_name]
				principal_name = " ".join([p for p in name_parts if p]).strip()
				if not principal_name:
					principal_name = principal.email

			data.append({
				'id': college.id,
				'code': college.code,
				'name': college.name,
				'district': college.district or 'Not Specified',
				'principal_name': principal_name,
				'app_status': app.status if app else 'not_started',
				'can_edit_profile': config.can_edit_profile,
				'can_edit_assessment': config.can_edit_assessment,
				'can_edit_action_plan': config.can_edit_action_plan,
			})
		return success_response("Form configurations retrieved successfully.", data)

	def post(self, request, college_id=None):
		if not college_id:
			return error_response("College ID is required.", status_code=status.HTTP_400_BAD_REQUEST)
		try:
			college = College.objects.get(id=college_id, is_active=True)
		except College.DoesNotExist:
			return error_response("College not found.", status_code=status.HTTP_444_NOT_FOUND)

		config, _ = FormConfiguration.objects.get_or_create(college=college)
		
		config.can_edit_profile = request.data.get('can_edit_profile', False)
		config.can_edit_assessment = request.data.get('can_edit_assessment', False)
		config.can_edit_action_plan = request.data.get('can_edit_action_plan', False)
		config.save()

		serializer = FormConfigurationSerializer(config)
		return success_response("Form configurations updated successfully.", serializer.data)
