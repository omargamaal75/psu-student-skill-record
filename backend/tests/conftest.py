import io

from django.core.management import call_command
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from PIL import Image
import pytest
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.students.models import StudentProfile


@pytest.fixture
def seed_data(db):
    call_command("seed_initial_data")


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def create_student(db, seed_data):
    def _create(
        email="student1@psu.edu.eg",
        password="StrongPassword123!",
        full_name="Ahmed Mohamed",
        is_public=False,
        is_staff=False,
    ):
        user = User.objects.create_user(
            email=email,
            password=password,
            is_staff=is_staff,
            is_superuser=is_staff,
        )
        profile = StudentProfile.objects.create(
            user=user,
            full_name=full_name,
            faculty="Faculty of Engineering",
            department="Computer Engineering",
            academic_year="Third Year",
            public_slug=StudentProfile.generate_unique_slug(full_name),
            is_public=is_public,
            terms_accepted=True,
            terms_accepted_at=timezone.now(),
        )
        return user, profile

    return _create


@pytest.fixture
def auth_client(api_client, create_student):
    user, profile = create_student()
    api_client.force_authenticate(user=user)
    api_client.user = user
    api_client.profile = profile
    return api_client


def make_test_image(fmt="PNG", size=(200, 200), color=(30, 90, 180), name="test.png"):
    buf = io.BytesIO()
    img = Image.new("RGB", size, color)
    img.save(buf, format=fmt)
    buf.seek(0)
    content_type = f"image/{'jpeg' if fmt == 'JPEG' else fmt.lower()}"
    return SimpleUploadedFile(name, buf.read(), content_type=content_type)
