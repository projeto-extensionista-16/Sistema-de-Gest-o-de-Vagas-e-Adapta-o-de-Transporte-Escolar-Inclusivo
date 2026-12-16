from rest_framework import viewsets

from apps.accounts.permissions import OrganizationScopedMixin
from apps.students.models import Guardian, Student, StudentGuardian, StudentNeed
from apps.students.serializers import (
    GuardianSerializer,
    StudentGuardianSerializer,
    StudentNeedSerializer,
    StudentSerializer,
)


class StudentViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    queryset = Student.objects.select_related("need", "organization").prefetch_related(
        "guardian_links__guardian"
    )
    serializer_class = StudentSerializer


class GuardianViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    queryset = Guardian.objects.select_related("organization", "user")
    serializer_class = GuardianSerializer


class StudentGuardianViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    organization_lookup = "student__organization_id"
    queryset = StudentGuardian.objects.select_related("student", "guardian")
    serializer_class = StudentGuardianSerializer


class StudentNeedViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    organization_lookup = "student__organization_id"
    queryset = StudentNeed.objects.select_related("student")
    serializer_class = StudentNeedSerializer
