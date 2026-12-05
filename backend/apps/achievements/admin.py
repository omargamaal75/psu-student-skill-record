from django.contrib import admin

from .models import Achievement, AchievementCategory


@admin.register(AchievementCategory)
class AchievementCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    list_filter = ("is_active",)


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "issuing_organization", "student", "date", "result")
    list_filter = ("category", "date")
    search_fields = ("title", "issuing_organization", "student__full_name")
