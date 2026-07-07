from django.urls import path

from .views import (
	AdminDashboardAPIView,
	MentorDashboardAPIView,
	CsrfTokenView,
	CollegeDashboardAPIView,
	CollegeListView,
	ForgotPasswordView,
	LoginView,
	LogoutView,
	ProfileView,
	RefreshTokenAPIView,
	RegisterView,
	ResetPasswordView,
	ValidateResetTokenView,
	# College Profile (Annexure I)
	CollegeProfileCreateView,
	CollegeProfileDetailView,
	CollegeProfileSubmitView,
	# Self-Assessment (Annexure II)
	SelfAssessmentCreateView,
	SelfAssessmentDetailView,
	SelfAssessmentSubmitView,
	# Annual Action Plan (Annexure III)
	AnnualActionPlanCreateView,
	AnnualActionPlanDetailView,
	AnnualActionPlanSubmitView,
	AnnualActionPlanMatrixAPIView,
	AnnualActionPlanExportView,
	AnnualActionPlanPDFExportView,
	InstitutionalPerformanceExportView,
	# College Documents
	DocumentListView,
	DocumentSaveView,
	DocumentDeleteView,
	# Application Tracker
	MyApplicationView,
	UpdateCompletionView,
	SubmitApplicationView,
	ApplicationStatusView,
	# Public College Directory
	PublicCollegeListView,
	PublicCollegeDetailView,
	PublicDistrictStatsView,
	# Action Plan Benchmarks
	ActionPlanBenchmarkListView,
	# News & Notices
	NewsNoticePublicListView,
	NewsNoticeAdminListCreateView,
	NewsNoticeAdminDetailView,
	# Events & Downloads
	EventPublicListView,
	EventPublicDetailView,
	EventAdminListCreateView,
	EventAdminDetailView,
	DownloadPublicListView,
	DownloadTrackAPIView,
	DownloadAdminListCreateView,
	DownloadAdminDetailView,
	# Mentor
	MentorListView,
	MentorAssignmentAdminView,
	MentorAssignmentAdminDetailView,
	MentorReviewView,
	MentorReviewHistoryView,
	MentorAssignedCollegesView,
	HeroSectionConfigView,
	AdminFormConfigurationsView,
)

