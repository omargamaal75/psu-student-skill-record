from apps.common.mixins import StudentOwnedViewSet

from .models import TrainingExperience
from .serializers import TrainingExperienceSerializer


class TrainingExperienceViewSet(StudentOwnedViewSet):
    serializer_class = TrainingExperienceSerializer
    image_field_name = "supporting_image"
    search_fields = ("organization", "role", "location", "description")
    filterset_fields = ("experience_type", "is_ongoing")
    ordering_fields = ("start_date", "is_ongoing", "created_at")

    def queryset_base(self):
        return TrainingExperience.objects.select_related(
            "student", "experience_type"
        ).prefetch_related("skills_gained__category")
