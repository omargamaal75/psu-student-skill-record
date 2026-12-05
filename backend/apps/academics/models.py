from django.db import models

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.images import student_upload_path
from apps.common.models import ControlledOptionModel, TimeStampedModel


class CourseCategory(ControlledOptionModel):
    class Meta(ControlledOptionModel.Meta):
        verbose_name = "Course Category"
        verbose_name_plural = "Course Categories"


class CourseCertification(TimeStampedModel):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="courses",
    )
    title = models.CharField(max_length=MAX_TITLE_LENGTH)
    provider = models.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    category = models.ForeignKey(
        CourseCategory,
        on_delete=models.PROTECT,
        related_name="courses",
    )
    issue_date = models.DateField(db_index=True)
    expiration_date = models.DateField(blank=True, null=True)
    credential_id = models.CharField(max_length=100, blank=True, default="")
    credential_url = models.URLField(max_length=500, blank=True, default="")
    description = models.TextField(
        max_length=MAX_DESCRIPTION_LENGTH,
        blank=True,
        default="",
    )
    supporting_image = models.ImageField(
        upload_to=student_upload_path("courses"),
        blank=True,
        null=True,
    )

    class Meta:
        ordering = ["-issue_date", "-created_at"]
        verbose_name = "Course & Certification"
        verbose_name_plural = "Courses & Certifications"

    def __str__(self):
        return f"{self.title} - {self.provider}"
