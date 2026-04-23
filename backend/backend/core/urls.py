from django.urls import path

from .views import (
	AdminDashboardAPIView,
	CollegeDashboardAPIView,
	CollegeListView,
	LoginView,
	ProfileView,
	RefreshTokenAPIView,
	RegisterView,
)

urlpatterns = [
	path('colleges/', CollegeListView.as_view(), name='college-list'),
	path('auth/register/', RegisterView.as_view(), name='register'),
	path('auth/login/', LoginView.as_view(), name='login'),
	path('auth/token/refresh/', RefreshTokenAPIView.as_view(), name='token-refresh'),
	path('auth/profile/', ProfileView.as_view(), name='profile'),
	path('dashboard/college/', CollegeDashboardAPIView.as_view(), name='college-dashboard'),
	path('dashboard/admin/', AdminDashboardAPIView.as_view(), name='admin-dashboard'),
]
