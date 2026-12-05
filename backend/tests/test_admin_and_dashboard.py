import pytest

from apps.skills.models import Skill, SkillCategory, SkillRequest


@pytest.mark.django_db
def test_dashboard_overview_calculates_real_stats_and_completion(auth_client):
    res = auth_client.get("/api/v1/dashboard/overview/")
    assert res.status_code == 200
    assert res.data["stats"]["total_skills"] == 0
    assert res.data["profile_completion"]["percentage"] == 0

    # Add a skill and complete bio/title
    python_skill = Skill.objects.get(name="Python")
    auth_client.post(
        "/api/v1/students/me/skills/",
        {"skill": python_skill.id, "proficiency_level": "Intermediate"},
        format="json",
    )
    auth_client.patch(
        "/api/v1/students/me/",
        {"bio": "Building clean software", "professional_title": "Software Student"},
        format="json",
    )

    res2 = auth_client.get("/api/v1/dashboard/overview/")
    assert res2.status_code == 200
    assert res2.data["stats"]["total_skills"] == 1
    assert res2.data["profile_completion"]["percentage"] == 35  # 20% profile + 15% skill
    assert len(res2.data["recent_activity"]) == 1


@pytest.mark.django_db
def test_admin_student_management_and_skill_request_approval(api_client, create_student):
    student_user, _ = create_student(email="stu@psu.edu.eg", full_name="Normal Student")
    admin_user, _ = create_student(
        email="admin@psu.edu.eg", full_name="Platform Admin", is_staff=True
    )

    # Student submits a skill request
    student_client = type(api_client)()
    student_client.force_authenticate(user=student_user)
    cat = SkillCategory.objects.first()
    req_res = student_client.post(
        "/api/v1/students/me/skill-requests/",
        {"name": "Rust", "category": cat.id, "justification": "Used in systems course."},
        format="json",
    )
    assert req_res.status_code == 201
    req_id = req_res.data["id"]

    # Admin approves skill request -> Skill is created in catalog
    admin_client = type(api_client)()
    admin_client.force_authenticate(user=admin_user)

    overview = admin_client.get("/api/v1/admin/overview/")
    assert overview.status_code == 200
    assert overview.data["pending_skill_requests"] == 1

    approve_res = admin_client.post(
        f"/api/v1/admin/skill-requests/{req_id}/approve/",
        {"admin_note": "Approved for systems engineering."},
        format="json",
    )
    assert approve_res.status_code == 200
    assert approve_res.data["status"] == "Approved"
    assert Skill.objects.filter(name="Rust", is_active=True).exists()

    # Admin deactivates student account
    deact_res = admin_client.patch(
        f"/api/v1/admin/students/{student_user.id}/",
        {"is_active": False},
        format="json",
    )
    assert deact_res.status_code == 200
    student_user.refresh_from_db()
    assert student_user.is_active is False

    # Deactivated student cannot log in
    anon = type(api_client)()
    login_res = anon.post(
        "/api/v1/auth/login/",
        {"email": "stu@psu.edu.eg", "password": "StrongPassword123!"},
        format="json",
    )
    assert login_res.status_code == 400
    assert "deactivated" in str(login_res.data["detail"]).lower()
