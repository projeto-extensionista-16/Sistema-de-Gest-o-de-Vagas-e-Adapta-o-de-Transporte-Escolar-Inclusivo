from datetime import date, timedelta

from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import OrganizationMembership, User
from apps.organizations.models import Organization
from apps.schools.models import Enrollment, School, TransportRequest, Vacancy
from apps.students.models import Student


class CoreM2IntegrationTests(TestCase):
    def setUp(self):
        call_command("seed_demo")
        self.client = APIClient()

    def _login(self, email: str, password: str = "Demo@2027"):
        res = self.client.post(
            "/api/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        token = res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return res.data

    def test_us03_jwt_login_and_me_profile(self):
        self._login("fernando.gestor@prefeitura.gov.br")
        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["primary_role"], "FLEET_MANAGER")
        self.assertTrue(me.data["can_view_sensitive_mobility_notes"])

    def test_us03_multi_tenant_isolation(self):
        other_org = Organization.objects.create(
            name="Prefeitura Vizinha",
            cnpj="99.999.999/0001-99",
        )
        other_user = User.objects.create_user(
            email="gestor@outra.gov.br",
            password="Demo@2027",
            full_name="Gestor Outra Cidade",
        )
        OrganizationMembership.objects.create(
            organization=other_org,
            user=other_user,
            role=OrganizationMembership.Role.FLEET_MANAGER,
        )
        self._login("gestor@outra.gov.br")
        res = self.client.get("/api/students/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["count"], 0)

    def test_us04_lgpd_mobility_notes_redaction(self):
        # Fleet manager sees real notes
        self._login("fernando.gestor@prefeitura.gov.br")
        res_mgr = self.client.get("/api/students/")
        mateus_mgr = next(s for s in res_mgr.data["results"] if "Mateus" in s["full_name"])
        self.assertIn("Tetraplegia", mateus_mgr["need"]["mobility_notes"])

        # Driver does not see sensitive notes
        self._login("valdir.motorista@frota.gov.br")
        res_drv = self.client.get("/api/students/")
        mateus_drv = next(s for s in res_drv.data["results"] if "Mateus" in s["full_name"])
        self.assertEqual(mateus_drv["need"]["mobility_notes"], "[Acesso restrito — LGPD]")

    def test_us05_vacancy_capacity_validation(self):
        self._login("fernando.gestor@prefeitura.gov.br")
        school = School.objects.first()
        res = self.client.post(
            "/api/vacancies/",
            {
                "school": str(school.id),
                "school_year": 2028,
                "total_capacity": 10,
                "accessible_capacity": 15,
            },
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn("accessible_capacity", res.data)

    def test_us06_driver_expired_cnh_blocked(self):
        self._login("fernando.gestor@prefeitura.gov.br")
        res = self.client.post(
            "/api/fleet/drivers/",
            {
                "full_name": "Motorista CNH Vencida",
                "cpf": "000.111.222-33",
                "cnh_number": "999888777",
                "cnh_category": "D",
                "cnh_expiration": str(date.today() - timedelta(days=5)),
            },
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn("cnh_expiration", res.data)

    def test_us07_atomic_request_approval_creates_enrollment(self):
        self._login("fernando.gestor@prefeitura.gov.br")
        pending = TransportRequest.objects.filter(
            status=TransportRequest.Status.PENDING
        ).first()
        self.assertIsNotNone(pending)
        before_occ = pending.vacancy.occupied_accessible

        res = self.client.post(f"/api/requests/{pending.id}/approve/")
        self.assertEqual(res.status_code, 200)

        pending.refresh_from_db()
        pending.vacancy.refresh_from_db()
        self.assertEqual(pending.status, TransportRequest.Status.APPROVED)
        self.assertEqual(pending.vacancy.occupied_accessible, before_occ + 1)
        self.assertTrue(Enrollment.objects.filter(request=pending).exists())
