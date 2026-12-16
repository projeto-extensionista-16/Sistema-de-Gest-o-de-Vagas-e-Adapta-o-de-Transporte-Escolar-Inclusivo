"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Accessibility,
  BookOpen,
  Bus,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  School as SchoolIcon,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL, apiFetch } from "@/lib/api";
import { GoogleMapEmbed } from "@/components/GoogleMapEmbed";
import {
  FleetPanel,
  RequestsPanel,
  SchoolsPanel,
  StudentsPanel,
} from "@/components/DashboardTabs";
import type {
  Driver,
  Enrollment,
  Monitor,
  PaginatedResponse,
  School,
  Student,
  TransportRequest,
  Vacancy,
  Vehicle,
} from "@/types/api";

type TabId = "overview" | "students" | "schools" | "fleet" | "requests";

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  const studentsQ = useQuery({
    queryKey: ["students"],
    queryFn: () => apiFetch<PaginatedResponse<Student>>("/students/"),
    enabled: !!user,
  });
  const schoolsQ = useQuery({
    queryKey: ["schools"],
    queryFn: () => apiFetch<PaginatedResponse<School>>("/schools/"),
    enabled: !!user,
  });
  const vacanciesQ = useQuery({
    queryKey: ["vacancies"],
    queryFn: () => apiFetch<PaginatedResponse<Vacancy>>("/vacancies/"),
    enabled: !!user,
  });
  const requestsQ = useQuery({
    queryKey: ["requests"],
    queryFn: () => apiFetch<PaginatedResponse<TransportRequest>>("/requests/"),
    enabled: !!user,
  });
  const enrollmentsQ = useQuery({
    queryKey: ["enrollments"],
    queryFn: () => apiFetch<PaginatedResponse<Enrollment>>("/enrollments/"),
    enabled: !!user,
  });
  const vehiclesQ = useQuery({
    queryKey: ["vehicles"],
    queryFn: () => apiFetch<PaginatedResponse<Vehicle>>("/fleet/vehicles/"),
    enabled: !!user,
  });
  const driversQ = useQuery({
    queryKey: ["drivers"],
    queryFn: () => apiFetch<PaginatedResponse<Driver>>("/fleet/drivers/"),
    enabled: !!user,
  });
  const monitorsQ = useQuery({
    queryKey: ["monitors"],
    queryFn: () => apiFetch<PaginatedResponse<Monitor>>("/fleet/monitors/"),
    enabled: !!user,
  });

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-slate-600">
        Carregando painel do Projeto 16...
      </div>
    );
  }

  const students = studentsQ.data?.results ?? [];
  const schools = schoolsQ.data?.results ?? [];
  const vacancies = vacanciesQ.data?.results ?? [];
  const requests = requestsQ.data?.results ?? [];
  const enrollments = enrollmentsQ.data?.results ?? [];
  const vehicles = vehiclesQ.data?.results ?? [];
  const drivers = driversQ.data?.results ?? [];
  const monitors = monitorsQ.data?.results ?? [];

  const adaptedVehicles = vehicles.filter((v) => v.has_hydraulic_lift).length;
  const pendingRequests = requests.filter((r) => r.status === "PENDING").length;

  const navItems: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
    { id: "students", label: "Alunos (US04)", icon: Users },
    { id: "schools", label: "Escolas (US05)", icon: SchoolIcon },
    { id: "fleet", label: "Frota (US06)", icon: Bus },
    { id: "requests", label: "Vagas (US07)", icon: ClipboardList },
  ];

  const swaggerUrl = `${API_BASE_URL.replace(/\/api\/?$/, "")}/api/docs/`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Desktop Sidebar (matches Figma 1440x900) */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-slate-900 p-5 text-white lg:flex">
        <div>
          <div className="mb-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold">
              <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
              TRANSPORTE INCLUSIVO
            </span>
            <h1 className="text-lg font-bold leading-snug">
              Projeto 16 — Ciclo Core (M2)
            </h1>
            <p className="text-xs text-slate-400">
              {user.primary_organization_name || "Organização Municipal"}
            </p>
          </div>

          <nav aria-label="Menu principal" className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex h-12 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-slate-800 pt-4">
          <a
            href={swaggerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl bg-slate-800 px-3 py-2.5 text-xs font-semibold text-blue-300 hover:bg-slate-700"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Abrir Swagger / OpenAPI
          </a>
          <div className="rounded-xl bg-slate-800/70 p-3 text-xs">
            <div className="font-bold text-white">{user.full_name}</div>
            <div className="text-slate-400">{user.primary_role}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sair / Trocar Persona
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-4 pb-24 pt-5 lg:p-8">
        {/* Top Banner */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold">
                {user.primary_role}
              </span>
              <span className="text-sm font-bold">{user.full_name}</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Integração ativa: Next.js + Django DRF + JWT/RBAC + Google Maps + LGPD
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700 lg:hidden"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Trocar Persona
          </button>
        </header>

        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Estudantes Cadastrados
                </span>
                <div className="mt-1 text-3xl font-bold text-violet-700">
                  {students.length}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Com necessidades de mobilidade (US04)
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Vans c/ Elevador Hidráulico
                </span>
                <div className="mt-1 text-3xl font-bold text-blue-600">
                  {adaptedVehicles} / {vehicles.length}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Frota adaptada verificada (US06)
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Vínculos Ativos (Enrollment)
                </span>
                <div className="mt-1 text-3xl font-bold text-emerald-600">
                  {enrollments.length}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Estudantes autorizados para viagem (US07)
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Solicitações Pendentes
                </span>
                <div className="mt-1 text-3xl font-bold text-amber-600">
                  {pendingRequests}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Aguardando aprovação transacional
                </p>
              </div>
            </div>

            {/* Google Maps Overview */}
            {schools[0] && (
              <GoogleMapEmbed
                title={`Polo Principal — ${schools[0].name}`}
                address={schools[0].address}
                latitude={schools[0].latitude}
                longitude={schools[0].longitude}
                height={320}
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-900">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>
                  Conformidade LGPD ativa: observações sensíveis (`mobility_notes`) são
                  filtradas no backend conforme o papel do usuário autenticado.
                </span>
              </div>
              <a
                href={swaggerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-blue-700 underline"
              >
                Ver Documentação OpenAPI/Swagger →
              </a>
            </div>
          </div>
        )}

        {activeTab === "students" && (
          <StudentsPanel
            students={students}
            canViewSensitive={user.can_view_sensitive_mobility_notes}
          />
        )}
        {activeTab === "schools" && (
          <SchoolsPanel schools={schools} vacancies={vacancies} />
        )}
        {activeTab === "fleet" && (
          <FleetPanel vehicles={vehicles} drivers={drivers} monitors={monitors} />
        )}
        {activeTab === "requests" && (
          <RequestsPanel requests={requests} enrollments={enrollments} />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (matches Figma 390x844) */}
      <nav
        aria-label="Navegação mobile"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-800 bg-slate-900 px-2 py-2 lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-12 flex-1 flex-col items-center justify-center rounded-xl px-1 text-[11px] font-bold ${
                active ? "bg-blue-600 text-white" : "text-slate-300"
              }`}
            >
              <Icon className="mb-0.5 h-4 w-4" aria-hidden="true" />
              <span className="truncate">{item.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
