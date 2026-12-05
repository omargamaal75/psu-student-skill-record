from apps.common.mixins import StudentOwnedViewSet

from .models import Activity
from .serializers import ActivitySerializer


class ActivityViewSet(StudentOwnedViewSet):
    serializer_class = ActivitySerializer
    image_field_name = "supporting_image"
    search_fields = ("title", "organizer", "location", "description", "participation_role")
    filterset_fields = ("activity_type",)
    ordering_fields = ("date", "created_at", "title")

    def queryset_base(self):
        return Activity.objects.select_related("student", "activity_type")
