from django.contrib import admin

from .models import ExperienceType, TrainingExperience


@admin.register(ExperienceType)
class ExperienceTypeAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    list_filter = ("is_active",)


@admin.register(TrainingExperience)
class TrainingExperienceAdmin(admin.ModelAdmin):
    list_display = ("role", "organization", "student", "experience_type", "start_date", "is_ongoing")
    list_filter = ("experience_type", "is_ongoing")
    search_fields = ("role", "organization", "student__full_name")
