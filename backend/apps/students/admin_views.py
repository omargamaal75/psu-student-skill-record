from django.utils import timezone
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.academics.models import CourseCategory, CourseCertification
from apps.academics.serializers import CourseCategorySerializer
from apps.accounts.models import User
from apps.accounts.serializers import AdminUserAccountSerializer
from apps.achievements.models import Achievement, AchievementCategory
from apps.achievements.serializers import AchievementCategorySerializer
from apps.activities.models import Activity, ActivityType
from apps.activities.serializers import ActivityTypeSerializer
from apps.common.permissions import IsAdminUserOnly
from apps.experiences.models import ExperienceType, TrainingExperience
from apps.experiences.serializers import ExperienceTypeSerializer
from apps.professional_links.models import ApprovedPlatform
from apps.professional_links.serializers import ApprovedPlatformSerializer
from apps.projects.models import Project, ProjectCategory
from apps.projects.serializers import ProjectCategorySerializer
from apps.skills.models import Skill, SkillCategory, SkillRequest, SkillRequestStatus
from apps.skills.serializers import (
    SkillCategorySerializer,
    SkillRequestSerializer,
    SkillSerializer,
)
from apps.students.models import StudentProfile


class AdminOverviewView(APIView):
    permission_classes = [IsAdminUserOnly]

    def get(self, request):
        return Response(
            {
                "total_students": User.objects.filter(is_staff=False).count(),
                "active_students": User.objects.filter(is_staff=False, is_active=True).count(),
                "public_profiles": StudentProfile.objects.filter(
                    is_public=True, user__is_active=True
                ).count(),
                "total_approved_skills": Skill.objects.filter(is_active=True).count(),
                "pending_skill_requests": SkillRequest.objects.filter(
                    status=SkillRequestStatus.PENDING
                ).count(),
                "total_courses": CourseCertification.objects.count(),
                "total_experiences": TrainingExperience.objects.count(),
                "total_projects": Project.objects.count(),
                "total_activities": Activity.objects.count(),
                "total_achievements": Achievement.objects.count(),
            }
        )


class AdminStudentListView(generics.ListAPIView):
    permission_classes = [IsAdminUserOnly]
    serializer_class = AdminUserAccountSerializer
    search_fields = (
        "email",
        "profile__full_name",
        "profile__faculty",
        "profile__department",
        "profile__student_id",
    )
    filterset_fields = ("is_active", "is_staff")
    ordering_fields = ("date_joined", "email")

    def get_queryset(self):
        return User.objects.select_related("profile").order_by("-date_joined")


class AdminStudentDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAdminUserOnly]
    serializer_class = AdminUserAccountSerializer

    def get_queryset(self):
        return User.objects.select_related("profile")

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.id == request.user.id and request.data.get("is_active") is False:
            return Response(
                {"detail": "You cannot deactivate your own administrator account."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().update(request, *args, **kwargs)


class AdminSkillCategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = SkillCategorySerializer
    pagination_class = None
    queryset = SkillCategory.objects.all().order_by("name")


class AdminSkillViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = SkillSerializer
    search_fields = ("name", "category__name")
    filterset_fields = ("category", "is_active")
    queryset = Skill.objects.select_related("category").all().order_by("category__name", "name")


class AdminSkillRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = SkillRequestSerializer
    filterset_fields = ("status", "category")
    search_fields = ("name", "student__full_name")
    queryset = SkillRequest.objects.select_related("student", "category").all()

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        skill_req = self.get_object()
        if skill_req.status != SkillRequestStatus.PENDING:
            return Response(
                {"detail": "This skill request has already been reviewed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        skill, _ = Skill.objects.get_or_create(
            name__iexact=skill_req.name,
            defaults={"name": skill_req.name, "category": skill_req.category, "is_active": True},
        )
        if not skill.is_active:
            skill.is_active = True
            skill.save(update_fields=["is_active"])
        skill_req.status = SkillRequestStatus.APPROVED
        skill_req.admin_note = request.data.get("admin_note", "Approved by administrator.")
        skill_req.reviewed_at = timezone.now()
        skill_req.save(update_fields=["status", "admin_note", "reviewed_at"])
        return Response(self.get_serializer(skill_req).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        skill_req = self.get_object()
        if skill_req.status != SkillRequestStatus.PENDING:
            return Response(
                {"detail": "This skill request has already been reviewed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        reason = (request.data.get("admin_note") or "").strip()
        if not reason:
            return Response(
                {"detail": "Please provide a reason for rejection."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        skill_req.status = SkillRequestStatus.REJECTED
        skill_req.admin_note = reason
        skill_req.reviewed_at = timezone.now()
        skill_req.save(update_fields=["status", "admin_note", "reviewed_at"])
        return Response(self.get_serializer(skill_req).data)


class AdminCourseCategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = CourseCategorySerializer
    pagination_class = None
    queryset = CourseCategory.objects.all().order_by("name")


class AdminExperienceTypeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = ExperienceTypeSerializer
    pagination_class = None
    queryset = ExperienceType.objects.all().order_by("name")


class AdminProjectCategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = ProjectCategorySerializer
    pagination_class = None
    queryset = ProjectCategory.objects.all().order_by("name")


class AdminActivityTypeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = ActivityTypeSerializer
    pagination_class = None
    queryset = ActivityType.objects.all().order_by("name")


class AdminAchievementCategoryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = AchievementCategorySerializer
    pagination_class = None
    queryset = AchievementCategory.objects.all().order_by("name")


class AdminApprovedPlatformViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserOnly]
    serializer_class = ApprovedPlatformSerializer
    pagination_class = None
    queryset = ApprovedPlatform.objects.all().order_by("name")
