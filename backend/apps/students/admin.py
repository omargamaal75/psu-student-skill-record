from django.contrib import admin

from .models import StudentProfile


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "user",
        "faculty",
        "department",
        "academic_year",
        "public_slug",
        "is_public",
    )
    list_filter = ("faculty", "academic_year", "is_public")
    search_fields = ("full_name", "user__email", "public_slug", "student_id")
