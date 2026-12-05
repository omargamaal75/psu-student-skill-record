from apps.common.mixins import StudentOwnedViewSet

from .models import Project
from .serializers import ProjectSerializer


class ProjectViewSet(StudentOwnedViewSet):
    serializer_class = ProjectSerializer
    image_field_name = "cover_image"
    search_fields = ("title", "summary", "description", "role")
    filterset_fields = ("category", "status", "technologies", "is_team_project")
    ordering_fields = ("start_date", "created_at", "title")

    def queryset_base(self):
        return Project.objects.select_related("student", "category").prefetch_related(
            "technologies__category"
        )
