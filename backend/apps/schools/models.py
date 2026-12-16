from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from apps.core.models import BaseModel
from apps.organizations.models import Organization
from apps.students.models import Student


class School(BaseModel):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="schools",
    )
    name = models.CharField(max_length=255)
    address = models.TextField()
    latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    phone = models.CharField(max_length=20, blank=True, default="")
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Escola"
        verbose_name_plural = "Escolas"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Vacancy(BaseModel):
    class Status(models.TextChoices):
        OPEN = "OPEN", "Aberta"
        FULL = "FULL", "Lotada"
        CLOSED = "CLOSED", "Encerrada"

    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="vacancies",
    )
    school_year = models.IntegerField(default=2027)
    total_capacity = models.PositiveIntegerField()
    accessible_capacity = models.PositiveIntegerField()
    occupied_total = models.PositiveIntegerField(default=0)
    occupied_accessible = models.PositiveIntegerField(default=0)
    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.OPEN,
    )

    class Meta:
        verbose_name = "Vaga Escolar"
        verbose_name_plural = "Vagas Escolares"
        ordering = ["-school_year", "school__name"]
        constraints = [
            models.UniqueConstraint(
                fields=["school", "school_year"],
                name="unique_vacancy_school_year",
            )
        ]

    def clean(self):
        if self.accessible_capacity > self.total_capacity:
            raise ValidationError(
                "A capacidade adaptada (accessible_capacity) não pode exceder a capacidade total."
            )

    @property
    def available_total(self) -> int:
        return max(self.total_capacity - self.occupied_total, 0)

    @property
    def available_accessible(self) -> int:
        return max(self.accessible_capacity - self.occupied_accessible, 0)

    def __str__(self) -> str:
        return f"{self.school.name} — {self.school_year} ({self.available_accessible}/{self.accessible_capacity} adaptadas livres)"


class TransportRequest(BaseModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pendente"
        UNDER_REVIEW = "UNDER_REVIEW", "Em Análise"
        APPROVED = "APPROVED", "Aprovada"
        REJECTED = "REJECTED", "Rejeitada"
        CANCELLED = "CANCELLED", "Cancelada"

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="transport_requests",
    )
    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="transport_requests",
    )
    vacancy = models.ForeignKey(
        Vacancy,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transport_requests",
    )
    pickup_address = models.TextField()
    pickup_latitude = models.DecimalField(
        max_digits=10, decimal_places=7, null=True, blank=True
    )
    pickup_longitude = models.DecimalField(
        max_digits=10, decimal_places=7, null=True, blank=True
    )
    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.PENDING,
    )
    requested_at = models.DateTimeField(default=timezone.now)

    class Meta:
        verbose_name = "Solicitação de Transporte"
        verbose_name_plural = "Solicitações de Transporte"
        ordering = ["-requested_at"]

    def __str__(self) -> str:
        return f"{self.student.full_name} → {self.school.name} [{self.status}]"


class Enrollment(BaseModel):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Ativo"
        SUSPENDED = "SUSPENDED", "Suspenso"
        ENDED = "ENDED", "Encerrado"

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    request = models.OneToOneField(
        TransportRequest,
        on_delete=models.PROTECT,
        related_name="enrollment",
    )
    start_date = models.DateField(default=timezone.localdate)
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.ACTIVE,
    )

    class Meta:
        verbose_name = "Vínculo de Transporte (Enrollment)"
        verbose_name_plural = "Vínculos de Transporte (Enrollments)"
        ordering = ["-start_date"]

    def __str__(self) -> str:
        return f"Vínculo Ativo: {self.student.full_name} → {self.school.name}"
