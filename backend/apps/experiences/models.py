from django.db import models

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_LOCATION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.images import student_upload_path
from apps.common.models import ControlledOptionModel, TimeStampedModel


class ExperienceType(ControlledOptionModel):
    class Meta(ControlledOptionModel.Meta):
        verbose_name = "Experience Type"
        verbose_name_plural = "Experience Types"


class TrainingExperience(TimeStampedModel):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="experiences",
    )
    organization = models.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    role = models.CharField(max_length=MAX_TITLE_LENGTH)
    experience_type = models.ForeignKey(
        ExperienceType,
        on_delete=models.PROTECT,
        related_name="experiences",
    )
    start_date = models.DateField(db_index=True)
    end_date = models.DateField(blank=True, null=True)
    is_ongoing = models.BooleanField(default=False)
    location = models.CharField(max_length=MAX_LOCATION_LENGTH, blank=True, default="")
    description = models.TextField(max_length=MAX_DESCRIPTION_LENGTH, blank=True, default="")
    skills_gained = models.ManyToManyField(
        "skills.Skill",
        blank=True,
        related_name="training_experiences",
    )
    supporting_image = models.ImageField(
        upload_to=student_upload_path("experiences"),
        blank=True,
        null=True,
    )

    class Meta:
        ordering = ["-is_ongoing", "-start_date", "-created_at"]
        verbose_name = "Training & Experience"
        verbose_name_plural = "Training & Experiences"

    def __str__(self):
        return f"{self.role} at {self.organization}"
