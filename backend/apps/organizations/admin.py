from django.contrib import admin

from apps.organizations.models import Organization


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ("name", "cnpj", "organization_type", "is_active", "created_at")
    search_fields = ("name", "cnpj")
    list_filter = ("organization_type", "is_active")
