from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import TrainingExperienceViewSet

router = DefaultRouter()
router.register("students/me/experiences", TrainingExperienceViewSet, basename="student-experiences")

urlpatterns = [
    path("", include(router.urls)),
]
