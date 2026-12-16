from django.contrib import admin

from apps.students.models import Guardian, Student, StudentGuardian, StudentNeed


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("full_name", "registration_number", "birth_date", "organization", "is_active")
    search_fields = ("full_name", "registration_number")
    list_filter = ("is_active", "organization")


@admin.register(Guardian)
class GuardianAdmin(admin.ModelAdmin):
    list_display = ("full_name", "cpf", "phone", "email", "is_active")
    search_fields = ("full_name", "cpf", "email")


@admin.register(StudentGuardian)
class StudentGuardianAdmin(admin.ModelAdmin):
    list_display = ("student", "guardian", "relationship", "is_primary", "can_receive_notifications")


@admin.register(StudentNeed)
class StudentNeedAdmin(admin.ModelAdmin):
    list_display = ("student", "wheelchair_type", "requires_companion", "boarding_assistance")
    list_filter = ("wheelchair_type", "requires_companion", "boarding_assistance")
