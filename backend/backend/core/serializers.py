"""
This module defines serializers for a Django REST Framework application that manages user registration, authentication, and profile information. The `CollegeSerializer` is a simple serializer for the College model, while the `UserProfileSerializer` provides a detailed representation of the User model, including related college information. The `UserRegistrationSerializer` handles the validation and creation of new user accounts, ensuring that passwords meet specific criteria and that email addresses are unique. The `LoginSerializer` validates user credentials during the login process, authenticating users and ensuring their accounts are active before allowing access.
"""

import re

from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import serializers

from .models import (
	College, User,
	CollegeProfile, StatutoryRecognition, ProgrammeOffered,
	Department, StudentAdmission,
	SelfAssessment,
	AnnualActionPlan,
	CollegeDocument,
	Application,
	ActionPlanBenchmark,
	NewsNotice,
	Event,
	Download,
	HeroSectionConfig,
	FormConfiguration,
	SubmissionHistory,
)


class CollegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = College
        fields = ('id', 'name', 'code')


class PublicCollegeListSerializer(serializers.ModelSerializer):
    """Summary serializer for the public college explorer listing."""
    extra_courses_count = serializers.SerializerMethodField()

    class Meta:
        model = College
        fields = (
            'id', 'name', 'code', 'district', 'college_type',
            'affiliated_university', 'naac_grade', 'courses',
            'extra_courses_count', 'infrastructure',
            'is_model_sanskriti', 'is_verified',
        )

    def get_extra_courses_count(self, obj):
        courses = obj.courses or []
        return max(0, len(courses) - 3)


class PublicCollegeDetailSerializer(serializers.ModelSerializer):
    """Full detail serializer for individual college profile view."""

    class Meta:
        model = College
        fields = (
            'id', 'name', 'code', 'district', 'college_type',
            'affiliated_university', 'naac_grade', 'courses',
            'infrastructure', 'is_model_sanskriti', 'is_verified',
            'website', 'established_year', 'description',
            'created_at', 'updated_at',
        )


class UserProfileSerializer(serializers.ModelSerializer):
    college = CollegeSerializer(read_only=True)

    class Meta:
        model = User
        fields = (
            'id',
            'email',
            'first_name',
            'last_name',
            'phone_number',
            'role',
            'college',
            'date_joined',
        )


