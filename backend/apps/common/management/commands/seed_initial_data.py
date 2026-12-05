from django.core.management.base import BaseCommand
from django.db import transaction

from apps.academics.models import CourseCategory
from apps.achievements.models import AchievementCategory
from apps.activities.models import ActivityType
from apps.experiences.models import ExperienceType
from apps.professional_links.models import ApprovedPlatform
from apps.projects.models import ProjectCategory
from apps.skills.models import Skill, SkillCategory


class Command(BaseCommand):
    help = "Seeds initial approved categories, skills, experience types, and platforms."

    @transaction.atomic
    def handle(self, *args, **options):
        # 1. Skill Categories & Approved Skills
        skills_data = {
            "Technical Skills": [
                "Python",
                "Java",
                "JavaScript",
                "TypeScript",
                "C++",
                "C#",
                "HTML",
                "CSS",
                "Django",
                "Django REST Framework",
                "React",
                "Node.js",
                "SQL",
                "PostgreSQL",
                "Git",
                "Docker",
                "Database Management",
                "Machine Learning",
                "Data Analysis",
                "UI/UX Design",
                "Embedded Systems",
                "Cybersecurity",
                "Cloud Computing",
                "Mobile Development",
            ],
            "Soft Skills": [
                "Communication",
                "Teamwork",
                "Leadership",
                "Problem Solving",
                "Time Management",
                "Critical Thinking",
                "Presentation Skills",
                "Adaptability",
                "Project Management",
                "Technical Writing",
            ],
            "Engineering & Domain Skills": [
                "CAD / SolidWorks",
                "MATLAB",
                "AutoCAD",
                "Circuit Design",
                "Financial Analysis",
                "Digital Marketing",
                "Research Methodology",
            ],
        }

        for cat_name, skill_names in skills_data.items():
            category, _ = SkillCategory.objects.get_or_create(
                name=cat_name, defaults={"is_active": True}
            )
            for skill_name in skill_names:
                Skill.objects.get_or_create(
                    name=skill_name,
                    defaults={"category": category, "is_active": True},
                )

        # 2. Course Categories
        for name in [
            "Programming & Software Development",
            "Data Science & AI",
            "Engineering & Hardware",
            "Business & Management",
            "Design & Creative",
            "Languages & Communication",
            "Professional Certification",
            "Other",
        ]:
            CourseCategory.objects.get_or_create(name=name, defaults={"is_active": True})

        # 3. Experience Types
        for name in [
            "Internship",
            "Training Program",
            "Volunteer Experience",
            "Part-time Experience",
            "Research Assistantship",
            "Other",
        ]:
            ExperienceType.objects.get_or_create(name=name, defaults={"is_active": True})

        # 4. Project Categories
        for name in [
            "Web Application",
            "Mobile Application",
            "AI & Machine Learning",
            "Embedded Systems & IoT",
            "Graduation Project",
            "Academic Research",
            "UI/UX Design",
            "Other",
        ]:
            ProjectCategory.objects.get_or_create(name=name, defaults={"is_active": True})

        # 5. Activity Types
        for name in [
            "Workshop",
            "Seminar",
            "University Event",
            "Student Activity",
            "Conference",
            "Volunteer Activity",
            "Other",
        ]:
            ActivityType.objects.get_or_create(name=name, defaults={"is_active": True})

        # 6. Achievement Categories
        for name in [
            "Competition",
            "Award",
            "Hackathon",
            "Academic Achievement",
            "Research Achievement",
            "University Achievement",
            "Other",
        ]:
            AchievementCategory.objects.get_or_create(name=name, defaults={"is_active": True})

        # 7. Approved Professional Platforms
        platforms = [
            {
                "name": "LinkedIn",
                "allowed_domains": ["linkedin.com"],
                "allow_subdomains": True,
                "icon": "linkedin",
            },
            {
                "name": "GitHub",
                "allowed_domains": ["github.com"],
                "allow_subdomains": True,
                "icon": "github",
            },
            {
                "name": "Behance",
                "allowed_domains": ["behance.net"],
                "allow_subdomains": True,
                "icon": "palette",
            },
            {
                "name": "Personal Portfolio",
                "allowed_domains": ["github.io", "vercel.app", "netlify.app", "pages.dev"],
                "allow_subdomains": True,
                "icon": "globe",
            },
        ]
        for p in platforms:
            ApprovedPlatform.objects.get_or_create(
                name=p["name"],
                defaults={
                    "allowed_domains": p["allowed_domains"],
                    "allow_subdomains": p["allow_subdomains"],
                    "icon": p["icon"],
                    "is_active": True,
                },
            )

        self.stdout.write(
            self.style.SUCCESS("Successfully seeded approved categories, skills, and platforms.")
        )
