from django.db import models

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.images import student_upload_path
from apps.common.models import ControlledOptionModel, TimeStampedModel


class AchievementCategory(ControlledOptionModel):
    class Meta(ControlledOptionModel.Meta):
        verbose_name = "Achievement Category"
        verbose_name_plural = "Achievement Categories"


class Achievement(TimeStampedModel):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="achievements",
    )
    title = models.CharField(max_length=MAX_TITLE_LENGTH)
    category = models.ForeignKey(
        AchievementCategory,
        on_delete=models.PROTECT,
        related_name="achievements",
    )
    issuing_organization = models.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    date = models.DateField(db_index=True)
    description = models.TextField(max_length=MAX_DESCRIPTION_LENGTH, blank=True, default="")
    result = models.CharField(max_length=MAX_TITLE_LENGTH, blank=True, default="")
    supporting_image = models.ImageField(
        upload_to=student_upload_path("achievements"),
        blank=True,
        null=True,
    )

    class Meta:
        ordering = ["-date", "-created_at"]
        verbose_name = "Achievement"
        verbose_name_plural = "Achievements"

    def __str__(self):
        return f"{self.title} - {self.issuing_organization}"