urlpatterns = [
	path('colleges/', CollegeListView.as_view(), name='college-list'),
	path('auth/register/', RegisterView.as_view(), name='register'),
	path('auth/login/', LoginView.as_view(), name='login'),
	path('auth/csrf/', CsrfTokenView.as_view(), name='csrf-token'),
	path('auth/logout/', LogoutView.as_view(), name='logout'),
	path('auth/token/refresh/', RefreshTokenAPIView.as_view(), name='token-refresh'),
	path('auth/profile/', ProfileView.as_view(), name='profile'),
	path('auth/forgot-password/', ForgotPasswordView.as_view(), name='forgot-password'),
	path('auth/reset-password/', ResetPasswordView.as_view(), name='reset-password'),
	path('auth/reset-password/validate-token/', ValidateResetTokenView.as_view(), name='validate-reset-token'),
	path('dashboard/college/', CollegeDashboardAPIView.as_view(), name='college-dashboard'),
	path('dashboard/admin/', AdminDashboardAPIView.as_view(), name='admin-dashboard'),
	path('dashboard/mentor/', MentorDashboardAPIView.as_view(), name='mentor-dashboard'),
	# College Profile (Annexure I)
	path('college/profile/', CollegeProfileCreateView.as_view(), name='college-profile-create'),
	path('college/profile/<str:pk>/', CollegeProfileDetailView.as_view(), name='college-profile-detail'),
	path('college/profile/<str:pk>/submit/', CollegeProfileSubmitView.as_view(), name='college-profile-submit'),
	# Self-Assessment (Annexure II)
	path('college/self-assessment/', SelfAssessmentCreateView.as_view(), name='self-assessment-create'),
	path('college/self-assessment/<str:pk>/', SelfAssessmentDetailView.as_view(), name='self-assessment-detail'),
	path('college/self-assessment/<str:pk>/submit/', SelfAssessmentSubmitView.as_view(), name='self-assessment-submit'),
	# Annual Action Plan (Annexure III)
	path('college/action-plan/', AnnualActionPlanCreateView.as_view(), name='action-plan-create'),
	path('college/action-plan/export/', AnnualActionPlanExportView.as_view(), name='action-plan-export'),
	path('college/action-plan/export-pdf/', AnnualActionPlanPDFExportView.as_view(), name='action-plan-export-pdf'),
	path('college/action-plan/export-performance/', InstitutionalPerformanceExportView.as_view(), name='export-performance'),
	path('college/action-plan/matrix/', AnnualActionPlanMatrixAPIView.as_view(), name='action-plan-matrix'),
	path('college/action-plan/<str:pk>/', AnnualActionPlanDetailView.as_view(), name='action-plan-detail'),
	path('college/action-plan/<str:pk>/submit/', AnnualActionPlanSubmitView.as_view(), name='action-plan-submit'),
	# College Documents
	path('college/documents/', DocumentSaveView.as_view(), name='document-save'),
	path('college/documents/my/', DocumentListView.as_view(), name='document-list-mine'),
	path('college/documents/college/<int:college_user_id>/', DocumentListView.as_view(), name='document-list-college'),
	path('college/documents/<int:pk>/delete/', DocumentDeleteView.as_view(), name='document-delete'),
	# Application Tracker
	path('application/my/', MyApplicationView.as_view(), name='application-my'),
	path('application/completion/', UpdateCompletionView.as_view(), name='application-completion'),
	path('application/submit/', SubmitApplicationView.as_view(), name='application-submit'),
	path('application/status/<str:college_id>/', ApplicationStatusView.as_view(), name='application-status'),
	# Public College Directory
	path('public/colleges/', PublicCollegeListView.as_view(), name='public-college-list'),
	path('public/colleges/<int:pk>/', PublicCollegeDetailView.as_view(), name='public-college-detail'),
	path('public/districts/', PublicDistrictStatsView.as_view(), name='public-district-stats'),
	# Action Plan Benchmarks
	path('action-plan-benchmarks/', ActionPlanBenchmarkListView.as_view(), name='action-plan-benchmarks'),
	# News & Notices
	path('public/news-notices/', NewsNoticePublicListView.as_view(), name='public-news-notices'),
	path('admin/news-notices/', NewsNoticeAdminListCreateView.as_view(), name='admin-news-notices-list-create'),
	path('admin/news-notices/<int:pk>/', NewsNoticeAdminDetailView.as_view(), name='admin-news-notices-detail'),
	# Events
	path('public/events/', EventPublicListView.as_view(), name='public-events-list'),
	path('public/events/<int:pk>/', EventPublicDetailView.as_view(), name='public-event-detail'),
	path('admin/events/', EventAdminListCreateView.as_view(), name='admin-events-list-create'),
	path('admin/events/<int:pk>/', EventAdminDetailView.as_view(), name='admin-event-detail'),
	# Downloads
	path('public/downloads/', DownloadPublicListView.as_view(), name='public-downloads-list'),
	path('public/downloads/<int:pk>/track/', DownloadTrackAPIView.as_view(), name='public-download-track'),
	path('admin/downloads/', DownloadAdminListCreateView.as_view(), name='admin-downloads-list-create'),
	path('admin/downloads/<int:pk>/', DownloadAdminDetailView.as_view(), name='admin-download-detail'),
	# Mentor Assignments (Admin)
	path('admin/mentors/', MentorListView.as_view(), name='admin-mentors-list'),
	path('admin/mentor-assignments/', MentorAssignmentAdminView.as_view(), name='admin-mentor-assignments'),
	path('admin/mentor-assignments/<int:pk>/', MentorAssignmentAdminDetailView.as_view(), name='admin-mentor-assignment-detail'),
	# Mentor Review
	path('mentor/assignments/', MentorAssignedCollegesView.as_view(), name='mentor-assignments'),
	path('mentor/review/<str:college_user_id>/', MentorReviewView.as_view(), name='mentor-review'),
	path('mentor/review/<str:college_user_id>/history/', MentorReviewHistoryView.as_view(), name='mentor-review-history'),
	# Hero Configuration
	path('hero-config/', HeroSectionConfigView.as_view(), name='hero-config'),
	# Form Configurations (Admin)
	path('admin/form-configurations/', AdminFormConfigurationsView.as_view(), name='admin-form-configurations-list'),
	path('admin/form-configurations/<int:college_id>/', AdminFormConfigurationsView.as_view(), name='admin-form-configurations-update'),
]

