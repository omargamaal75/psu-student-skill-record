import re

from django.conf import settings
from rest_framework import serializers

from apps.academics.serializers import CourseCertificationSerializer
from apps.achievements.serializers import AchievementSerializer
from apps.activities.serializers import ActivitySerializer
from apps.common.constants import (
    ACADEMIC_YEARS,
    MAX_BIO_LENGTH,
    MAX_LOCATION_LENGTH,
    PSU_FACULTIES,
)
from apps.common.mixins import ImageProcessingMixin
from apps.experiences.serializers import TrainingExperienceSerializer
from apps.professional_links.serializers import ProfessionalLinkSerializer
from apps.projects.serializers import ProjectSerializer
from apps.skills.serializers import StudentSkillSerializer

from .models import StudentProfile


class StudentProfileSerializer(ImageProcessingMixin, serializers.ModelSerializer):
    image_field_name = "profile_picture"
    image_max_dimension = settings.MAX_AVATAR_DIMENSION

    email = serializers.EmailField(source="user.email", read_only=True)
    faculty = serializers.ChoiceField(choices=PSU_FACULTIES)
    academic_year = serializers.ChoiceField(choices=ACADEMIC_YEARS)
    bio = serializers.CharField(max_length=MAX_BIO_LENGTH, required=False, allow_blank=True, default="")
    career_interests = serializers.CharField(
        max_length=MAX_BIO_LENGTH, required=False, allow_blank=True, default=""
    )
    location = serializers.CharField(
        max_length=MAX_LOCATION_LENGTH, required=False, allow_blank=True, default=""
    )
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = StudentProfile
        fields = (
            "id",
            "email",
            "full_name",
            "student_id",
            "profile_picture",
            "remove_image",
            "faculty",
            "department",
            "academic_year",
            "graduation_year",
            "professional_title",
            "bio",
            "career_interests",
            "location",
            "public_slug",
            "is_public",
            "show_email_publicly",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "email", "created_at", "updated_at")

    def validate_graduation_year(self, value):
        if value is not None and (value < 2000 or value > 2040):
            raise serializers.ValidationError("Please enter a valid graduation year (2000-2040).")
        return value

    def validate_public_slug(self, value):
        slug = value.strip().lower()
        if len(slug) < 3:
            raise serializers.ValidationError("Public slug must be at least 3 characters.")
        if not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", slug):
            raise serializers.ValidationError(
                "Public slug may contain only lowercase letters, numbers, and hyphens."
            )
        qs = StudentProfile.objects.filter(public_slug=slug)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("This public profile URL slug is already taken.")
        return slug


class PublicStudentProfileSerializer(serializers.ModelSerializer):
    """
    Strictly filtered public view of a student profile.
    Never exposes private student identifiers or hidden emails.
    """

    email = serializers.SerializerMethodField()
    skills = StudentSkillSerializer(many=True, read_only=True)
    courses = CourseCertificationSerializer(many=True, read_only=True)
    experiences = TrainingExperienceSerializer(many=True, read_only=True)
    projects = ProjectSerializer(many=True, read_only=True)
    activities = ActivitySerializer(many=True, read_only=True)
    achievements = AchievementSerializer(many=True, read_only=True)
    professional_links = ProfessionalLinkSerializer(many=True, read_only=True)

    class Meta:
        model = StudentProfile
        fields = (
            "full_name",
            "profile_picture",
            "professional_title",
            "faculty",
            "department",
            "academic_year",
            "graduation_year",
            "bio",
            "career_interests",
            "location",
            "public_slug",
            "is_public",
            "email",
            "skills",
            "courses",
            "experiences",
            "projects",
            "activities",
            "achievements",
            "professional_links",
        )
        read_only_fields = fields

    def get_email(self, obj):
        if obj.show_email_publicly:
            return obj.user.email
        return None
