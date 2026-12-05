import uuid

from django.conf import settings
from django.db import models
from django.utils.text import slugify

from apps.common.constants import (
    MAX_BIO_LENGTH,
    MAX_LOCATION_LENGTH,
)
from apps.common.images import student_upload_path
from apps.common.models import TimeStampedModel


class StudentProfile(TimeStampedModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    full_name = models.CharField(max_length=150)
    student_id = models.CharField(max_length=30, blank=True, default="")
    profile_picture = models.ImageField(
        upload_to=student_upload_path("avatars"),
        blank=True,
        null=True,
    )
    faculty = models.CharField(max_length=150)
    department = models.CharField(max_length=150)
    academic_year = models.CharField(max_length=50)
    graduation_year = models.PositiveSmallIntegerField(blank=True, null=True)
    professional_title = models.CharField(max_length=120, blank=True, default="")
    bio = models.TextField(max_length=MAX_BIO_LENGTH, blank=True, default="")
    career_interests = models.TextField(max_length=MAX_BIO_LENGTH, blank=True, default="")
    location = models.CharField(max_length=MAX_LOCATION_LENGTH, blank=True, default="")
    public_slug = models.SlugField(max_length=160, unique=True, db_index=True)
    is_public = models.BooleanField(default=False, db_index=True)
    show_email_publicly = models.BooleanField(default=False)
    terms_accepted = models.BooleanField(default=False)
    terms_accepted_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Student Profile"
        verbose_name_plural = "Student Profiles"

    @classmethod
    def generate_unique_slug(cls, full_name: str, exclude_pk=None) -> str:
        base = slugify(full_name)
        if not base:
            base = f"student-{uuid.uuid4().hex[:8]}"
        base = base[:140]
        candidate = base
        counter = 2
        qs = cls.objects.all()
        if exclude_pk is not None:
            qs = qs.exclude(pk=exclude_pk)
        while qs.filter(public_slug=candidate).exists():
            candidate = f"{base}-{counter}"
            counter += 1
        return candidate

    def __str__(self):
        return f"{self.full_name} ({self.public_slug})"
