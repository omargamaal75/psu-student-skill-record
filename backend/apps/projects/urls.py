from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ProjectViewSet

router = DefaultRouter()
router.register("students/me/projects", ProjectViewSet, basename="student-projects")

urlpatterns = [
    path("", include(router.urls)),
]
