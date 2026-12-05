from django.db.models import Prefetch
from django.http import Http404
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.academics.models import CourseCertification
from apps.achievements.models import Achievement
from apps.activities.models import Activity
from apps.experiences.models import TrainingExperience
from apps.professional_links.models import ProfessionalLink
from apps.projects.models import Project
from apps.skills.models import StudentSkill

from .models import StudentProfile
from .serializers import PublicStudentProfileSerializer, StudentProfileSerializer
from .services import get_dashboard_overview


def _optimized_profile_queryset():
    return StudentProfile.objects.select_related("user").prefetch_related(
        Prefetch(
            "skills",
            queryset=StudentSkill.objects.select_related("skill", "skill__category"),
        ),
        Prefetch(
            "courses",
            queryset=CourseCertification.objects.select_related("category"),
        ),
        Prefetch(
            "experiences",
            queryset=TrainingExperience.objects.select_related(
                "experience_type"
            ).prefetch_related("skills_gained__category"),
        ),
        Prefetch(
            "projects",
            queryset=Project.objects.select_related("category").prefetch_related(
                "technologies__category"
            ),
        ),
        Prefetch(
            "activities",
            queryset=Activity.objects.select_related("activity_type"),
        ),
        Prefetch(
            "achievements",
            queryset=Achievement.objects.select_related("category"),
        ),
        Prefetch(
            "professional_links",
            queryset=ProfessionalLink.objects.select_related("platform"),
        ),
    )


class StudentMeView(generics.RetrieveUpdateAPIView):
    serializer_class = StudentProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return StudentProfile.objects.select_related("user").get(user=self.request.user)


class StudentMePreviewView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = _optimized_profile_queryset().get(user=request.user)
        serializer = PublicStudentProfileSerializer(profile, context={"request": request})
        return Response(serializer.data)


class DashboardOverviewView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = StudentProfile.objects.select_related("user").get(user=request.user)
        data = get_dashboard_overview(profile)
        return Response(data)


class PublicStudentProfileView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        profile = (
            _optimized_profile_queryset()
            .filter(public_slug=slug, is_public=True, user__is_active=True)
            .first()
        )
        if profile is None:
            raise Http404("Student profile not found or is set to private.")
        serializer = PublicStudentProfileSerializer(profile, context={"request": request})
        return Response(serializer.data)
