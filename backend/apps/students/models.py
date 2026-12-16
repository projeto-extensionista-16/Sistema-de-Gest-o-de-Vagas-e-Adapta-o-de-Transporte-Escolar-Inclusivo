from django.conf import settings
from django.db import models

from apps.core.models import BaseModel
from apps.organizations.models import Organization


class Student(BaseModel):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="students",
    )
    full_name = models.CharField(max_length=255)
    birth_date = models.DateField()
    registration_number = models.CharField(max_length=50)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Aluno"
        verbose_name_plural = "Alunos"
        ordering = ["full_name"]
        constraints = [
            models.UniqueConstraint(
                fields=["organization", "registration_number"],
                name="unique_student_registration_per_org",
            )
        ]

    def __str__(self) -> str:
        return f"{self.full_name} ({self.registration_number})"


class Guardian(BaseModel):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="guardians",
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="guardian_profile",
    )
    full_name = models.CharField(max_length=255)
    cpf = models.CharField(max_length=14)
    phone = models.CharField(max_length=20)
    email = models.EmailField(max_length=255, blank=True, default="")
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Responsável"
        verbose_name_plural = "Responsáveis"
        ordering = ["full_name"]

    def __str__(self) -> str:
        return self.full_name


class StudentGuardian(BaseModel):
    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="guardian_links",
    )
    guardian = models.ForeignKey(
        Guardian,
        on_delete=models.CASCADE,
        related_name="student_links",
    )
    relationship = models.CharField(max_length=50)
    is_primary = models.BooleanField(default=False)
    can_receive_notifications = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Vínculo Aluno-Responsável"
        verbose_name_plural = "Vínculos Aluno-Responsável"
        constraints = [
            models.UniqueConstraint(
                fields=["student", "guardian"],
                name="unique_student_guardian_link",
            )
        ]

    def __str__(self) -> str:
        return f"{self.student.full_name} ↔ {self.guardian.full_name} ({self.relationship})"


class StudentNeed(BaseModel):
    class WheelchairType(models.TextChoices):
        NONE = "NONE", "Não utiliza cadeira de rodas"
        MANUAL = "MANUAL", "Cadeira de Rodas Manual"
        MOTORIZED = "MOTORIZED", "Cadeira de Rodas Motorizada"
        ADAPTED_STROLLER = "ADAPTED_STROLLER", "Carrinho Adaptado"

    student = models.OneToOneField(
        Student,
        on_delete=models.CASCADE,
        related_name="need",
    )
    wheelchair_type = models.CharField(
        max_length=50,
        choices=WheelchairType.choices,
        default=WheelchairType.NONE,
    )
    requires_companion = models.BooleanField(default=False)
    boarding_assistance = models.BooleanField(default=True)
    mobility_notes = models.TextField(blank=True, default="")

    class Meta:
        verbose_name = "Necessidade de Deslocamento"
        verbose_name_plural = "Necessidades de Deslocamento"

    def __str__(self) -> str:
        return f"Necessidades de {self.student.full_name} ({self.get_wheelchair_type_display()})"
