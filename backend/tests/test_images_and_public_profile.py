from django.core.files.uploadedfile import SimpleUploadedFile
import pytest

from apps.projects.models import ProjectCategory
from tests.conftest import make_test_image


@pytest.mark.django_db
def test_image_upload_validation_and_private_media_isolation(auth_client, api_client, create_student):
    proj_cat = ProjectCategory.objects.first()

    # Reject non-image disguised as .jpg
    fake_jpg = SimpleUploadedFile("fake.jpg", b"<html>not an image</html>", content_type="image/jpeg")
    bad_fmt = auth_client.post(
        "/api/v1/students/me/projects/",
        {
            "title": "Fake Image Project",
            "summary": "Summary",
            "category": proj_cat.id,
            "start_date": "2025-01-01",
            "status": "Completed",
            "cover_image": fake_jpg,
        },
        format="multipart",
    )
    assert bad_fmt.status_code == 400

    # Reject SVG
    svg_file = SimpleUploadedFile("icon.svg", b"<svg></svg>", content_type="image/svg+xml")
    bad_svg = auth_client.post(
        "/api/v1/students/me/projects/",
        {
            "title": "SVG Project",
            "summary": "Summary",
            "category": proj_cat.id,
            "start_date": "2025-01-01",
            "status": "Completed",
            "cover_image": svg_file,
        },
        format="multipart",
    )
    assert bad_svg.status_code == 400

    # Reject > 500 KB real PNG image
    import io
    import os
    from PIL import Image

    buf = io.BytesIO()
    # Uncompressed noisy RGB image > 500 KB
    raw = os.urandom(650 * 650 * 3)
    big_img = Image.frombytes("RGB", (650, 650), raw)
    big_img.save(buf, format="PNG")
    buf.seek(0)
    assert buf.getbuffer().nbytes > 512000
    huge_file = SimpleUploadedFile("huge.png", buf.read(), content_type="image/png")
    bad_size = auth_client.post(
        "/api/v1/students/me/projects/",
        {
            "title": "Huge Project",
            "summary": "Summary",
            "category": proj_cat.id,
            "start_date": "2025-01-01",
            "status": "Completed",
            "cover_image": huge_file,
        },
        format="multipart",
    )
    assert bad_size.status_code == 400
    assert "exceeds the allowed size" in str(bad_size.data["detail"])

    # Valid PNG upload succeeds
    valid_img = make_test_image(fmt="PNG", name="cover.png")
    ok_res = auth_client.post(
        "/api/v1/students/me/projects/",
        {
            "title": "Valid Cover Project",
            "summary": "Valid summary",
            "category": proj_cat.id,
            "start_date": "2025-01-01",
            "status": "Completed",
            "cover_image": valid_img,
        },
        format="multipart",
    )
    assert ok_res.status_code == 201
    image_url = ok_res.data["cover_image"]
    assert "/api/v1/media/" in image_url
    media_path = "/api/v1/media/" + image_url.split("/api/v1/media/")[1]

    # Owner can access their private upload
    assert auth_client.get(media_path).status_code == 200

    # Another student CANNOT access private upload while profile is private
    other_user, _ = create_student(email="other@psu.edu.eg", full_name="Other Student")
    other_client = type(api_client)()
    other_client.force_authenticate(user=other_user)
    assert other_client.get(media_path).status_code == 403

    # Anonymous user CANNOT access private upload
    anon_client = type(api_client)()
    assert anon_client.get(media_path).status_code == 403

    # Once owner sets profile to public, image is accessible
    auth_client.patch("/api/v1/students/me/", {"is_public": True}, format="json")
    assert anon_client.get(media_path).status_code == 200


@pytest.mark.django_db
def test_public_profile_visibility_and_privacy(auth_client, api_client):
    slug = auth_client.profile.public_slug
    anon = type(api_client)()

    # Private by default -> 404
    assert anon.get(f"/api/v1/public/students/{slug}/").status_code == 404

    # Make public -> 200, email hidden by default
    auth_client.patch("/api/v1/students/me/", {"is_public": True, "bio": "Engineering student"}, format="json")
    pub_res = anon.get(f"/api/v1/public/students/{slug}/")
    assert pub_res.status_code == 200
    assert pub_res.data["full_name"] == "Ahmed Mohamed"
    assert pub_res.data["email"] is None
    assert "student_id" not in pub_res.data
