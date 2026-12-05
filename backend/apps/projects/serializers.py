from rest_framework import serializers

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_SUMMARY_LENGTH,
    MAX_TITLE_LENGTH,
    ProjectStatus,
)
from apps.common.mixins import ImageProcessingMixin
from apps.common.validators import (
    validate_date_order,
    validate_https_url_basics,
    validate_not_future_date,
)
from apps.skills.models import Skill

from .models import Project, ProjectCategory


class ProjectCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectCategory
        fields = ("id", "name", "slug", "is_active")
        read_only_fields = ("id", "slug")


class ProjectSerializer(ImageProcessingMixin, serializers.ModelSerializer):
    image_field_name = "cover_image"

    category_name = serializers.CharField(source="category.name", read_only=True)
    title = serializers.CharField(max_length=MAX_TITLE_LENGTH)
    summary = serializers.CharField(max_length=MAX_SUMMARY_LENGTH)
    description = serializers.CharField(
        max_length=MAX_DESCRIPTION_LENGTH, required=False, allow_blank=True, default=""
    )
    status = serializers.ChoiceField(choices=ProjectStatus.choices)
    technologies = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Skill.objects.filter(is_active=True, category__is_active=True),
        required=False,
    )
    technologies_details = serializers.SerializerMethodField()
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = Project
        fields = (
            "id",
            "title",
            "summary",
            "description",
            "category",
            "category_name",
            "technologies",
            "technologies_details",
            "start_date",
            "end_date",
            "status",
            "repository_url",
            "demo_url",
            "cover_image",
            "remove_image",
            "role",
            "is_team_project",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def get_technologies_details(self, obj):
        return [
            {"id": s.id, "name": s.name, "category_name": s.category.name}
            for s in obj.technologies.select_related("category").all()
        ]

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Please select an approved project category.")
        return value

    def validate_repository_url(self, value):
        if value:
            validate_https_url_basics(value)
        return value

    def validate_demo_url(self, value):
        if value:
            validate_https_url_basics(value)
        return value

    def validate(self, attrs):
        attrs = super().validate(attrs)
        start_date = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))
        proj_status = attrs.get("status", getattr(self.instance, "status", ProjectStatus.COMPLETED))

        if proj_status != ProjectStatus.PLANNED and start_date is not None:
            validate_not_future_date(start_date, "start date")
        validate_date_order(start_date, end_date)
        return attrs
