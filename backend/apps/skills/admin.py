from django.contrib import admin

from .models import Skill, SkillCategory, SkillRequest, StudentSkill


@admin.register(SkillCategory)
class SkillCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name",)


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("name",)


@admin.register(StudentSkill)
class StudentSkillAdmin(admin.ModelAdmin):
    list_display = ("student", "skill", "proficiency_level", "years_of_experience")
    list_filter = ("proficiency_level", "skill__category")
    search_fields = ("student__full_name", "skill__name")


@admin.register(SkillRequest)
class SkillRequestAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "student", "status", "created_at")
    list_filter = ("status", "category")
    search_fields = ("name", "student__full_name")
