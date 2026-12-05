from rest_framework import serializers

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.mixins import ImageProcessingMixin
from apps.common.validators import (
    validate_date_order,
    validate_https_url_basics,
    validate_not_future_date,
)

from .models import CourseCategory, CourseCertification


class CourseCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseCategory
        fields = ("id", "name", "slug", "is_active")
        read_only_fields = ("id", "slug")


class CourseCertificationSerializer(ImageProcessingMixin, serializers.ModelSerializer):
    image_field_name = "supporting_image"

    category_name = serializers.CharField(source="category.name", read_only=True)
    title = serializers.CharField(max_length=MAX_TITLE_LENGTH)
    provider = serializers.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    description = serializers.CharField(
        max_length=MAX_DESCRIPTION_LENGTH,
        required=False,
        allow_blank=True,
        default="",
    )
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = CourseCertification
        fields = (
            "id",
            "title",
            "provider",
            "category",
            "category_name",
            "issue_date",
            "expiration_date",
            "credential_id",
            "credential_url",
            "description",
            "supporting_image",
            "remove_image",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Please select an approved category.")
        return value

    def validate_issue_date(self, value):
        validate_not_future_date(value, "issue date")
        return value

    def validate_credential_url(self, value):
        if value:
            validate_https_url_basics(value)
        return value

    def validate(self, attrs):
        attrs = super().validate(attrs)
        issue_date = attrs.get("issue_date", getattr(self.instance, "issue_date", None))
        expiration_date = attrs.get(
            "expiration_date", getattr(self.instance, "expiration_date", None)
        )
        validate_date_order(
            issue_date,
            expiration_date,
            start_label="issue date",
            end_label="expiration date",
        )
        return attrs
