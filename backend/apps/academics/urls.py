from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CourseCertificationViewSet

router = DefaultRouter()
router.register("students/me/courses", CourseCertificationViewSet, basename="student-courses")

urlpatterns = [
    path("", include(router.urls)),
]
