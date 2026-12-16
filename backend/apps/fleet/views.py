from rest_framework import viewsets

from apps.accounts.permissions import OrganizationScopedMixin
from apps.fleet.models import Driver, Monitor, Vehicle
from apps.fleet.serializers import DriverSerializer, MonitorSerializer, VehicleSerializer


class VehicleViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    queryset = Vehicle.objects.select_related("organization")
    serializer_class = VehicleSerializer


class DriverViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    queryset = Driver.objects.select_related("organization", "user")
    serializer_class = DriverSerializer


class MonitorViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    queryset = Monitor.objects.select_related("organization", "user")
    serializer_class = MonitorSerializer
