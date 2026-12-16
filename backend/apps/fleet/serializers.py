from django.utils import timezone
from rest_framework import serializers

from apps.fleet.models import Driver, Monitor, Vehicle


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = [
            "id",
            "organization",
            "plate",
            "model",
            "brand",
            "manufacturing_year",
            "passenger_capacity",
            "wheelchair_capacity",
            "has_hydraulic_lift",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {"organization": {"required": False}}


class DriverSerializer(serializers.ModelSerializer):
    is_cnh_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = Driver
        fields = [
            "id",
            "organization",
            "user",
            "full_name",
            "cpf",
            "cnh_number",
            "cnh_category",
            "cnh_expiration",
            "is_cnh_expired",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "is_cnh_expired", "created_at", "updated_at"]
        extra_kwargs = {"organization": {"required": False}}

    def validate_cnh_expiration(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError(
                "A CNH informada está vencida. Motoristas com CNH expirada não podem ser ativados."
            )
        return value


class MonitorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Monitor
        fields = [
            "id",
            "organization",
            "user",
            "full_name",
            "cpf",
            "phone",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {"organization": {"required": False}}
