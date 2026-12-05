from rest_framework import serializers

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_LOCATION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.mixins import ImageProcessingMixin
from apps.common.validators import validate_date_order, validate_not_future_date
from apps.skills.models import Skill

from .models import ExperienceType, TrainingExperience


class ExperienceTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExperienceType
        fields = ("id", "name", "slug", "is_active")
        read_only_fields = ("id", "slug")


class TrainingExperienceSerializer(ImageProcessingMixin, serializers.ModelSerializer):
    image_field_name = "supporting_image"

    experience_type_name = serializers.CharField(source="experience_type.name", read_only=True)
    organization = serializers.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    role = serializers.CharField(max_length=MAX_TITLE_LENGTH)
    location = serializers.CharField(
        max_length=MAX_LOCATION_LENGTH, required=False, allow_blank=True, default=""
    )
    description = serializers.CharField(
        max_length=MAX_DESCRIPTION_LENGTH, required=False, allow_blank=True, default=""
    )
    skills_gained = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Skill.objects.filter(is_active=True, category__is_active=True),
        required=False,
    )
    skills_gained_details = serializers.SerializerMethodField()
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = TrainingExperience
        fields = (
            "id",
            "organization",
            "role",
            "experience_type",
            "experience_type_name",
            "start_date",
            "end_date",
            "is_ongoing",
            "location",
            "description",
            "skills_gained",
            "skills_gained_details",
            "supporting_image",
            "remove_image",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def get_skills_gained_details(self, obj):
        return [
            {"id": s.id, "name": s.name, "category_name": s.category.name}
            for s in obj.skills_gained.select_related("category").all()
        ]

    def validate_experience_type(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Please select an approved experience type.")
        return value

    def validate_start_date(self, value):
        validate_not_future_date(value, "start date")
        return value

    def validate(self, attrs):
        attrs = super().validate(attrs)
        is_ongoing = attrs.get(
            "is_ongoing", getattr(self.instance, "is_ongoing", False)
        )
        start_date = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))

        if is_ongoing and end_date is not None:
            raise serializers.ValidationError(
                {"end_date": "An ongoing experience cannot have an end date."}
            )
        if not is_ongoing and end_date is not None:
            validate_date_order(start_date, end_date)
        return attrs
