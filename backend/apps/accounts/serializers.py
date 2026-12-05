from django.contrib.auth import authenticate, password_validation
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from apps.common.constants import ACADEMIC_YEARS, PSU_FACULTIES
from apps.students.models import StudentProfile

from .models import User


class UserSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    public_slug = serializers.SerializerMethodField()
    is_public = serializers.SerializerMethodField()
    faculty = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()
    academic_year = serializers.SerializerMethodField()
    profile_picture = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "is_active",
            "is_staff",
            "date_joined",
            "full_name",
            "public_slug",
            "is_public",
            "faculty",
            "department",
            "academic_year",
            "profile_picture",
        )
        read_only_fields = fields

    def _profile(self, obj):
        return getattr(obj, "profile", None)

    def get_full_name(self, obj):
        p = self._profile(obj)
        return p.full_name if p else ""

    def get_public_slug(self, obj):
        p = self._profile(obj)
        return p.public_slug if p else ""

    def get_is_public(self, obj):
        p = self._profile(obj)
        return p.is_public if p else False

    def get_faculty(self, obj):
        p = self._profile(obj)
        return p.faculty if p else ""

    def get_department(self, obj):
        p = self._profile(obj)
        return p.department if p else ""

    def get_academic_year(self, obj):
        p = self._profile(obj)
        return p.academic_year if p else ""

    def get_profile_picture(self, obj):
        p = self._profile(obj)
        if p and p.profile_picture:
            request = self.context.get("request")
            url = p.profile_picture.url
            return request.build_absolute_uri(url) if request else url
        return None


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(min_length=2, max_length=150)
    email = serializers.EmailField(max_length=255)
    student_id = serializers.CharField(max_length=30, required=False, allow_blank=True, default="")
    faculty = serializers.ChoiceField(choices=PSU_FACULTIES)
    department = serializers.CharField(min_length=2, max_length=150)
    academic_year = serializers.ChoiceField(choices=ACADEMIC_YEARS)
    password = serializers.CharField(write_only=True, min_length=8, max_length=128)
    confirm_password = serializers.CharField(write_only=True, min_length=8, max_length=128)
    terms_accepted = serializers.BooleanField()

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("An account with this email address already exists.")
        return normalized

    def validate_terms_accepted(self, value):
        if not value:
            raise serializers.ValidationError(
                "You must agree to the Terms of Service and Privacy Policy."
            )
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})

        temp_user = User(email=attrs["email"])
        password_validation.validate_password(attrs["password"], user=temp_user)
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
        )
        full_name = validated_data["full_name"].strip()
        StudentProfile.objects.create(
            user=user,
            full_name=full_name,
            student_id=validated_data.get("student_id", "").strip(),
            faculty=validated_data["faculty"],
            department=validated_data["department"].strip(),
            academic_year=validated_data["academic_year"],
            public_slug=StudentProfile.generate_unique_slug(full_name),
            terms_accepted=True,
            terms_accepted_at=timezone.now(),
        )
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    remember_me = serializers.BooleanField(required=False, default=False)

    def validate(self, attrs):
        email = attrs["email"].strip().lower()
        password = attrs["password"]
        user = authenticate(request=self.context.get("request"), username=email, password=password)
        if user is None:
            # Check if account exists but is deactivated to provide clear feedback
            existing = User.objects.filter(email__iexact=email).first()
            if existing and not existing.is_active and existing.check_password(password):
                raise serializers.ValidationError(
                    "Your account has been deactivated. Please contact an administrator."
                )
            raise serializers.ValidationError("Invalid email address or password.")
        if not user.is_active:
            raise serializers.ValidationError("Your account has been deactivated.")
        attrs["user"] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, trim_whitespace=False)
    new_password = serializers.CharField(write_only=True, min_length=8, max_length=128)
    confirm_new_password = serializers.CharField(write_only=True, min_length=8, max_length=128)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_new_password"]:
            raise serializers.ValidationError(
                {"confirm_new_password": "New passwords do not match."}
            )
        password_validation.validate_password(
            attrs["new_password"], user=self.context["request"].user
        )
        return attrs


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8, max_length=128)
    confirm_new_password = serializers.CharField(write_only=True, min_length=8, max_length=128)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_new_password"]:
            raise serializers.ValidationError(
                {"confirm_new_password": "New passwords do not match."}
            )
        return attrs


class AdminUserAccountSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="profile.full_name", read_only=True)
    faculty = serializers.CharField(source="profile.faculty", read_only=True)
    department = serializers.CharField(source="profile.department", read_only=True)
    academic_year = serializers.CharField(source="profile.academic_year", read_only=True)
    public_slug = serializers.CharField(source="profile.public_slug", read_only=True)
    is_public = serializers.BooleanField(source="profile.is_public", read_only=True)
    student_id = serializers.CharField(source="profile.student_id", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "is_active",
            "is_staff",
            "date_joined",
            "full_name",
            "student_id",
            "faculty",
            "department",
            "academic_year",
            "public_slug",
            "is_public",
        )
        read_only_fields = ("id", "email", "is_staff", "date_joined")
