from apps.common.mixins import StudentOwnedViewSet

from .models import Achievement
from .serializers import AchievementSerializer


class AchievementViewSet(StudentOwnedViewSet):
    serializer_class = AchievementSerializer
    image_field_name = "supporting_image"
    search_fields = ("title", "issuing_organization", "result", "description")
    filterset_fields = ("category",)
    ordering_fields = ("date", "created_at", "title")

    def queryset_base(self):
        return Achievement.objects.select_related("student", "category")
