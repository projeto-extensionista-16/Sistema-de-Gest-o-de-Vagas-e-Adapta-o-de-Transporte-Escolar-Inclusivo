from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.core.models import BaseModel
from apps.organizations.models import Organization


class Vehicle(BaseModel):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="vehicles",
    )
    plate = models.CharField(max_length=10)
    model = models.CharField(max_length=100)
    brand = models.CharField(max_length=100)
    manufacturing_year = models.PositiveIntegerField()
    passenger_capacity = models.PositiveIntegerField()
    wheelchair_capacity = models.PositiveIntegerField(default=0)
    has_hydraulic_lift = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Veículo"
        verbose_name_plural = "Veículos"
        ordering = ["plate"]
        constraints = [
            models.UniqueConstraint(
                fields=["organization", "plate"],
                name="unique_vehicle_plate_per_org",
            )
        ]

    def __str__(self) -> str:
        lift = "c/ Elevador" if self.has_hydraulic_lift else "Padrão"
        return f"{self.plate} — {self.brand} {self.model} ({lift})"


class Driver(BaseModel):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="drivers",
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="driver_profile",
    )
    full_name = models.CharField(max_length=255)
    cpf = models.CharField(max_length=14)
    cnh_number = models.CharField(max_length=30)
    cnh_category = models.CharField(max_length=5, default="D")
    cnh_expiration = models.DateField()
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Motorista"
        verbose_name_plural = "Motoristas"
        ordering = ["full_name"]

    @property
    def is_cnh_expired(self) -> bool:
        return self.cnh_expiration < timezone.localdate()

    def __str__(self) -> str:
        return f"{self.full_name} (CNH {self.cnh_category})"


class Monitor(BaseModel):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="monitors",
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="monitor_profile",
    )
    full_name = models.CharField(max_length=255)
    cpf = models.CharField(max_length=14)
    phone = models.CharField(max_length=20)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Monitor"
        verbose_name_plural = "Monitores"
        ordering = ["full_name"]

    def __str__(self) -> str:
        return self.full_name
