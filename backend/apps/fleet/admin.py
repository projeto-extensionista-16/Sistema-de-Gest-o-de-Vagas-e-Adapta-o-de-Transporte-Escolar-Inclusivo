from django.contrib import admin

from apps.fleet.models import Driver, Monitor, Vehicle


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = (
        "plate",
        "brand",
        "model",
        "passenger_capacity",
        "wheelchair_capacity",
        "has_hydraulic_lift",
        "is_active",
    )
    list_filter = ("has_hydraulic_lift", "is_active")
    search_fields = ("plate", "model", "brand")


@admin.register(Driver)
class DriverAdmin(admin.ModelAdmin):
    list_display = ("full_name", "cnh_number", "cnh_category", "cnh_expiration", "is_active")
    search_fields = ("full_name", "cpf", "cnh_number")


@admin.register(Monitor)
class MonitorAdmin(admin.ModelAdmin):
    list_display = ("full_name", "cpf", "phone", "is_active")
    search_fields = ("full_name", "cpf")
