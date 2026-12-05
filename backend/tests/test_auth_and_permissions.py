import pytest
from django.conf import settings

from apps.accounts.models import User


@pytest.mark.django_db
def test_registration_login_refresh_and_logout(api_client, seed_data):
    register_payload = {
        "full_name": "Sara Hassan",
        "email": "sara.hassan@psu.edu.eg",
        "student_id": "20220155",
        "faculty": "Faculty of Engineering",
        "department": "Computer & Control",
        "academic_year": "Fourth Year",
        "password": "ComplexPassword123!",
        "confirm_password": "ComplexPassword123!",
        "terms_accepted": True,
    }
    res = api_client.post("/api/v1/auth/register/", register_payload, format="json")
    assert res.status_code == 201
    assert res.data["user"]["email"] == "sara.hassan@psu.edu.eg"
    assert settings.AUTH_COOKIE_ACCESS in res.cookies
    assert settings.AUTH_COOKIE_REFRESH in res.cookies
    assert res.cookies[settings.AUTH_COOKIE_ACCESS]["httponly"] is True

    # Duplicate email rejected
    dup_res = api_client.post("/api/v1/auth/register/", register_payload, format="json")
    assert dup_res.status_code == 400

    # Protected endpoint accessible via cookie
    me_res = api_client.get("/api/v1/auth/me/")
    assert me_res.status_code == 200
    assert me_res.data["full_name"] == "Sara Hassan"

    # Logout clears cookies
    csrf_res = api_client.get("/api/v1/auth/csrf/")
    csrf_token = csrf_res.data["csrfToken"]
    logout_res = api_client.post(
        "/api/v1/auth/logout/",
        {},
        format="json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )
    assert logout_res.status_code == 200
    assert logout_res.cookies[settings.AUTH_COOKIE_ACCESS].value == ""

    # Unauthenticated access rejected
    unauth_client = type(api_client)()
    assert unauth_client.get("/api/v1/auth/me/").status_code == 401

    # Invalid password rejected
    bad_login = unauth_client.post(
        "/api/v1/auth/login/",
        {"email": "sara.hassan@psu.edu.eg", "password": "WrongPassword!"},
        format="json",
    )
    assert bad_login.status_code == 400

    # Valid login + token refresh
    good_login = unauth_client.post(
        "/api/v1/auth/login/",
        {"email": "sara.hassan@psu.edu.eg", "password": "ComplexPassword123!", "remember_me": True},
        format="json",
    )
    assert good_login.status_code == 200
    csrf_token = unauth_client.get("/api/v1/auth/csrf/").data["csrfToken"]
    refresh_res = unauth_client.post(
        "/api/v1/auth/token/refresh/",
        {},
        format="json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )
    assert refresh_res.status_code == 200


@pytest.mark.django_db
def test_terms_must_be_accepted_on_register(api_client, seed_data):
    res = api_client.post(
        "/api/v1/auth/register/",
        {
            "full_name": "Omar Ali",
            "email": "omar@psu.edu.eg",
            "faculty": "Faculty of Science",
            "department": "Mathematics",
            "academic_year": "Second Year",
            "password": "ComplexPassword123!",
            "confirm_password": "ComplexPassword123!",
            "terms_accepted": False,
        },
        format="json",
    )
    assert res.status_code == 400


@pytest.mark.django_db
def test_student_isolation_between_accounts(api_client, create_student):
    from apps.projects.models import Project, ProjectCategory

    user_a, profile_a = create_student(email="a@psu.edu.eg", full_name="Student A")
    user_b, profile_b = create_student(email="b@psu.edu.eg", full_name="Student B")
    cat = ProjectCategory.objects.first()

    proj_b = Project.objects.create(
        student=profile_b,
        title="Secret Project B",
        summary="Only belongs to student B",
        category=cat,
        start_date="2025-01-10",
        status="Completed",
    )

    api_client.force_authenticate(user=user_a)
    list_res = api_client.get("/api/v1/students/me/projects/")
    assert list_res.status_code == 200
    assert list_res.data["count"] == 0

    detail_res = api_client.get(f"/api/v1/students/me/projects/{proj_b.id}/")
    assert detail_res.status_code == 404

    patch_res = api_client.patch(
        f"/api/v1/students/me/projects/{proj_b.id}/",
        {"title": "Hacked"},
        format="json",
    )
    assert patch_res.status_code == 404

    del_res = api_client.delete(f"/api/v1/students/me/projects/{proj_b.id}/")
    assert del_res.status_code == 404
    assert Project.objects.filter(id=proj_b.id).exists()


@pytest.mark.django_db
def test_regular_student_cannot_access_admin_endpoints(auth_client):
    res = auth_client.get("/api/v1/admin/overview/")
    assert res.status_code == 403

    res_students = auth_client.get("/api/v1/admin/students/")
    assert res_students.status_code == 403
