from rest_framework import generics, permissions

from apps.common.mixins import StudentOwnedViewSet

from .models import ApprovedPlatform, ProfessionalLink
from .serializers import ApprovedPlatformSerializer, ProfessionalLinkSerializer


class ApprovedPlatformListView(generics.ListAPIView):
    serializer_class = ApprovedPlatformSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        return ApprovedPlatform.objects.filter(is_active=True).order_by("name")


class ProfessionalLinkViewSet(StudentOwnedViewSet):
    serializer_class = ProfessionalLinkSerializer
    search_fields = ("display_label", "platform__name", "url")
    filterset_fields = ("platform",)

    def queryset_base(self):
        return ProfessionalLink.objects.select_related("student", "platform")
