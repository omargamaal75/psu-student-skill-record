from datetime import date

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from apps.academics.models import CourseCategory, CourseCertification
from apps.achievements.models import Achievement, AchievementCategory
from apps.accounts.models import User
from apps.activities.models import Activity, ActivityType
from apps.common.constants import ProficiencyLevel, ProjectStatus
from apps.experiences.models import ExperienceType, TrainingExperience
from apps.professional_links.models import ApprovedPlatform, ProfessionalLink
from apps.projects.models import Project, ProjectCategory
from apps.skills.models import Skill, StudentSkill
from apps.students.models import StudentProfile


class Command(BaseCommand):
    help = "Development-only command to populate sample student records for local preview."

    def add_arguments(self, parser):
        parser.add_argument(
            "--force",
            action="store_true",
            help="Allow running even if DEBUG is False.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG and not options["force"]:
            raise CommandError(
                "seed_demo_data is restricted to development (DEBUG=True). Pass --force to override."
            )

        call_command("seed_initial_data")

        demo_email = "demo.student@psu-demo.local"
        if User.objects.filter(email=demo_email).exists():
            self.stdout.write(self.style.WARNING("Demo student already exists. Skipping."))
            return

        user = User.objects.create_user(email=demo_email, password="DemoPassword123!")
        profile = StudentProfile.objects.create(
            user=user,
            full_name="Youssef El-Sayed",
            faculty="Faculty of Engineering",
            department="Computer & Control Engineering",
            academic_year="Fourth Year",
            graduation_year=2026,
            professional_title="Full-Stack Software Engineering Student",
            bio="Senior Computer Engineering student passionate about backend systems, web engineering, and building practical digital tools.",
            career_interests="Backend Architecture, Cloud Engineering, Distributed Systems",
            location="Port Said, Egypt",
            public_slug="youssef-el-sayed-demo",
            is_public=True,
            terms_accepted=True,
            terms_accepted_at=timezone.now(),
        )

        for skill_name, level in [
            ("Python", ProficiencyLevel.ADVANCED),
            ("Django", ProficiencyLevel.ADVANCED),
            ("React", ProficiencyLevel.INTERMEDIATE),
            ("PostgreSQL", ProficiencyLevel.INTERMEDIATE),
            ("Teamwork", ProficiencyLevel.ADVANCED),
        ]:
            skill = Skill.objects.filter(name=skill_name).first()
            if skill:
                StudentSkill.objects.create(
                    student=profile,
                    skill=skill,
                    proficiency_level=level,
                    years_of_experience=2.0,
                )

        course_cat = CourseCategory.objects.first()
        CourseCertification.objects.create(
            student=profile,
            title="Full-Stack Web Development with Python & Django",
            provider="ITI",
            category=course_cat,
            issue_date=date(2025, 8, 15),
            credential_id="ITI-2025-8841",
            description="Completed intensive summer training covering Django REST Framework, PostgreSQL, and React.",
        )

        exp_type = ExperienceType.objects.filter(name="Internship").first() or ExperienceType.objects.first()
        exp = TrainingExperience.objects.create(
            student=profile,
            organization="Delta Tech Solutions",
            role="Backend Engineering Intern",
            experience_type=exp_type,
            start_date=date(2025, 7, 1),
            end_date=date(2025, 9, 15),
            is_ongoing=False,
            location="Port Said, Egypt",
            description="Built RESTful APIs with Django and optimized PostgreSQL queries.",
        )
        exp.skills_gained.set(Skill.objects.filter(name__in=["Python", "Django", "PostgreSQL"]))

        proj_cat = ProjectCategory.objects.filter(name="Web Application").first() or ProjectCategory.objects.first()
        proj = Project.objects.create(
            student=profile,
            title="Campus Event Hub",
            summary="A centralized portal for organizing and discovering university technical workshops.",
            description="Designed and implemented role-based event registration, attendance tracking, and analytics.",
            category=proj_cat,
            start_date=date(2025, 10, 1),
            end_date=date(2026, 1, 20),
            status=ProjectStatus.COMPLETED,
            repository_url="https://github.com/example/campus-event-hub",
            role="Lead Backend Developer",
            is_team_project=True,
        )
        proj.technologies.set(Skill.objects.filter(name__in=["Python", "Django", "React", "PostgreSQL"]))

        act_type = ActivityType.objects.filter(name="Workshop").first() or ActivityType.objects.first()
        Activity.objects.create(
            student=profile,
            title="Introduction to Cloud Native Architecture",
            organizer="Engineering Student Chapter",
            activity_type=act_type,
            date=date(2025, 11, 12),
            location="Port Said University",
            participation_role="Participant",
            description="Attended hands-on sessions on containerization and deployment best practices.",
        )

        ach_cat = AchievementCategory.objects.filter(name="Hackathon").first() or AchievementCategory.objects.first()
        Achievement.objects.create(
            student=profile,
            title="Delta Regional Software Hackathon",
            category=ach_cat,
            issuing_organization="Tech Innovation Hub",
            date=date(2025, 12, 5),
            result="Finalist",
            description="Built a student career readiness prototype within 48 hours with a team of four.",
        )

        github = ApprovedPlatform.objects.filter(name="GitHub").first()
        if github:
            ProfessionalLink.objects.create(
                student=profile,
                platform=github,
                url="https://github.com/youssef-demo",
                display_label="GitHub Profile",
            )

        self.stdout.write(
            self.style.SUCCESS(f"Created development demo student: {demo_email} (password: DemoPassword123!)")
        )
