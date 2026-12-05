import pytest

from apps.academics.models import CourseCategory
from apps.achievements.models import AchievementCategory
from apps.activities.models import ActivityType
from apps.experiences.models import ExperienceType
from apps.professional_links.models import ApprovedPlatform
from apps.projects.models import ProjectCategory
from apps.skills.models import Skill


@pytest.mark.django_db
def test_student_skills_crud_and_duplicate_rejection(auth_client):
    python_skill = Skill.objects.get(name="Python")

    # Create
    res = auth_client.post(
        "/api/v1/students/me/skills/",
        {
            "skill": python_skill.id,
            "proficiency_level": "Advanced",
            "years_of_experience": "2.5",
            "description": "Backend APIs and automation.",
        },
        format="json",
    )
    assert res.status_code == 201
    skill_id = res.data["id"]

    # Duplicate rejected
    dup = auth_client.post(
        "/api/v1/students/me/skills/",
        {"skill": python_skill.id, "proficiency_level": "Beginner"},
        format="json",
    )
    assert dup.status_code == 400
    assert "already been added" in str(dup.data["detail"])

    # Update
    upd = auth_client.patch(
        f"/api/v1/students/me/skills/{skill_id}/",
        {"proficiency_level": "Expert"},
        format="json",
    )
    assert upd.status_code == 200
    assert upd.data["proficiency_level"] == "Expert"

    # Delete
    delete_res = auth_client.delete(f"/api/v1/students/me/skills/{skill_id}/")
    assert delete_res.status_code == 204


@pytest.mark.django_db
def test_courses_experiences_projects_activities_achievements_crud_and_date_validation(auth_client):
    course_cat = CourseCategory.objects.first()
    exp_type = ExperienceType.objects.first()
    proj_cat = ProjectCategory.objects.first()
    act_type = ActivityType.objects.first()
    ach_cat = AchievementCategory.objects.first()
    skill = Skill.objects.first()

    # Invalid course dates (expiration < issue)
    bad_course = auth_client.post(
        "/api/v1/students/me/courses/",
        {
            "title": "Django Course",
            "provider": "Coursera",
            "category": course_cat.id,
            "issue_date": "2025-05-10",
            "expiration_date": "2025-05-01",
        },
        format="json",
    )
    assert bad_course.status_code == 400

    # Valid course
    good_course = auth_client.post(
        "/api/v1/students/me/courses/",
        {
            "title": "Django Course",
            "provider": "Coursera",
            "category": course_cat.id,
            "issue_date": "2025-05-10",
            "credential_url": "https://coursera.org/verify/123",
        },
        format="json",
    )
    assert good_course.status_code == 201

    # Ongoing experience cannot have end_date
    bad_exp = auth_client.post(
        "/api/v1/students/me/experiences/",
        {
            "organization": "Tech Co",
            "role": "Intern",
            "experience_type": exp_type.id,
            "start_date": "2025-06-01",
            "end_date": "2025-08-01",
            "is_ongoing": True,
        },
        format="json",
    )
    assert bad_exp.status_code == 400

    good_exp = auth_client.post(
        "/api/v1/students/me/experiences/",
        {
            "organization": "Tech Co",
            "role": "Intern",
            "experience_type": exp_type.id,
            "start_date": "2025-06-01",
            "is_ongoing": True,
            "skills_gained": [skill.id],
        },
        format="json",
    )
    assert good_exp.status_code == 201

    # Excessive project title / summary rejected
    bad_proj = auth_client.post(
        "/api/v1/students/me/projects/",
        {
            "title": "A" * 105,
            "summary": "Short summary",
            "category": proj_cat.id,
            "start_date": "2025-01-01",
            "status": "Completed",
        },
        format="json",
    )
    assert bad_proj.status_code == 400

    # Valid project
    good_proj = auth_client.post(
        "/api/v1/students/me/projects/",
        {
            "title": "PSU Skill Hub",
            "summary": "Full-stack portfolio system.",
            "category": proj_cat.id,
            "start_date": "2025-01-01",
            "end_date": "2025-03-01",
            "status": "Completed",
            "technologies": [skill.id],
            "repository_url": "https://github.com/example/psu-skill-hub",
        },
        format="json",
    )
    assert good_proj.status_code == 201

    # Valid activity & achievement
    act = auth_client.post(
        "/api/v1/students/me/activities/",
        {
            "title": "Web Security Workshop",
            "organizer": "PSU IEEE",
            "activity_type": act_type.id,
            "date": "2025-04-01",
        },
        format="json",
    )
    assert act.status_code == 201

    ach = auth_client.post(
        "/api/v1/students/me/achievements/",
        {
            "title": "PSU Hackathon",
            "category": ach_cat.id,
            "issuing_organization": "Port Said University",
            "date": "2025-04-15",
            "result": "First Place",
        },
        format="json",
    )
    assert ach.status_code == 201


@pytest.mark.django_db
def test_professional_links_domain_and_protocol_validation(auth_client):
    linkedin = ApprovedPlatform.objects.get(name="LinkedIn")
    github = ApprovedPlatform.objects.get(name="GitHub")

    # Reject javascript: URI
    js_res = auth_client.post(
        "/api/v1/students/me/links/",
        {"platform": linkedin.id, "url": "javascript:alert(1)"},
        format="json",
    )
    assert js_res.status_code == 400

    # Reject plain http://
    http_res = auth_client.post(
        "/api/v1/students/me/links/",
        {"platform": linkedin.id, "url": "http://linkedin.com/in/student"},
        format="json",
    )
    assert http_res.status_code == 400

    # Reject deceptive domain
    evil_res = auth_client.post(
        "/api/v1/students/me/links/",
        {"platform": linkedin.id, "url": "https://linkedin.com.evil.com/in/student"},
        format="json",
    )
    assert evil_res.status_code == 400

    # Reject wrong platform domain
    mismatch_res = auth_client.post(
        "/api/v1/students/me/links/",
        {"platform": github.id, "url": "https://linkedin.com/in/student"},
        format="json",
    )
    assert mismatch_res.status_code == 400

    # Accept valid HTTPS subdomain
    ok_res = auth_client.post(
        "/api/v1/students/me/links/",
        {"platform": linkedin.id, "url": "https://www.linkedin.com/in/ahmed-mohamed"},
        format="json",
    )
    assert ok_res.status_code == 201
