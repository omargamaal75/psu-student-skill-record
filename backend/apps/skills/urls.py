from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ApprovedSkillListView, StudentSkillRequestViewSet, StudentSkillViewSet

router = DefaultRouter()
router.register("students/me/skills", StudentSkillViewSet, basename="student-skills")
router.register("students/me/skill-requests", StudentSkillRequestViewSet, basename="student-skill-requests")

urlpatterns = [
    path("skills/", ApprovedSkillListView.as_view(), name="approved-skills-list"),
    path("", include(router.urls)),
]
