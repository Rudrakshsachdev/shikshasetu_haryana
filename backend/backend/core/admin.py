from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .forms import UserChangeForm, UserCreationForm
from .models import College, User, SelfAssessment


"""
This module registers the College and User models with the Django admin site, allowing administrators to manage these entities through the admin interface. The CollegeAdmin class defines how the College model is displayed and filtered in the admin, while the UserAdmin class extends Django's built-in UserAdmin to customize the display and management of the User model, including fields, filters, search capabilities, and form handling for creating and changing user instances.
"""
@admin.register(College)
class CollegeAdmin(admin.ModelAdmin):
	list_display = ('name', 'code', 'is_active', 'sort_order')
	list_filter = ('is_active',)
	search_fields = ('name', 'code')
	ordering = ('sort_order', 'name')


"""
This class customizes the admin interface for the User model. It specifies the fields to display in the list view, filters for easy navigation, search capabilities, and the forms to use for creating and changing user instances. The fieldsets define how the user information is organized in the admin interface, separating personal info, permissions, and important dates for better clarity and management.
"""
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

@admin.register(SelfAssessment)
class SelfAssessmentAdmin(admin.ModelAdmin):
	list_display = ('__str__', 'college_user', 'status', 'updated_at')
	list_filter = ('status',)
	search_fields = ('college_user__email',)
