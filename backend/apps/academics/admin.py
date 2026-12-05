from django.contrib import admin

from .models import CourseCategory, CourseCertification


@admin.register(CourseCategory)
class CourseCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    list_filter = ("is_active",)


@admin.register(CourseCertification)
class CourseCertificationAdmin(admin.ModelAdmin):
    list_display = ("title", "provider", "student", "issue_date")
    list_filter = ("category", "issue_date")
    search_fields = ("title", "provider", "student__full_name")
