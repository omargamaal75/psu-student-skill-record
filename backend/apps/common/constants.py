"""
Shared constants and controlled choice definitions across the application.
"""

from django.db import models

MAX_BIO_LENGTH = 300
MAX_SUMMARY_LENGTH = 250
MAX_DESCRIPTION_LENGTH = 2000
MAX_TITLE_LENGTH = 100
MAX_ORGANIZATION_LENGTH = 150
MAX_LOCATION_LENGTH = 120

PSU_FACULTIES = [
    "Faculty of Engineering",
    "Faculty of Science",
    "Faculty of Commerce",
    "Faculty of Education",
    "Faculty of Physical Education",
    "Faculty of Nursing",
    "Faculty of Law",
    "Faculty of Arts",
    "Faculty of Specific Education",
    "Faculty of Management Technology and Information Systems",
    "Faculty of Medicine",
    "Faculty of Pharmacy",
    "Faculty of Dentistry",
    "Faculty of Physical Therapy",
    "Faculty of Early Childhood Education",
    "Other",
]

ACADEMIC_YEARS = [
    "First Year",
    "Second Year",
    "Third Year",
    "Fourth Year",
    "Fifth Year",
    "Graduate / Alumni",
]


class ProficiencyLevel(models.TextChoices):
    BEGINNER = "Beginner", "Beginner"
    INTERMEDIATE = "Intermediate", "Intermediate"
    ADVANCED = "Advanced", "Advanced"
    EXPERT = "Expert", "Expert"


class ProjectStatus(models.TextChoices):
    COMPLETED = "Completed", "Completed"
    IN_PROGRESS = "In Progress", "In Progress"
    PLANNED = "Planned", "Planned"
