from apps.common.mixins import StudentOwnedViewSet

from .models import CourseCertification
from .serializers import CourseCertificationSerializer


class CourseCertificationViewSet(StudentOwnedViewSet):
    serializer_class = CourseCertificationSerializer
    image_field_name = "supporting_image"
    search_fields = ("title", "provider", "credential_id", "description")
    filterset_fields = ("category", "provider")
    ordering_fields = ("issue_date", "created_at", "title")

    def queryset_base(self):
        return CourseCertification.objects.select_related("student", "category")
