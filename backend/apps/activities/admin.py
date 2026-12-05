from django.contrib import admin

from .models import Activity, ActivityType


@admin.register(ActivityType)
class ActivityTypeAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    list_filter = ("is_active",)


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ("title", "organizer", "activity_type", "student", "date")
    list_filter = ("activity_type", "date")
    search_fields = ("title", "organizer", "student__full_name")
