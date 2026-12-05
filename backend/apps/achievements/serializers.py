from rest_framework import serializers

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.mixins import ImageProcessingMixin
from apps.common.validators import validate_not_future_date

from .models import Achievement, AchievementCategory


class AchievementCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = AchievementCategory
        fields = ("id", "name", "slug", "is_active")
        read_only_fields = ("id", "slug")


class AchievementSerializer(ImageProcessingMixin, serializers.ModelSerializer):
    image_field_name = "supporting_image"

    category_name = serializers.CharField(source="category.name", read_only=True)
    title = serializers.CharField(max_length=MAX_TITLE_LENGTH)
    issuing_organization = serializers.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    description = serializers.CharField(
        max_length=MAX_DESCRIPTION_LENGTH, required=False, allow_blank=True, default=""
    )
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = Achievement
        fields = (
            "id",
            "title",
            "category",
            "category_name",
            "issuing_organization",
            "date",
            "description",
            "result",
            "supporting_image",
            "remove_image",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Please select an approved achievement category.")
        return value

    def validate_date(self, value):
        validate_not_future_date(value, "achievement date")
        return value
