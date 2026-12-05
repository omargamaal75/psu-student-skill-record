from django.db import IntegrityError
from rest_framework import serializers

from apps.common.constants import MAX_DESCRIPTION_LENGTH, ProficiencyLevel

from .models import Skill, SkillCategory, SkillRequest, SkillRequestStatus, StudentSkill


class SkillCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SkillCategory
        fields = ("id", "name", "slug", "is_active")
        read_only_fields = ("id", "slug")


class SkillSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)

    class Meta:
        model = Skill
        fields = ("id", "name", "category", "category_name", "category_slug", "is_active")
        read_only_fields = ("id",)


class StudentSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source="skill.name", read_only=True)
    category_id = serializers.IntegerField(source="skill.category_id", read_only=True)
    category_name = serializers.CharField(source="skill.category.name", read_only=True)
    proficiency_level = serializers.ChoiceField(choices=ProficiencyLevel.choices)
    description = serializers.CharField(
        max_length=MAX_DESCRIPTION_LENGTH,
        required=False,
        allow_blank=True,
        default="",
    )

    class Meta:
        model = StudentSkill
        fields = (
            "id",
            "skill",
            "skill_name",
            "category_id",
            "category_name",
            "proficiency_level",
            "years_of_experience",
            "description",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_skill(self, value):
        if not value.is_active or not value.category.is_active:
            raise serializers.ValidationError("Please select an approved active skill.")
        return value

    def validate_years_of_experience(self, value):
        if value is not None and (value < 0 or value > 50):
            raise serializers.ValidationError("Years of experience must be between 0 and 50.")
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        skill = attrs.get("skill")
        if request and request.user.is_authenticated and skill is not None:
            qs = StudentSkill.objects.filter(student=request.user.profile, skill=skill)
            if self.instance is not None:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError({"skill": "This skill has already been added."})
        return attrs

    def create(self, validated_data):
        try:
            return super().create(validated_data)
        except IntegrityError as exc:
            raise serializers.ValidationError({"skill": "This skill has already been added."}) from exc


class SkillRequestSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)

    class Meta:
        model = SkillRequest
        fields = (
            "id",
            "student_name",
            "name",
            "category",
            "category_name",
            "justification",
            "status",
            "admin_note",
            "reviewed_at",
            "created_at",
        )
        read_only_fields = ("id", "student_name", "status", "admin_note", "reviewed_at", "created_at")

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Please select an approved category.")
        return value

    def validate_name(self, value):
        cleaned = value.strip()
        if Skill.objects.filter(name__iexact=cleaned, is_active=True).exists():
            raise serializers.ValidationError(
                "This skill is already in the approved skills catalog."
            )
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            if SkillRequest.objects.filter(
                student=request.user.profile,
                name__iexact=cleaned,
                status=SkillRequestStatus.PENDING,
            ).exists():
                raise serializers.ValidationError(
                    "You already have a pending request for this skill."
                )
        return cleaned
