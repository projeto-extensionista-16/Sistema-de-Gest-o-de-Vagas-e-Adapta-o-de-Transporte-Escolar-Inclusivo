from django.db import models

from apps.core.models import BaseModel


class Organization(BaseModel):
    class OrganizationType(models.TextChoices):
        MUNICIPALITY = "MUNICIPALITY", "Prefeitura Municipal"
        SCHOOL_NETWORK = "SCHOOL_NETWORK", "Rede Escolar"
        CONSORTIUM = "CONSORTIUM", "Consórcio Intermunicipal"

    name = models.CharField(max_length=255)
    cnpj = models.CharField(max_length=18, unique=True)
    organization_type = models.CharField(
        max_length=30,
        choices=OrganizationType.choices,
        default=OrganizationType.MUNICIPALITY,
    )
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Organização"
        verbose_name_plural = "Organizações"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name
