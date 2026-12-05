from django.db import models
from django.utils.text import slugify

from apps.common.models import TimeStampedModel


class ApprovedPlatform(TimeStampedModel):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=100, unique=True, blank=True)
    allowed_domains = models.JSONField(
        default=list,
        help_text="List of allowed hostnames, e.g. ['linkedin.com']",
    )
    allow_subdomains = models.BooleanField(default=True)
    icon = models.CharField(max_length=50, default="globe")
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Approved Platform"
        verbose_name_plural = "Approved Platforms"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name) or "platform"
        if isinstance(self.allowed_domains, list):
            self.allowed_domains = [
                d.strip().lower().lstrip(".")
                for d in self.allowed_domains
                if isinstance(d, str) and d.strip()
            ]
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class ProfessionalLink(TimeStampedModel):
    student = models.ForeignKey(
        "students.StudentProfile",
        on_delete=models.CASCADE,
        related_name="professional_links",
    )
    platform = models.ForeignKey(
        ApprovedPlatform,
        on_delete=models.PROTECT,
        related_name="student_links",
    )
    url = models.URLField(max_length=500)
    display_label = models.CharField(max_length=80, blank=True, default="")

    class Meta:
        ordering = ["platform__name", "-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "platform", "url"],
                name="unique_student_platform_url",
            )
        ]
        verbose_name = "Professional Link"
        verbose_name_plural = "Professional Links"

    def __str__(self):
        return f"{self.student.full_name} - {self.platform.name}"
