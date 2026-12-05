from rest_framework import generics, permissions

from apps.common.mixins import StudentOwnedViewSet

from .models import Skill, SkillRequest, StudentSkill
from .serializers import SkillRequestSerializer, SkillSerializer, StudentSkillSerializer


class ApprovedSkillListView(generics.ListAPIView):
    """
    Lists administrator-approved active skills for selection and search.
    """

    serializer_class = SkillSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
    search_fields = ("name", "category__name")
    filterset_fields = ("category",)
    ordering_fields = ("name",)

    def get_queryset(self):
        return (
            Skill.objects.select_related("category")
            .filter(is_active=True, category__is_active=True)
            .order_by("category__name", "name")
        )


class StudentSkillViewSet(StudentOwnedViewSet):
    serializer_class = StudentSkillSerializer
    search_fields = ("skill__name", "description")
    filterset_fields = ("skill__category", "proficiency_level")
    ordering_fields = ("created_at", "proficiency_level", "skill__name")

    def queryset_base(self):
        return StudentSkill.objects.select_related("student", "skill", "skill__category")


class StudentSkillRequestViewSet(StudentOwnedViewSet):
    serializer_class = SkillRequestSerializer
    http_method_names = ["get", "post", "delete", "head", "options"]

    def queryset_base(self):
        return SkillRequest.objects.select_related("student", "category")