class UserRegistrationSerializer(serializers.ModelSerializer):
    phone_number = serializers.CharField(required=False, allow_blank=True)
    confirm_password = serializers.CharField(write_only=True, min_length=8)
    college = serializers.PrimaryKeyRelatedField(
        queryset=College.objects.filter(is_active=True),
        required=False,
        allow_null=True
    )
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=User.Role.choices, required=True)

    class Meta:
        model = User
        fields = (
            'email',
            'password',
            'confirm_password',
            'phone_number',
            'college',
            'role',
            'first_name',
            'last_name',
        )

    def validate_email(self, value):
        normalized_email = value.strip().lower()
        if User.objects.filter(email__iexact=normalized_email).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized_email

    def validate_phone_number(self, value):
        cleaned_value = re.sub(r'[\s\-()]+', '', value)
        if cleaned_value.startswith('00'):
            cleaned_value = f'+{cleaned_value[2:]}'
        if not re.fullmatch(r'^\+?[1-9]\d{9,14}$', cleaned_value):
            raise serializers.ValidationError('Enter a valid phone number.')
        return cleaned_value

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as error:
            raise serializers.ValidationError(list(error.messages)) from error

        if len(value) < 10:
            raise serializers.ValidationError('Password must be at least 10 characters long.')
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError('Password must contain at least one uppercase letter.')
        if not re.search(r'[a-z]', value):
            raise serializers.ValidationError('Password must contain at least one lowercase letter.')
        if not re.search(r'\d', value):
            raise serializers.ValidationError('Password must contain at least one digit.')
        if not re.search(r'[^A-Za-z0-9]', value):
            raise serializers.ValidationError('Password must contain at least one special character.')
        return value

    def validate(self, attrs):
        role = attrs.get('role')
        college = attrs.get('college')

        if role == User.Role.ADMIN:
            if college is not None:
                raise serializers.ValidationError({'college': 'Admins cannot select an institution.'})
        elif role == User.Role.MENTOR:
            if college is not None:
                raise serializers.ValidationError({'college': 'Mentors cannot select an institution during registration.'})
        elif role == User.Role.PRINCIPAL:
            if college is None:
                raise serializers.ValidationError({'college': 'College Principals must select an institution.'})

        if attrs['password'] != self.initial_data.get('confirm_password'):
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        validated_data.pop('confirm_password', None)
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password')
        request = self.context.get('request')

        user = authenticate(request=request, username=email, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email or password.')
        if not user.is_active:
            raise serializers.ValidationError('This account is disabled.')

        attrs['user'] = user
        attrs['email'] = email
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        normalized_email = value.strip().lower()
        # Silently accept all emails for security (no email enumeration)
        return normalized_email


class ResetPasswordSerializer(serializers.Serializer):
    uid = serializers.CharField(required=True)
    token = serializers.CharField(required=True)
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as error:
            raise serializers.ValidationError(list(error.messages)) from error

        if len(value) < 10:
            raise serializers.ValidationError('Password must be at least 10 characters long.')
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError('Password must contain at least one uppercase letter.')
        if not re.search(r'[a-z]', value):
            raise serializers.ValidationError('Password must contain at least one lowercase letter.')
        if not re.search(r'\d', value):
            raise serializers.ValidationError('Password must contain at least one digit.')
        if not re.search(r'[^A-Za-z0-9]', value):
            raise serializers.ValidationError('Password must contain at least one special character.')
        return value

    def validate(self, attrs):
        if attrs['password'] != self.initial_data.get('confirm_password'):
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs


# ──────────────────────────────────────────────────────────────────
# College Profile (Annexure I) Serializers
# ──────────────────────────────────────────────────────────────────

class StatutoryRecognitionSerializer(serializers.ModelSerializer):
	class Meta:
		model = StatutoryRecognition
		fields = (
			'id', 'sr_no', 'authority', 'recognition_details',
			'institution', 'programme', 'date', 'validity', 'remarks',
		)


class ProgrammeOfferedSerializer(serializers.ModelSerializer):
	class Meta:
		model = ProgrammeOffered
		fields = (
			'id', 'sr_no', 'programme_level', 'programme_name',
			'duration', 'entry_qualification', 'medium_of_instruction',
			'sanctioned_strength', 'students_admitted',
		)


class DepartmentSerializer(serializers.ModelSerializer):
	class Meta:
		model = Department
		fields = (
			'id', 'faculty', 'department_name',
			'has_ug', 'has_pg', 'has_research',
		)


class StudentAdmissionSerializer(serializers.ModelSerializer):
	class Meta:
		model = StudentAdmission
		fields = ('id', 'year', 'sc', 'st', 'obc', 'general', 'others')


class CollegeProfileSerializer(serializers.ModelSerializer):
	"""
	Main serializer for Annexure I.  Handles nested create / update of
	child records (recognitions, programmes, departments, admissions).
	"""

	statutory_recognitions = StatutoryRecognitionSerializer(many=True, required=False)
	programmes_offered = ProgrammeOfferedSerializer(many=True, required=False)
	departments = DepartmentSerializer(many=True, required=False)
	student_admissions = StudentAdmissionSerializer(many=True, required=False)

	class Meta:
		model = CollegeProfile
		fields = (
			'id',
			# meta
			'college_user', 'status', 'last_saved', 'submitted_at',
			'created_at', 'updated_at',
			# basic info
			'college_name', 'address', 'city', 'pin', 'state', 'website',
			# communication
			'communication',
			# institutional
			'established_date', 'affiliated_university',
			# location
			'location_type', 'campus_area', 'built_up_area',
			# staff
			'staff_positions', 'staff_qualifications',
			# enrollment
			'student_enrollment',
			'application_id',
			# nested
			'statutory_recognitions', 'programmes_offered',
			'departments', 'student_admissions',
		)
		read_only_fields = ('id', 'college_user', 'status', 'last_saved',
						    'submitted_at', 'created_at', 'updated_at', 'application_id')

	def to_internal_value(self, data):
		# Handle empty strings for Date and Decimal fields sent by frontend
		mutable_data = data.copy() if hasattr(data, 'copy') else dict(data)
		
		for field in ['established_date', 'campus_area', 'built_up_area']:
			if field in mutable_data and mutable_data[field] == "":
				mutable_data[field] = None

		for field in ['campus_area', 'built_up_area']:
			if field in mutable_data and mutable_data[field] is not None and mutable_data[field] != "":
				try:
					rounded_val = round(float(mutable_data[field]), 2)
					mutable_data[field] = str(rounded_val)
				except (ValueError, TypeError):
					pass
				
		if 'statutory_recognitions' in mutable_data and isinstance(mutable_data['statutory_recognitions'], list):
			for item in mutable_data['statutory_recognitions']:
				if isinstance(item, dict):
					if item.get('date') == "":
						item['date'] = None
					if item.get('sr_no') == "" or item.get('sr_no') is None:
						item['sr_no'] = 1
					
		if 'programmes_offered' in mutable_data and isinstance(mutable_data['programmes_offered'], list):
			for item in mutable_data['programmes_offered']:
				if isinstance(item, dict):
					if item.get('sanctioned_strength') == "":
						item['sanctioned_strength'] = None
					if item.get('students_admitted') == "":
						item['students_admitted'] = None
					if item.get('sr_no') == "" or item.get('sr_no') is None:
						item['sr_no'] = 1
						
		if 'departments' in mutable_data and isinstance(mutable_data['departments'], list):
			for item in mutable_data['departments']:
				if isinstance(item, dict):
					for field in ['has_ug', 'has_pg', 'has_research']:
						val = item.get(field)
						if val == "" or val is None:
							item[field] = False
						elif isinstance(val, str):
							item[field] = val.lower() == 'true'

		if 'student_admissions' in mutable_data and isinstance(mutable_data['student_admissions'], list):
			for item in mutable_data['student_admissions']:
				if isinstance(item, dict):
					for field in ['sc', 'st', 'obc', 'general', 'others']:
						val = item.get(field)
						if not isinstance(val, dict):
							item[field] = {}

		# Sanitize main level JSONFields
		for field in ['communication', 'staff_positions', 'staff_qualifications', 'student_enrollment']:
			if field in mutable_data:
				val = mutable_data[field]
				if val == "" or val is None or not isinstance(val, dict):
					mutable_data[field] = {}
						
		return super().to_internal_value(mutable_data)

	# ── Helpers ──

	def _sync_children(self, profile, child_model, child_serializer_cls, items_data):
		"""
		Replace-all strategy: delete existing children and bulk-create
		from the incoming payload.  Simple and reliable for form-style
		data where the entire list is sent on every save.
		"""
		child_model.objects.filter(profile=profile).delete()
		children = []
		for item in items_data:
			item.pop('id', None)  # ignore client-side IDs
			children.append(child_model(profile=profile, **item))
		if children:
			child_model.objects.bulk_create(children)

	# ── Create ──

	@transaction.atomic
	def create(self, validated_data):
		recognitions = validated_data.pop('statutory_recognitions', [])
		programmes = validated_data.pop('programmes_offered', [])
		departments = validated_data.pop('departments', [])
		admissions = validated_data.pop('student_admissions', [])

		profile = CollegeProfile.objects.create(**validated_data)

		self._sync_children(profile, StatutoryRecognition, StatutoryRecognitionSerializer, recognitions)
		self._sync_children(profile, ProgrammeOffered, ProgrammeOfferedSerializer, programmes)
		self._sync_children(profile, Department, DepartmentSerializer, departments)
		self._sync_children(profile, StudentAdmission, StudentAdmissionSerializer, admissions)

		# Explicitly trigger completion sync after nested child models are populated
		user = profile.college_user
		if user:
			college = getattr(user, 'college', None)
			if college:
				apps = Application.objects.filter(college_user__college=college)
			else:
				apps = Application.objects.filter(college_user=user)
			for app in apps:
				from .views.permissions import sync_application_completion
				sync_application_completion(app, app.college_user)

		return profile

	# ── Update ──

	@transaction.atomic
	def update(self, instance, validated_data):
		recognitions = validated_data.pop('statutory_recognitions', None)
		programmes = validated_data.pop('programmes_offered', None)
		departments = validated_data.pop('departments', None)
		admissions = validated_data.pop('student_admissions', None)

		# Update scalar fields
		for attr, value in validated_data.items():
			setattr(instance, attr, value)
		instance.save()

		# Sync children only if provided
		if recognitions is not None:
			self._sync_children(instance, StatutoryRecognition, StatutoryRecognitionSerializer, recognitions)
		if programmes is not None:
			self._sync_children(instance, ProgrammeOffered, ProgrammeOfferedSerializer, programmes)
		if departments is not None:
			self._sync_children(instance, Department, DepartmentSerializer, departments)
		if admissions is not None:
			self._sync_children(instance, StudentAdmission, StudentAdmissionSerializer, admissions)

		# Explicitly trigger completion sync after nested child models are updated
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

		return instance


# ──────────────────────────────────────────────────────────────────
# Self-Assessment (Annexure II) Serializer
# ──────────────────────────────────────────────────────────────────

class SelfAssessmentSerializer(serializers.ModelSerializer):
	"""
	Serializer for the Self-Assessment sheet (Annexure II).
	criteria_data is a flat JSONField — the frontend owns the shape.
	"""
	scores = serializers.SerializerMethodField()

	class Meta:
		model = SelfAssessment
		fields = (
			'id',
			'college_user', 'status', 'last_saved', 'submitted_at',
			'created_at', 'updated_at',
			'criteria_data',
			'application_id',
			'scores',
		)
		read_only_fields = (
			'id', 'college_user', 'status', 'last_saved',
			'submitted_at', 'created_at', 'updated_at', 'application_id',
			'scores',
		)

	def get_scores(self, obj):
		return obj.calculate_scores()

	def to_internal_value(self, data):
		mutable_data = data.copy() if hasattr(data, 'copy') else dict(data)
		if 'criteria_data' in mutable_data:
			val = mutable_data['criteria_data']
			if val == "" or val is None or not isinstance(val, dict):
				mutable_data['criteria_data'] = {}
		return super().to_internal_value(mutable_data)



# ──────────────────────────────────────────────────────────────────
# Annual Action Plan (Annexure III) Serializer
# ──────────────────────────────────────────────────────────────────

class AnnualActionPlanSerializer(serializers.ModelSerializer):
	"""
	Serializer for the Annual Action Plan (Annexure III).
	criteria_data is a flat JSONField — the frontend owns the shape.
	"""

	class Meta:
		model = AnnualActionPlan
		fields = (
			'id',
			'college_user', 'status', 'last_saved', 'submitted_at',
			'created_at', 'updated_at',
			'criteria_data',
			'application_id',
		)
		read_only_fields = (
			'id', 'college_user', 'status', 'last_saved',
			'submitted_at', 'created_at', 'updated_at', 'application_id',
		)

	def to_internal_value(self, data):
		mutable_data = data.copy() if hasattr(data, 'copy') else dict(data)
		if 'criteria_data' in mutable_data:
			val = mutable_data['criteria_data']
			if val == "" or val is None or not isinstance(val, dict):
				mutable_data['criteria_data'] = {}
		return super().to_internal_value(mutable_data)


# ──────────────────────────────────────────────────────────────────
# College Documents Serializer
# ──────────────────────────────────────────────────────────────────

class CollegeDocumentSerializer(serializers.ModelSerializer):
	"""
	Serializer for CollegeDocument.
	Read-only computed fields (criteria_ref, file_size_display) are added
	so the frontend never has to recompute them.
	"""
	criteria_ref      = serializers.CharField(read_only=True)
	file_size_display = serializers.CharField(read_only=True)

	class Meta:
		model = CollegeDocument
		fields = (
			'id',
			'college_user',
			'document_type',
			'original_name',
			'cloudinary_url',
			'cloudinary_public_id',
			'file_size',
			'file_size_display',
			'file_format',
			'is_active',
			'criteria_ref',
			'uploaded_at',
			'updated_at',
		)
		read_only_fields = (
			'id', 'college_user', 'is_active',
			'criteria_ref', 'file_size_display',
			'uploaded_at', 'updated_at',
		)

	def validate_document_type(self, value):
		valid = [c[0] for c in CollegeDocument.DocumentType.choices]
		if value not in valid:
			raise serializers.ValidationError(
				f'Invalid document_type. Must be one of: {", ".join(valid)}'
			)
		return value

	def validate_file_size(self, value):
		max_bytes = 5 * 1024 * 1024  # 5 MB
		if value > max_bytes:
			raise serializers.ValidationError('File size must not exceed 5 MB.')
		return value


# ──────────────────────────────────────────────────────────────────
# Application Tracker Serializer
# ──────────────────────────────────────────────────────────────────

class ApplicationSerializer(serializers.ModelSerializer):
	application_id = serializers.CharField(read_only=True)
	college_profile_id = serializers.SerializerMethodField()
	self_assessment_id = serializers.SerializerMethodField()
	annual_action_plan_id = serializers.SerializerMethodField()
	college_code = serializers.SerializerMethodField()
	submitted_at = serializers.SerializerMethodField()
	district = serializers.SerializerMethodField()
	status_history = serializers.SerializerMethodField()

	class Meta:
		model = Application
		fields = (
			'id', 'college_user', 'college_name', 'principal_name',
			'status', 'status_history',
			'section_completion', 'overall_completion', 'can_submit',
			'submitted_at', 'last_updated',
			'review_remarks', 'reviewed_by', 'reviewed_at',
			'declaration_accepted', 'declaration_accepted_at',
			'application_id',
			'created_at', 'updated_at',
			'college_profile_id', 'self_assessment_id', 'annual_action_plan_id',
			'college_code', 'district',
		)
		read_only_fields = (
			'id', 'college_user', 'application_id',
			'overall_completion', 'can_submit',
			'status_history', 'submitted_at',
			'reviewed_by', 'reviewed_at',
			'created_at', 'updated_at', 'last_updated',
			'district',
		)

	def get_status_history(self, obj):
		history = obj.status_history or []
		user_ids = set()
		for h in history:
			if h.get('changed_by'):
				user_ids.add(h.get('changed_by'))
		
		user_map = {}
		if user_ids:
			from django.contrib.auth import get_user_model
			User = get_user_model()
			users = User.objects.filter(id__in=user_ids)
			for u in users:
				name = f"{u.first_name} {u.last_name}".strip()
				if not name:
					name = u.email
				user_map[u.id] = name
		
		updated_history = []
		last_status = None
		last_remarks = None
		for h in history:
			h_copy = dict(h)
			status = h_copy.get('status')
			remarks = h_copy.get('remarks')
			
			# Filter out consecutive duplicate entries with identical status and remarks
			if status == last_status and remarks == last_remarks:
				continue
				
			last_status = status
			last_remarks = remarks
			
			user_id = h_copy.get('changed_by')
			h_copy['changed_by_name'] = user_map.get(user_id) if user_id else 'System'
			updated_history.append(h_copy)
			
		return updated_history

	def get_college_profile_id(self, obj):
		if obj.college_user and obj.college_user.college:
			profile = CollegeProfile.objects.filter(college_user__college=obj.college_user.college).first()
			if profile:
				return profile.display_application_id
		profile = getattr(obj.college_user, 'college_profile', None) if obj.college_user else None
		if profile:
			return profile.display_application_id
		return None

	def get_self_assessment_id(self, obj):
		if obj.college_user and obj.college_user.college:
			assessment = SelfAssessment.objects.filter(college_user__college=obj.college_user.college).first()
			if assessment:
				return assessment.display_application_id
		assessment = getattr(obj.college_user, 'self_assessment', None) if obj.college_user else None
		if assessment:
			return assessment.display_application_id
		return None

	def get_annual_action_plan_id(self, obj):
		if obj.college_user and obj.college_user.college:
			plan = AnnualActionPlan.objects.filter(college_user__college=obj.college_user.college).first()
			if plan:
				return plan.display_application_id
		plan = getattr(obj.college_user, 'annual_action_plan', None) if obj.college_user else None
		if plan:
			return plan.display_application_id
		return None

	def get_college_code(self, obj):
		if obj.college_user and hasattr(obj.college_user, 'college') and obj.college_user.college:
			return obj.college_user.college.code
		return ""

	def get_district(self, obj):
		if obj.college_user and hasattr(obj.college_user, 'college') and obj.college_user.college:
			return obj.college_user.college.district or "Not Specified"
		return "Not Specified"

	def get_submitted_at(self, obj):
		if obj.submitted_at:
			return obj.submitted_at.isoformat()
		
		# Fallback to profile
		profile = getattr(obj.college_user, 'college_profile', None) if obj.college_user else None
		if profile and profile.submitted_at:
			return profile.submitted_at.isoformat()
		
		# Fallback to assessment
		assessment = getattr(obj.college_user, 'self_assessment', None) if obj.college_user else None
		if assessment and assessment.submitted_at:
			return assessment.submitted_at.isoformat()

		# Fallback to annual action plan
		plan = getattr(obj.college_user, 'annual_action_plan', None) if obj.college_user else None
		if plan and plan.submitted_at:
			return plan.submitted_at.isoformat()
		
		# Fallback to created/updated if status is not draft/not_started
		if obj.status not in ['draft', 'not_started']:
			fallback_date = obj.updated_at or obj.created_at
			if fallback_date:
				return fallback_date.isoformat()
				
		return None



# ──────────────────────────────────────────────────────────────────
# Action Plan Benchmark Serializer
# ──────────────────────────────────────────────────────────────────

class ActionPlanBenchmarkSerializer(serializers.ModelSerializer):
	class Meta:
		model = ActionPlanBenchmark
		fields = [
			'criteria_id',
			'label',
			'benchmark_value',
			'benchmark_type',
			'benchmark_display',
			'unit',
			'helper_text',
			'is_ratio',
		]


# ──────────────────────────────────────────────────────────────────
# News & Notices Serializer
# ──────────────────────────────────────────────────────────────────

class NewsNoticeSerializer(serializers.ModelSerializer):
	class Meta:
		model = NewsNotice
		fields = (
			'id',
			'notice_id',
			'title',
			'category',
			'badge_text',
			'excerpt',
			'content',
			'publish_date',
			'expiry_date',
			'is_published',
			'is_pinned',
			'attachment_name',
			'cloudinary_url',
			'cloudinary_public_id',
			'external_link',
			'created_at',
			'updated_at',
		)
		read_only_fields = ('id', 'notice_id', 'created_at', 'updated_at')


class EventSerializer(serializers.ModelSerializer):
	class Meta:
		model = Event
		fields = (
			'id',
			'event_id',
			'title',
			'description',
			'start_date',
			'end_date',
			'banner_name',
			'banner_cloudinary_url',
			'banner_cloudinary_public_id',
			'location',
			'organizer',
			'registration_link',
			'external_link',
			'is_published',
			'is_pinned',
			'created_at',
			'updated_at',
		)
		read_only_fields = ('id', 'event_id', 'created_at', 'updated_at')


class DownloadSerializer(serializers.ModelSerializer):
	class Meta:
		model = Download
		fields = (
			'id',
			'download_id',
			'title',
			'description',
			'category',
			'version',
			'file_name',
			'cloudinary_url',
			'cloudinary_public_id',
			'external_url',
			'download_count',
			'is_published',
			'is_featured',
			'created_at',
			'updated_at',
		)
		read_only_fields = ('id', 'download_id', 'download_count', 'created_at', 'updated_at')


class HeroSectionConfigSerializer(serializers.ModelSerializer):
	class Meta:
		model = HeroSectionConfig
		fields = (
			'id',
			'heading',
			'subheading',
			'description',
			'brand_seal_cloudinary_url',
			'brand_seal_cloudinary_public_id',
			'cta_register_text',
			'cta_login_text',
			'cta_manual_text',
			'created_at',
			'updated_at',
		)
		read_only_fields = ('id', 'created_at', 'updated_at')


class FormConfigurationSerializer(serializers.ModelSerializer):
	class Meta:
		model = FormConfiguration
		fields = ('id', 'college', 'can_edit_profile', 'can_edit_assessment', 'can_edit_action_plan', 'updated_at')
		read_only_fields = ('id', 'college', 'updated_at')



