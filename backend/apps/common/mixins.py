"""
Reusable ViewSet and Serializer mixins to keep business logic DRY and consistent.
"""

from django.conf import settings
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import permissions, serializers, viewsets

from .images import validate_and_process_image
from .permissions import IsOwner


class StudentOwnedViewSet(viewsets.ModelViewSet):
    """
    Base ModelViewSet for resources owned by the authenticated student.
    Ensures strict isolation: Student A can never view, modify, or delete Student B's records.
    """

    permission_classes = [permissions.IsAuthenticated, IsOwner]

    def get_queryset(self):
        return self.queryset_base().filter(student__user=self.request.user)

    def queryset_base(self):
        raise NotImplementedError("Subclasses must implement queryset_base().")

    def perform_create(self, serializer):
        serializer.save(student=self.request.user.profile)

    def perform_destroy(self, instance):
        image_field = getattr(self, "image_field_name", None)
        if image_field:
            file_obj = getattr(instance, image_field, None)
            if file_obj and file_obj.name:
                file_obj.delete(save=False)
        instance.delete()


class ImageProcessingMixin:
    """
    Serializer mixin that validates and processes a single uploaded image via Pillow,
    and cleans up the replaced file on update or explicit removal.
    """

    image_field_name = "supporting_image"
    image_max_dimension = settings.MAX_IMAGE_DIMENSION

    def validate(self, attrs):
        attrs = super().validate(attrs)
        uploaded = attrs.get(self.image_field_name)
        if uploaded is not None:
            try:
                attrs[self.image_field_name] = validate_and_process_image(
                    uploaded,
                    max_dimension=self.image_max_dimension,
                )
            except DjangoValidationError as exc:
                raise serializers.ValidationError({self.image_field_name: exc.messages}) from exc
        return attrs

    def create(self, validated_data):
        validated_data.pop("remove_image", None)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        remove_flag = validated_data.pop("remove_image", False)
        new_image = validated_data.get(self.image_field_name)
        old_image = getattr(instance, self.image_field_name, None)

        if (remove_flag or new_image is not None) and old_image and old_image.name:
            old_image.delete(save=False)
            if remove_flag and new_image is None:
                validated_data[self.image_field_name] = None

        return super().update(instance, validated_data)
