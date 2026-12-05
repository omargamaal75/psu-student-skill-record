from django.db import models

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_LOCATION_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TITLE_LENGTH,
)
from apps.common.images import student_upload_path
from apps.common.models import ControlledOptionModel, TimeStampedModel


class ActivityType(ControlledOptionModel):
    class Meta(ControlledOptionModel.Meta):
        verbose_name = "Activity Type"
        verbose_name_plural = "Activity Types"


class Activity(TimeStampedModel):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="activities",
    )
    title = models.CharField(max_length=MAX_TITLE_LENGTH)
    organizer = models.CharField(max_length=MAX_ORGANIZATION_LENGTH)
    activity_type = models.ForeignKey(
        ActivityType,
        on_delete=models.PROTECT,
        related_name="activities",
    )
    date = models.DateField(db_index=True)
    location = models.CharField(max_length=MAX_LOCATION_LENGTH, blank=True, default="")
    description = models.TextField(max_length=MAX_DESCRIPTION_LENGTH, blank=True, default="")
    participation_role = models.CharField(max_length=MAX_TITLE_LENGTH, blank=True, default="")
    supporting_image = models.ImageField(
        upload_to=student_upload_path("activities"),
        blank=True,
        null=True,
    )

    class Meta:
        ordering = ["-date", "-created_at"]
        verbose_name = "Workshop & Activity"
        verbose_name_plural = "Workshops & Activities"

    def __str__(self):
        return f"{self.title} ({self.organizer})"
