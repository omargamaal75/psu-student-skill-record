from django.db.models import Count

from apps.academics.models import CourseCertification
from apps.achievements.models import Achievement
from apps.activities.models import Activity
from apps.experiences.models import TrainingExperience
from apps.professional_links.models import ProfessionalLink
from apps.projects.models import Project
from apps.skills.models import StudentSkill

from .models import StudentProfile


def calculate_profile_completion(profile: StudentProfile) -> dict:
    has_profile_info = bool(
        profile.full_name.strip()
        and profile.faculty.strip()
        and profile.department.strip()
        and profile.academic_year.strip()
        and profile.bio.strip()
        and profile.professional_title.strip()
    )
    has_avatar = bool(profile.profile_picture and profile.profile_picture.name)

    counts = {
        "skills": StudentSkill.objects.filter(student=profile).count(),
        "courses": CourseCertification.objects.filter(student=profile).count(),
        "projects": Project.objects.filter(student=profile).count(),
        "experiences": TrainingExperience.objects.filter(student=profile).count(),
        "links": ProfessionalLink.objects.filter(student=profile).count(),
    }

    criteria = [
        {
            "key": "profile_info",
            "label": "Complete personal bio & professional title",
            "completed": has_profile_info,
            "weight": 20,
            "route": "/dashboard/profile",
        },
        {
            "key": "profile_picture",
            "label": "Add a profile picture",
            "completed": has_avatar,
            "weight": 10,
            "route": "/dashboard/profile",
        },
        {
            "key": "skills",
            "label": "Add at least one skill",
            "completed": counts["skills"] > 0,
            "weight": 15,
            "route": "/dashboard/skills",
        },
        {
            "key": "courses",
            "label": "Add at least one course or certification",
            "completed": counts["courses"] > 0,
            "weight": 15,
            "route": "/dashboard/courses",
        },
        {
            "key": "projects",
            "label": "Showcase at least one project",
            "completed": counts["projects"] > 0,
            "weight": 15,
            "route": "/dashboard/projects",
        },
        {
            "key": "experiences",
            "label": "Add a training or internship experience",
            "completed": counts["experiences"] > 0,
            "weight": 15,
            "route": "/dashboard/experiences",
        },
        {
            "key": "links",
            "label": "Connect at least one professional link",
            "completed": counts["links"] > 0,
            "weight": 10,
            "route": "/dashboard/links",
        },
    ]

    percentage = sum(item["weight"] for item in criteria if item["completed"])
    completed_count = sum(1 for item in criteria if item["completed"])
    next_steps = [
        {"label": item["label"], "route": item["route"], "weight": item["weight"]}
        for item in criteria
        if not item["completed"]
    ]

    return {
        "percentage": percentage,
        "completed_count": completed_count,
        "total_count": len(criteria),
        "criteria": criteria,
        "next_steps": next_steps,
        "disclaimer": "Profile completeness reflects filled sections only and is not an official university evaluation.",
    }


def get_dashboard_overview(profile: StudentProfile) -> dict:
    total_skills = StudentSkill.objects.filter(student=profile).count()
    total_courses = CourseCertification.objects.filter(student=profile).count()
    total_projects = Project.objects.filter(student=profile).count()
    total_experiences = TrainingExperience.objects.filter(student=profile).count()
    total_achievements = Achievement.objects.filter(student=profile).count()
    total_activities = Activity.objects.filter(student=profile).count()
    total_links = ProfessionalLink.objects.filter(student=profile).count()

    recent_items = []

    for item in StudentSkill.objects.select_related("skill").filter(student=profile).order_by("-updated_at")[:5]:
        recent_items.append(
            {
                "id": item.id,
                "type": "Skill",
                "title": item.skill.name,
                "subtitle": item.proficiency_level,
                "updated_at": item.updated_at,
                "route": "/dashboard/skills",
            }
        )

    for item in CourseCertification.objects.filter(student=profile).order_by("-updated_at")[:5]:
        recent_items.append(
            {
                "id": item.id,
                "type": "Course",
                "title": item.title,
                "subtitle": item.provider,
                "updated_at": item.updated_at,
                "route": "/dashboard/courses",
            }
        )

    for item in TrainingExperience.objects.filter(student=profile).order_by("-updated_at")[:5]:
        recent_items.append(
            {
                "id": item.id,
                "type": "Experience",
                "title": item.role,
                "subtitle": item.organization,
                "updated_at": item.updated_at,
                "route": "/dashboard/experiences",
            }
        )

    for item in Project.objects.filter(student=profile).order_by("-updated_at")[:5]:
        recent_items.append(
            {
                "id": item.id,
                "type": "Project",
                "title": item.title,
                "subtitle": item.status,
                "updated_at": item.updated_at,
                "route": "/dashboard/projects",
            }
        )

    for item in Activity.objects.filter(student=profile).order_by("-updated_at")[:5]:
        recent_items.append(
            {
                "id": item.id,
                "type": "Activity",
                "title": item.title,
                "subtitle": item.organizer,
                "updated_at": item.updated_at,
                "route": "/dashboard/activities",
            }
        )

    for item in Achievement.objects.filter(student=profile).order_by("-updated_at")[:5]:
        recent_items.append(
            {
                "id": item.id,
                "type": "Achievement",
                "title": item.title,
                "subtitle": item.issuing_organization,
                "updated_at": item.updated_at,
                "route": "/dashboard/achievements",
            }
        )

    recent_items.sort(key=lambda x: x["updated_at"], reverse=True)

    return {
        "student_name": profile.full_name,
        "public_slug": profile.public_slug,
        "is_public": profile.is_public,
        "stats": {
            "total_skills": total_skills,
            "total_courses": total_courses,
            "total_projects": total_projects,
            "total_experiences": total_experiences,
            "total_achievements": total_achievements,
            "total_activities": total_activities,
            "total_links": total_links,
        },
        "profile_completion": calculate_profile_completion(profile),
        "recent_activity": recent_items[:8],
    }
