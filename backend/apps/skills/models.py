from django.db import models

from apps.common.constants import MAX_DESCRIPTION_LENGTH, ProficiencyLevel
from apps.common.models import ControlledOptionModel, TimeStampedModel


class SkillCategory(ControlledOptionModel):
    class Meta(ControlledOptionModel.Meta):
        verbose_name = "Skill Category"
        verbose_name_plural = "Skill Categories"


class Skill(TimeStampedModel):
    """
    Administrator-approved skill catalog.
    """

    name = models.CharField(max_length=100, unique=True, db_index=True)
    category = models.ForeignKey(
        SkillCategory,
        on_delete=models.PROTECT,
        related_name="skills",
    )
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Approved Skill"
        verbose_name_plural = "Approved Skills"

    def __str__(self):
        return f"{self.name} ({self.category.name})"


class StudentSkill(TimeStampedModel):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="skills",
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.PROTECT,
        related_name="student_skills",
    )
    proficiency_level = models.CharField(
        max_length=20,
        choices=ProficiencyLevel.choices,
        default=ProficiencyLevel.INTERMEDIATE,
    )
    years_of_experience = models.DecimalField(
        max_digits=4,
        decimal_places=1,
        blank=True,
        null=True,
    )
    description = models.TextField(
        max_length=MAX_DESCRIPTION_LENGTH,
        blank=True,
        default="",
    )

    class Meta:
        ordering = ["skill__category__name", "skill__name"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "skill"],
                name="unique_student_skill",
            )
        ]
        verbose_name = "Student Skill"
        verbose_name_plural = "Student Skills"

    def __str__(self):
        return f"{self.student.full_name} - {self.skill.name}"


class SkillRequestStatus(models.TextChoices):
    PENDING = "Pending", "Pending"
    APPROVED = "Approved", "Approved"
    REJECTED = "Rejected", "Rejected"


class SkillRequest(TimeStampedModel):
    """
    Allows students to request a new skill to be added to the approved catalog.
    """

    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="skill_requests",
    )
    name = models.CharField(max_length=100)
    category = models.ForeignKey(
        SkillCategory,
        on_delete=models.PROTECT,
        related_name="skill_requests",
    )
    justification = models.TextField(max_length=500, blank=True, default="")
    status = models.CharField(
        max_length=20,
        choices=SkillRequestStatus.choices,
        default=SkillRequestStatus.PENDING,
        db_index=True,
    )
    admin_note = models.TextField(max_length=500, blank=True, default="")
    reviewed_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Skill Request"
        verbose_name_plural = "Skill Requests"

    def __str__(self):
        return f"{self.name} ({self.status})"
