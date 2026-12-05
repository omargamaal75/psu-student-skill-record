from django.db import IntegrityError
from rest_framework import serializers

from apps.common.validators import validate_https_domain

from .models import ApprovedPlatform, ProfessionalLink


class ApprovedPlatformSerializer(serializers.ModelSerializer):
    class Meta:
        model = ApprovedPlatform
        fields = ("id", "name", "slug", "allowed_domains", "allow_subdomains", "icon", "is_active")
        read_only_fields = ("id", "slug")

    def validate_allowed_domains(self, value):
        if not isinstance(value, list) or not value:
            raise serializers.ValidationError("Provide at least one allowed domain.")
        cleaned = [d.strip().lower().lstrip(".") for d in value if isinstance(d, str) and d.strip()]
        if not cleaned:
            raise serializers.ValidationError("Provide at least one valid domain.")
        return cleaned


class ProfessionalLinkSerializer(serializers.ModelSerializer):
    platform_name = serializers.CharField(source="platform.name", read_only=True)
    platform_icon = serializers.CharField(source="platform.icon", read_only=True)

    class Meta:
        model = ProfessionalLink
        fields = (
            "id",
            "platform",
            "platform_name",
            "platform_icon",
            "url",
            "display_label",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_platform(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Please select an approved active platform.")
        return value

    def validate(self, attrs):
        platform = attrs.get("platform", getattr(self.instance, "platform", None))
        url = attrs.get("url", getattr(self.instance, "url", None))
        if platform and url:
            validate_https_domain(
                url,
                platform.allowed_domains,
                allow_subdomains=platform.allow_subdomains,
            )

        request = self.context.get("request")
        if request and request.user.is_authenticated and platform and url:
            qs = ProfessionalLink.objects.filter(
                student=request.user.profile,
                platform=platform,
                url=url,
            )
            if self.instance is not None:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError({"url": "This professional link already exists."})
        return attrs

    def create(self, validated_data):
        try:
            return super().create(validated_data)
        except IntegrityError as exc:
            raise serializers.ValidationError(
                {"url": "This professional link already exists."}
            ) from exc
