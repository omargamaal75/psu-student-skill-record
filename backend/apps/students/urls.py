from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .admin_views import (
    AdminAchievementCategoryViewSet,
    AdminActivityTypeViewSet,
    AdminApprovedPlatformViewSet,
    AdminCourseCategoryViewSet,
    AdminExperienceTypeViewSet,
    AdminOverviewView,
    AdminProjectCategoryViewSet,
    AdminSkillCategoryViewSet,
    AdminSkillRequestViewSet,
    AdminSkillViewSet,
    AdminStudentDetailView,
    AdminStudentListView,
)
from .views import (
    DashboardOverviewView,
    PublicStudentProfileView,
    StudentMePreviewView,
    StudentMeView,
)

admin_router = DefaultRouter()
admin_router.register("admin/skill-categories", AdminSkillCategoryViewSet, basename="admin-skill-categories")
admin_router.register("admin/skills", AdminSkillViewSet, basename="admin-skills")
admin_router.register("admin/skill-requests", AdminSkillRequestViewSet, basename="admin-skill-requests")
admin_router.register("admin/course-categories", AdminCourseCategoryViewSet, basename="admin-course-categories")
admin_router.register("admin/experience-types", AdminExperienceTypeViewSet, basename="admin-experience-types")
admin_router.register("admin/project-categories", AdminProjectCategoryViewSet, basename="admin-project-categories")
admin_router.register("admin/activity-types", AdminActivityTypeViewSet, basename="admin-activity-types")
admin_router.register("admin/achievement-categories", AdminAchievementCategoryViewSet, basename="admin-achievement-categories")
admin_router.register("admin/platforms", AdminApprovedPlatformViewSet, basename="admin-platforms")

urlpatterns = [
    path("dashboard/overview/", DashboardOverviewView.as_view(), name="dashboard-overview"),
    path("students/me/", StudentMeView.as_view(), name="student-me"),
    path("students/me/preview/", StudentMePreviewView.as_view(), name="student-me-preview"),
    path("public/students/<slug:slug>/", PublicStudentProfileView.as_view(), name="public-student-profile"),
    path("students/<slug:slug>/", PublicStudentProfileView.as_view(), name="student-public-alias"),
    path("admin/overview/", AdminOverviewView.as_view(), name="admin-overview"),
    path("admin/students/", AdminStudentListView.as_view(), name="admin-students-list"),
    path("admin/students/<int:pk>/", AdminStudentDetailView.as_view(), name="admin-student-detail"),
    path("", include(admin_router.urls)),
]
