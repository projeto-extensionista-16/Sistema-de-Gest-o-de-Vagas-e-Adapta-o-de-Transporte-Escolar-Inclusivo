from django.contrib import admin

from apps.schools.models import Enrollment, School, TransportRequest, Vacancy


@admin.register(School)
class SchoolAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "latitude", "longitude", "is_active")
    search_fields = ("name", "address")


@admin.register(Vacancy)
class VacancyAdmin(admin.ModelAdmin):
    list_display = (
        "school",
        "school_year",
        "occupied_total",
        "total_capacity",
        "occupied_accessible",
        "accessible_capacity",
        "status",
    )
    list_filter = ("school_year", "status")


@admin.register(TransportRequest)
class TransportRequestAdmin(admin.ModelAdmin):
    list_display = ("student", "school", "status", "requested_at")
    list_filter = ("status", "school")


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ("student", "school", "start_date", "end_date", "status")
    list_filter = ("status", "school")
