from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .forms import UserChangeForm, UserCreationForm
from .models import College, User


@admin.register(College)
class CollegeAdmin(admin.ModelAdmin):
	list_display = ('name', 'code', 'is_active', 'sort_order')
	list_filter = ('is_active',)
	search_fields = ('name', 'code')
	ordering = ('sort_order', 'name')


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
