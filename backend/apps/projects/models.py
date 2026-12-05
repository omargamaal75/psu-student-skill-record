from django.db import models

from apps.common.constants import (
    MAX_DESCRIPTION_LENGTH,
    MAX_SUMMARY_LENGTH,
    MAX_TITLE_LENGTH,
    ProjectStatus,
)
from apps.common.images import student_upload_path
from apps.common.models import ControlledOptionModel, TimeStampedModel


class ProjectCategory(ControlledOptionModel):
    class Meta(ControlledOptionModel.Meta):
        verbose_name = "Project Category"
        verbose_name_plural = "Project Categories"


class Project(TimeStampedModel):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="projects",
    )
    title = models.CharField(max_length=MAX_TITLE_LENGTH)
    summary = models.CharField(max_length=MAX_SUMMARY_LENGTH)
    description = models.TextField(max_length=MAX_DESCRIPTION_LENGTH, blank=True, default="")
    category = models.ForeignKey(
        ProjectCategory,
        on_delete=models.PROTECT,
        related_name="projects",
    )
    technologies = models.ManyToManyField(
        "skills.Skill",
        blank=True,
        related_name="projects",
    )
    start_date = models.DateField(db_index=True)
    end_date = models.DateField(blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=ProjectStatus.choices,
        default=ProjectStatus.COMPLETED,
        db_index=True,
    )
    repository_url = models.URLField(max_length=500, blank=True, default="")
    demo_url = models.URLField(max_length=500, blank=True, default="")
    cover_image = models.ImageField(
        upload_to=student_upload_path("projects"),
        blank=True,
        null=True,
    )
    role = models.CharField(max_length=MAX_TITLE_LENGTH, blank=True, default="")
    is_team_project = models.BooleanField(default=False)

    class Meta:
        ordering = ["-start_date", "-created_at"]
        verbose_name = "Project"
        verbose_name_plural = "Projects"

    def __str__(self):
        return self.title
