from django.contrib import admin

from .models import ApprovedPlatform, ProfessionalLink


@admin.register(ApprovedPlatform)
class ApprovedPlatformAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "allowed_domains", "allow_subdomains", "is_active")
    list_filter = ("is_active",)


@admin.register(ProfessionalLink)
class ProfessionalLinkAdmin(admin.ModelAdmin):
    list_display = ("student", "platform", "url", "display_label")
    list_filter = ("platform",)
    search_fields = ("student__full_name", "url", "display_label")
