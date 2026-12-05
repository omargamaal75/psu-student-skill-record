from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ApprovedPlatformListView, ProfessionalLinkViewSet

router = DefaultRouter()
router.register("students/me/links", ProfessionalLinkViewSet, basename="student-links")

urlpatterns = [
    path("platforms/", ApprovedPlatformListView.as_view(), name="approved-platforms-list"),
    path("", include(router.urls)),
]
