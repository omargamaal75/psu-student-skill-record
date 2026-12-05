from django.urls import path

from .views import HealthCheckView, MetadataChoicesView

urlpatterns = [
    path("health/", HealthCheckView.as_view(), name="health-check"),
    path("metadata/choices/", MetadataChoicesView.as_view(), name="metadata-choices"),
]
