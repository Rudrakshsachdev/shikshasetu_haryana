from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .forms import UserChangeForm, UserCreationForm
from .models import (
	College, User, CollegeProfile, StatutoryRecognition,
	ProgrammeOffered, Department, StudentAdmission,
	SelfAssessment, CollegeDocument, Application,
	ActionPlanBenchmark,
)


@admin.register(College)
class CollegeAdmin(admin.ModelAdmin):
	list_display = ('name', 'code', 'district', 'college_type', 'naac_grade', 'is_active', 'is_verified', 'is_model_sanskriti', 'sort_order')
	list_filter = ('is_active', 'college_type', 'naac_grade', 'district', 'is_model_sanskriti', 'is_verified')
	search_fields = ('name', 'code', 'district')
	ordering = ('sort_order', 'name')
	list_editable = ('is_active', 'is_verified', 'is_model_sanskriti')
	list_per_page = 50


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
	model = User
	form = UserChangeForm
	add_form = UserCreationForm
	list_display = ('email', 'first_name', 'last_name', 'college', 'phone_number', 'role', 'is_staff', 'is_active')
	list_filter = ('is_staff', 'is_active', 'role', 'college')
	search_fields = ('email', 'first_name', 'last_name', 'phone_number')
	ordering = ('email',)
	readonly_fields = ('date_joined', 'last_login')

	fieldsets = (
		(None, {'fields': ('email', 'password')}),
		('Personal info', {'fields': ('first_name', 'last_name', 'phone_number', 'college', 'role')}),
		('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
		('Important dates', {'fields': ('last_login', 'date_joined')}),
	)

	add_fieldsets = (
		(
			None,
			{
				'classes': ('wide',),
				'fields': ('email', 'phone_number', 'college', 'role', 'password1', 'password2'),
			},
		),
	)


class StatutoryRecognitionInline(admin.TabularInline):
	model = StatutoryRecognition
	extra = 0


class ProgrammeOfferedInline(admin.TabularInline):
	model = ProgrammeOffered
	extra = 0


class DepartmentInline(admin.TabularInline):
	model = Department
	extra = 0


class StudentAdmissionInline(admin.TabularInline):
	model = StudentAdmission
	extra = 0


@admin.register(CollegeProfile)
class CollegeProfileAdmin(admin.ModelAdmin):
	list_display = ('college_name', 'college_user', 'status', 'application_id', 'updated_at')
	list_filter = ('status',)
	search_fields = ('college_name', 'college_user__email', 'application_id')
	readonly_fields = ('application_id', 'created_at', 'updated_at', 'last_saved')
	inlines = [StatutoryRecognitionInline, ProgrammeOfferedInline, DepartmentInline, StudentAdmissionInline]


@admin.register(SelfAssessment)
class SelfAssessmentAdmin(admin.ModelAdmin):
	list_display = ('__str__', 'college_user', 'status', 'application_id', 'updated_at')
	list_filter = ('status',)
	search_fields = ('college_user__email', 'application_id')
	readonly_fields = ('application_id', 'created_at', 'updated_at', 'last_saved')


@admin.register(CollegeDocument)
class CollegeDocumentAdmin(admin.ModelAdmin):
	list_display = ('college_user', 'document_type', 'original_name', 'file_size_display', 'is_active', 'uploaded_at')
	list_filter = ('document_type', 'is_active', 'file_format')
	search_fields = ('college_user__email', 'original_name')
	readonly_fields = ('uploaded_at', 'updated_at')
	list_per_page = 50


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
	list_display = ('college_name', 'principal_name', 'status', 'overall_completion', 'can_submit', 'submitted_at', 'application_id')
	list_filter = ('status', 'can_submit')
	search_fields = ('college_name', 'principal_name', 'college_user__email', 'application_id')
	readonly_fields = ('application_id', 'created_at', 'updated_at', 'last_updated', 'overall_completion')
	list_per_page = 50


@admin.register(ActionPlanBenchmark)
class ActionPlanBenchmarkAdmin(admin.ModelAdmin):
	list_display = ['criteria_id', 'label', 'benchmark_display', 'benchmark_type', 'benchmark_value', 'is_active']
	ordering = ['criteria_id']

