from django.db import transaction
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import OrganizationScopedMixin
from apps.schools.models import Enrollment, School, TransportRequest, Vacancy
from apps.schools.serializers import (
    EnrollmentSerializer,
    SchoolSerializer,
    TransportRequestSerializer,
    VacancySerializer,
)


class SchoolViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    queryset = School.objects.select_related("organization")
    serializer_class = SchoolSerializer


class VacancyViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    organization_lookup = "school__organization_id"
    queryset = Vacancy.objects.select_related("school")
    serializer_class = VacancySerializer


class TransportRequestViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    organization_lookup = "student__organization_id"
    queryset = TransportRequest.objects.select_related(
        "student__need", "school", "vacancy", "enrollment"
    )
    serializer_class = TransportRequestSerializer

    @action(detail=True, methods=["post"], url_path="approve")
    def approve(self, request, pk=None):
        """
        Atomically approves a TransportRequest, updates Vacancy occupancy,
        and creates the active Enrollment (US07).
        """
        with transaction.atomic():
            tr = (
                self.get_queryset()
                .select_for_update()
                .get(pk=pk)
            )
            if tr.status == TransportRequest.Status.APPROVED:
                return Response(
                    {"detail": "Esta solicitação já foi aprovada."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            vacancy = tr.vacancy
            if vacancy is None:
                vacancy = (
                    Vacancy.objects.select_for_update()
                    .filter(school=tr.school, status=Vacancy.Status.OPEN)
                    .first()
                )
            else:
                vacancy = Vacancy.objects.select_for_update().get(pk=vacancy.pk)

            need = getattr(tr.student, "need", None)
            needs_accessible = bool(
                need and need.wheelchair_type != "NONE"
            )

            if vacancy:
                if vacancy.occupied_total >= vacancy.total_capacity:
                    return Response(
                        {"detail": "Não há vagas totais disponíveis nesta escola."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if needs_accessible and vacancy.occupied_accessible >= vacancy.accessible_capacity:
                    return Response(
                        {"detail": "Não há vagas adaptadas disponíveis para cadeira de rodas nesta escola."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                vacancy.occupied_total += 1
                if needs_accessible:
                    vacancy.occupied_accessible += 1
                if vacancy.occupied_total >= vacancy.total_capacity:
                    vacancy.status = Vacancy.Status.FULL
                vacancy.save()
                tr.vacancy = vacancy

            tr.status = TransportRequest.Status.APPROVED
            tr.save()

            enrollment, _ = Enrollment.objects.get_or_create(
                request=tr,
                defaults={
                    "student": tr.student,
                    "school": tr.school,
                    "start_date": timezone.localdate(),
                    "status": Enrollment.Status.ACTIVE,
                },
            )

        return Response(
            {
                "detail": "Solicitação aprovada e vínculo de transporte (Enrollment) criado com sucesso.",
                "request": TransportRequestSerializer(tr, context={"request": request}).data,
                "enrollment": EnrollmentSerializer(enrollment, context={"request": request}).data,
            },
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=["post"], url_path="reject")
    def reject(self, request, pk=None):
        tr = self.get_object()
        if tr.status == TransportRequest.Status.APPROVED:
            return Response(
                {"detail": "Não é possível rejeitar uma solicitação já aprovada."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        tr.status = TransportRequest.Status.REJECTED
        tr.save()
        return Response(
            TransportRequestSerializer(tr, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )


class EnrollmentViewSet(OrganizationScopedMixin, viewsets.ModelViewSet):
    organization_lookup = "student__organization_id"
    queryset = Enrollment.objects.select_related("student", "school", "request")
    serializer_class = EnrollmentSerializer
