from rest_framework import serializers

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_LOCATION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.mixins import ImageProcessingMixin
from apps.common.validators import validate_not_future_date

from .models import Activity, ActivityType


class ActivityTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityType
        fields = ("id", "name", "slug", "is_active")
        read_only_fields = ("id", "slug")


class ActivitySerializer(ImageProcessingMixin, serializers.ModelSerializer):
    image_field_name = "supporting_image"

    activity_type_name = serializers.CharField(source="activity_type.name", read_only=True)
    title = serializers.CharField(max_length=MAX_TITLE_LENGTH)
    organizer = serializers.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    location = serializers.CharField(
        max_length=MAX_LOCATION_LENGTH, required=False, allow_blank=True, default=""
    )
    description = serializers.CharField(
        max_length=MAX_DESCRIPTION_LENGTH, required=False, allow_blank=True, default=""
    )
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = Activity
        fields = (
            "id",
            "title",
            "organizer",
            "activity_type",
            "activity_type_name",
            "date",
            "location",
            "description",
            "participation_role",
            "supporting_image",
            "remove_image",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_activity_type(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Please select an approved activity type.")
        return value

    def validate_date(self, value):
        validate_not_future_date(value, "activity date")
        return value
