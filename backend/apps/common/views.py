"""
Shared endpoints: protected media serving, health check, and controlled metadata choices.
"""

import mimetypes
import os

from django.conf import settings
from django.http import FileResponse, Http404
from django.utils._os import safe_join
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.authentication import CookieJWTAuthentication

from .constants import (
    ACADEMIC_YEARS,
    MAX_BIO_LENGTH,
    MAX_DESCRIPTION_LENGTH,
    MAX_LOCATION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_SUMMARY_LENGTH,
    MAX_TITLE_LENGTH,
    PSU_FACULTIES,
    ProficiencyLevel,
    ProjectStatus,
)


class HealthCheckView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"status": "ok", "service": "psu-student-skill-record"})


class ProtectedMediaView(APIView):
    """
    Serves uploaded images while enforcing ownership and profile visibility rules.
    Prevents users from accessing other users' private uploads.
    """

    authentication_classes = [CookieJWTAuthentication]
    permission_classes = [permissions.AllowAny]

    def get(self, request, file_path):
        try:
            full_path = safe_join(str(settings.MEDIA_ROOT), file_path)
        except Exception as exc:
            raise Http404("Invalid media path.") from exc

        if not os.path.isfile(full_path):
            raise Http404("Media file not found.")

        normalized = file_path.replace("\\", "/").lstrip("/")
        parts = normalized.split("/")
        # Expected pattern: uploads/students/<user_id>/<subdir>/<filename>
        if len(parts) < 5 or parts[0] != "uploads" or parts[1] != "students":
            raise Http404("Media file not found.")

        try:
            owner_id = int(parts[2])
        except ValueError as exc:
            raise Http404("Media file not found.") from exc

        is_owner_or_admin = bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or request.user.id == owner_id)
        )

        if not is_owner_or_admin:
            from apps.students.models import StudentProfile

            is_public_profile = StudentProfile.objects.filter(
                user_id=owner_id,
                is_public=True,
                user__is_active=True,
            ).exists()
            if not is_public_profile:
                return Response(
                    {"detail": "You do not have permission to access this file."},
                    status=status.HTTP_403_FORBIDDEN,
                )

        content_type, _ = mimetypes.guess_type(full_path)
        response = FileResponse(
            open(full_path, "rb"),
            content_type=content_type or "application/octet-stream",
        )
        response["X-Content-Type-Options"] = "nosniff"
        return response


class MetadataChoicesView(APIView):
    """
    Returns controlled choices, character limits, and active catalog categories
    so the frontend stays synchronized with backend validation rules.
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from apps.academics.models import CourseCategory
        from apps.achievements.models import AchievementCategory
        from apps.activities.models import ActivityType
        from apps.experiences.models import ExperienceType
        from apps.professional_links.models import ApprovedPlatform
        from apps.projects.models import ProjectCategory
        from apps.skills.models import SkillCategory

        return Response(
            {
                "faculties": PSU_FACULTIES,
                "academic_years": ACADEMIC_YEARS,
                "proficiency_levels": [c[0] for c in ProficiencyLevel.choices],
                "project_statuses": [c[0] for c in ProjectStatus.choices],
                "skill_categories": list(
                    SkillCategory.objects.filter(is_active=True)
                    .order_by("name")
                    .values("id", "name", "slug")
                ),
                "course_categories": list(
                    CourseCategory.objects.filter(is_active=True)
                    .order_by("name")
                    .values("id", "name", "slug")
                ),
                "experience_types": list(
                    ExperienceType.objects.filter(is_active=True)
                    .order_by("name")
                    .values("id", "name", "slug")
                ),
                "project_categories": list(
                    ProjectCategory.objects.filter(is_active=True)
                    .order_by("name")
                    .values("id", "name", "slug")
                ),
                "activity_types": list(
                    ActivityType.objects.filter(is_active=True)
                    .order_by("name")
                    .values("id", "name", "slug")
                ),
                "achievement_categories": list(
                    AchievementCategory.objects.filter(is_active=True)
                    .order_by("name")
                    .values("id", "name", "slug")
                ),
                "approved_platforms": list(
                    ApprovedPlatform.objects.filter(is_active=True)
                    .order_by("name")
                    .values("id", "name", "slug", "allowed_domains", "icon", "allow_subdomains")
                ),
                "limits": {
                    "bio": MAX_BIO_LENGTH,
                    "summary": MAX_SUMMARY_LENGTH,
                    "description": MAX_DESCRIPTION_LENGTH,
                    "title": MAX_TITLE_LENGTH,
                    "organization": MAX_ORGANIZATION_LENGTH,
                    "location": MAX_LOCATION_LENGTH,
                    "max_image_bytes": settings.MAX_IMAGE_UPLOAD_SIZE_BYTES,
                },
            }
        )
