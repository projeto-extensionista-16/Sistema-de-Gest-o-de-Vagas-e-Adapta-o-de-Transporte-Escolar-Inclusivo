from datetime import date

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import OrganizationMembership, User
from apps.fleet.models import Driver, Monitor, Vehicle
from apps.organizations.models import Organization
from apps.schools.models import Enrollment, School, TransportRequest, Vacancy
from apps.students.models import Guardian, Student, StudentGuardian, StudentNeed


class Command(BaseCommand):
    help = "Popula o banco de dados com dados iniciais realistas das 5 Personas (Projeto 16)."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING("Iniciando seed do Projeto 16..."))

        org, _ = Organization.objects.get_or_create(
            cnpj="10.358.190/0001-77",
            defaults={
                "name": "Prefeitura Municipal de Petrolina — Secretaria de Educação",
                "organization_type": Organization.OrganizationType.MUNICIPALITY,
                "is_active": True,
            },
        )

        # Create Users for all 5 Personas (default demo password: Demo@2027)
        personas = [
            (
                "fernando.gestor@prefeitura.gov.br",
                "Eng. Fernando 'Nando' Prado",
                "(87) 99100-1001",
                OrganizationMembership.Role.FLEET_MANAGER,
                True,
            ),
            (
                "tassia.diretora@escola.gov.br",
                "Profa. Tássia Camargo",
                "(87) 99100-1002",
                OrganizationMembership.Role.SCHOOL_DIRECTOR,
                False,
            ),
            (
                "marisa.monitora@frota.gov.br",
                "Marisa 'Mari' da Silva",
                "(87) 99100-1003",
                OrganizationMembership.Role.MONITOR,
                False,
            ),
            (
                "valdir.motorista@frota.gov.br",
                "Seu Valdir 'Valdivino' Rangel",
                "(87) 99100-1004",
                OrganizationMembership.Role.DRIVER,
                False,
            ),
            (
                "solange.mae@familia.com",
                "Solange 'Sol' Aparecida",
                "(87) 99876-5432",
                OrganizationMembership.Role.GUARDIAN,
                False,
            ),
        ]

        users = {}
        for email, full_name, phone, role, is_staff in personas:
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    "full_name": full_name,
                    "phone": phone,
                    "is_staff": is_staff,
                    "is_superuser": is_staff,
                },
            )
            if created:
                user.set_password("Demo@2027")
                user.save()
            OrganizationMembership.objects.get_or_create(
                organization=org,
                user=user,
                defaults={"role": role, "is_active": True},
            )
            users[role] = user

        # Schools (Petrolina-PE coordinates for Google Maps visualization)
        school_aurora, _ = School.objects.get_or_create(
            organization=org,
            name="Escola Municipal Inclusiva Aurora",
            defaults={
                "address": "Av. Monsenhor Ângelo Sampaio, 520 — Centro, Petrolina - PE",
                "latitude": -9.3891120,
                "longitude": -40.5027310,
                "phone": "(87) 3862-1100",
            },
        )
        school_esperanca, _ = School.objects.get_or_create(
            organization=org,
            name="E.M. Prof. Paulo Freire (Polo Inclusivo)",
            defaults={
                "address": "Av. da Integração, 1450 — São José, Petrolina - PE",
                "latitude": -9.3965200,
                "longitude": -40.5112400,
                "phone": "(87) 3862-2240",
            },
        )

        # Vacancies (US05)
        vacancy_aurora, _ = Vacancy.objects.get_or_create(
            school=school_aurora,
            school_year=2027,
            defaults={
                "total_capacity": 40,
                "accessible_capacity": 12,
                "occupied_total": 3,
                "occupied_accessible": 3,
                "status": Vacancy.Status.OPEN,
            },
        )
        Vacancy.objects.get_or_create(
            school=school_esperanca,
            school_year=2027,
            defaults={
                "total_capacity": 30,
                "accessible_capacity": 8,
                "occupied_total": 0,
                "occupied_accessible": 0,
                "status": Vacancy.Status.OPEN,
            },
        )

        # Guardians & Students with Needs (US04)
        guardian_sol, _ = Guardian.objects.get_or_create(
            organization=org,
            cpf="123.456.789-01",
            defaults={
                "user": users[OrganizationMembership.Role.GUARDIAN],
                "full_name": "Solange 'Sol' Aparecida",
                "phone": "(87) 99876-5432",
                "email": "solange.mae@familia.com",
            },
        )
        guardian_ana, _ = Guardian.objects.get_or_create(
            organization=org,
            cpf="234.567.890-12",
            defaults={
                "full_name": "Ana Paula Mendes",
                "phone": "(87) 99744-1122",
                "email": "ana.mendes@familia.com",
            },
        )

        students_spec = [
            (
                "MAT-2027-001",
                "Mateus Aparecido",
                date(2018, 5, 14),
                StudentNeed.WheelchairType.MOTORIZED,
                False,
                True,
                "Tetraplegia; requer trava de 5 pontos na cadeira motorizada e acionamento suave da rampa hidráulica.",
                guardian_sol,
                "Mãe",
            ),
            (
                "MAT-2027-002",
                "Lucas Silva",
                date(2016, 8, 22),
                StudentNeed.WheelchairType.MANUAL,
                False,
                True,
                "Cadeira manual dobrável; embarque assistido pela monitora.",
                guardian_ana,
                "Tia",
            ),
            (
                "MAT-2027-003",
                "Sofia Mendes",
                date(2017, 3, 10),
                StudentNeed.WheelchairType.MANUAL,
                True,
                True,
                "Requer acompanhante autorizado sentado ao lado durante todo o trajeto.",
                guardian_ana,
                "Mãe",
            ),
            (
                "MAT-2027-004",
                "Pedro Henrique Costa",
                date(2017, 11, 4),
                StudentNeed.WheelchairType.MOTORIZED,
                False,
                True,
                "Nova solicitação para 2027; precisa de van com elevador hidráulico no turno da manhã.",
                guardian_sol,
                "Responsável Legal",
            ),
        ]

        students_map = {}
        for reg, name, bdate, wtype, comp, assist, notes, guardian, rel in students_spec:
            st, _ = Student.objects.get_or_create(
                organization=org,
                registration_number=reg,
                defaults={"full_name": name, "birth_date": bdate},
            )
            StudentNeed.objects.update_or_create(
                student=st,
                defaults={
                    "wheelchair_type": wtype,
                    "requires_companion": comp,
                    "boarding_assistance": assist,
                    "mobility_notes": notes,
                },
            )
            StudentGuardian.objects.get_or_create(
                student=st,
                guardian=guardian,
                defaults={
                    "relationship": rel,
                    "is_primary": True,
                    "can_receive_notifications": True,
                },
            )
            students_map[reg] = st

        # Transport Requests & Enrollments (US07)
        approved_requests = [
            ("MAT-2027-001", "Rua das Flores, 123 — Jardim Esperança, Petrolina - PE", -9.3821000, -40.4981000),
            ("MAT-2027-002", "Av. Brasil, 450 — Vila Eduardo, Petrolina - PE", -9.3854000, -40.4912000),
            ("MAT-2027-003", "Rua Ipê, 88 — Cohab Massangano, Petrolina - PE", -9.3912000, -40.5145000),
        ]
        for reg, addr, lat, lng in approved_requests:
            tr, _ = TransportRequest.objects.get_or_create(
                student=students_map[reg],
                school=school_aurora,
                defaults={
                    "vacancy": vacancy_aurora,
                    "pickup_address": addr,
                    "pickup_latitude": lat,
                    "pickup_longitude": lng,
                    "status": TransportRequest.Status.APPROVED,
                },
            )
            Enrollment.objects.get_or_create(
                request=tr,
                defaults={
                    "student": students_map[reg],
                    "school": school_aurora,
                    "start_date": date(2027, 2, 1),
                    "status": Enrollment.Status.ACTIVE,
                },
            )

        # Pending request for demo of atomic approval (US07)
        TransportRequest.objects.get_or_create(
            student=students_map["MAT-2027-004"],
            school=school_aurora,
            defaults={
                "vacancy": vacancy_aurora,
                "pickup_address": "Rua das Acácias, 77 — Areia Branca, Petrolina - PE",
                "pickup_latitude": -9.3798000,
                "pickup_longitude": -40.5062000,
                "status": TransportRequest.Status.PENDING,
            },
        )

        # Fleet: Vehicles, Drivers, Monitors (US06)
        Vehicle.objects.get_or_create(
            organization=org,
            plate="ABC-1D23",
            defaults={
                "brand": "Mercedes-Benz",
                "model": "Sprinter 417 Adaptada (Van 04)",
                "manufacturing_year": 2025,
                "passenger_capacity": 8,
                "wheelchair_capacity": 3,
                "has_hydraulic_lift": True,
            },
        )
        Vehicle.objects.get_or_create(
            organization=org,
            plate="PEF-4E56",
            defaults={
                "brand": "Renault",
                "model": "Master L3H2 Acessível (Van 02)",
                "manufacturing_year": 2024,
                "passenger_capacity": 10,
                "wheelchair_capacity": 2,
                "has_hydraulic_lift": True,
            },
        )
        Vehicle.objects.get_or_create(
            organization=org,
            plate="XYZ-9G88",
            defaults={
                "brand": "Fiat",
                "model": "Ducato Escolar Padrão (Van 09)",
                "manufacturing_year": 2023,
                "passenger_capacity": 15,
                "wheelchair_capacity": 0,
                "has_hydraulic_lift": False,
            },
        )

        Driver.objects.get_or_create(
            organization=org,
            cnh_number="04829103847",
            defaults={
                "user": users[OrganizationMembership.Role.DRIVER],
                "full_name": "Seu Valdir 'Valdivino' Rangel",
                "cpf": "345.678.901-23",
                "cnh_category": "D",
                "cnh_expiration": date(2028, 10, 15),
            },
        )

        Monitor.objects.get_or_create(
            organization=org,
            cpf="456.789.012-34",
            defaults={
                "user": users[OrganizationMembership.Role.MONITOR],
                "full_name": "Marisa 'Mari' da Silva",
                "phone": "(87) 99100-1003",
            },
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Seed concluído com sucesso! Contas demo (senha: Demo@2027):\n"
                "  - Gestor:    fernando.gestor@prefeitura.gov.br\n"
                "  - Diretora:  tassia.diretora@escola.gov.br\n"
                "  - Monitora:  marisa.monitora@frota.gov.br\n"
                "  - Motorista: valdir.motorista@frota.gov.br\n"
                "  - Família:   solange.mae@familia.com"
            )
        )
