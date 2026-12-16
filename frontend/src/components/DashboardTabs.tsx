"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Accessibility,
  AlertTriangle,
  Bus,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  School as SchoolIcon,
  ShieldAlert,
  UserCheck,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { GoogleMapEmbed } from "@/components/GoogleMapEmbed";
import type {
  Driver,
  Enrollment,
  Monitor,
  School,
  Student,
  TransportRequest,
  Vacancy,
  Vehicle,
} from "@/types/api";

// ==========================
// US04: STUDENTS & NEEDS TAB
// ==========================
const studentSchema = z.object({
  full_name: z.string().min(3, "Informe o nome completo do estudante"),
  birth_date: z.string().min(8, "Informe a data de nascimento"),
  registration_number: z.string().min(3, "Informe a matrícula"),
  wheelchair_type: z.enum(["NONE", "MANUAL", "MOTORIZED", "ADAPTED_STROLLER"]),
  requires_companion: z.boolean(),
  boarding_assistance: z.boolean(),
  mobility_notes: z.string(),
});

type StudentFormValues = z.infer<typeof studentSchema>;

export function StudentsPanel({
  students,
  canViewSensitive,
}: {
  students: Student[];
  canViewSensitive: boolean;
}) {
  const qc = useQueryClient();
  const [feedback, setFeedback] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      wheelchair_type: "MANUAL",
      requires_companion: false,
      boarding_assistance: true,
      mobility_notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: StudentFormValues) =>
      apiFetch<Student>("/students/", {
        method: "POST",
        body: JSON.stringify({
          full_name: values.full_name,
          birth_date: values.birth_date,
          registration_number: values.registration_number,
          need: {
            wheelchair_type: values.wheelchair_type,
            requires_companion: values.requires_companion,
            boarding_assistance: values.boarding_assistance,
            mobility_notes: values.mobility_notes,
          },
        }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] });
      reset();
      setFeedback("Aluno e necessidades de mobilidade cadastrados com sucesso!");
    },
    onError: (err: Error) => setFeedback(`Erro: ${err.message}`),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Alunos e Necessidades de Deslocamento (US04)
          </h2>
          <p className="text-sm text-slate-600">
            Cadastro de estudantes com proteção LGPD para observações sensíveis (`mobility_notes`).
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            canViewSensitive
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          {canViewSensitive
            ? "Perfil autorizado a ver observações LGPD"
            : "LGPD ativo: observações médicas ocultadas"}
        </span>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit((v) => createMutation.mutate(v))}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <Plus className="h-4 w-4 text-blue-600" aria-hidden="true" />
          Novo Estudante Inclusivo (Validação Zod)
        </h3>
        {feedback && (
          <div className="mb-4 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-800">
            {feedback}
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nome Completo *
            </label>
            <input
              {...register("full_name")}
              className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              placeholder="Ex: Gabriel Santos"
            />
            {errors.full_name && (
              <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Data de Nascimento *
            </label>
            <input
              type="date"
              {...register("birth_date")}
              className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Matrícula *
            </label>
            <input
              {...register("registration_number")}
              className="h-11 w-full rounded-xl border border-slate-300 px-3 font-mono text-sm"
              placeholder="MAT-2027-005"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tipo de Cadeira de Rodas
            </label>
            <select
              {...register("wheelchair_type")}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="NONE">Não utiliza cadeira</option>
              <option value="MANUAL">Cadeira Manual</option>
              <option value="MOTORIZED">Cadeira Motorizada</option>
              <option value="ADAPTED_STROLLER">Carrinho Adaptado</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Observações de Mobilidade (Restrito LGPD)
            </label>
            <input
              {...register("mobility_notes")}
              className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              placeholder="Ex: Requer cinto 5 pontos e acionamento suave do elevador"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-5 text-sm text-slate-700">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" {...register("boarding_assistance")} className="h-4 w-4" />
              Necessita auxílio no embarque (rampa)
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" {...register("requires_companion")} className="h-4 w-4" />
              Necessita acompanhante
            </label>
          </div>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="h-12 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {createMutation.isPending ? "Salvando..." : "Cadastrar Estudante"}
          </button>
        </div>
      </form>

      {/* List */}
      <div className="grid gap-4 md:grid-cols-2">
        {students.map((st) => (
          <article
            key={st.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-slate-900">{st.full_name}</h4>
                <p className="font-mono text-xs text-slate-500">
                  {st.registration_number} • Nasc.: {st.birth_date}
                </p>
              </div>
              {st.need && st.need.wheelchair_type !== "NONE" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-800">
                  <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
                  {st.need.wheelchair_type_display || st.need.wheelchair_type}
                </span>
              )}
            </div>

            {st.need && (
              <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                <div className="flex flex-wrap gap-2">
                  {st.need.boarding_assistance && (
                    <span className="rounded-md bg-blue-100 px-2 py-0.5 font-semibold text-blue-800">
                      Auxílio Rampa
                    </span>
                  )}
                  {st.need.requires_companion && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                      <UserCheck className="h-3 w-3" aria-hidden="true" />
                      Com Acompanhante
                    </span>
                  )}
                </div>
                <p className="leading-relaxed">
                  <strong>Notas (LGPD):</strong>{" "}
                  {st.need.mobility_notes || "Sem observações cadastradas."}
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

// ==========================
// US05: SCHOOLS & VACANCIES TAB (WITH GOOGLE MAPS)
// ==========================
export function SchoolsPanel({
  schools,
  vacancies,
}: {
  schools: School[];
  vacancies: Vacancy[];
}) {
  const [selectedSchool, setSelectedSchool] = useState<School | null>(
    schools[0] ?? null
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Escolas e Capacidade de Vagas Adaptadas (US05)
        </h2>
        <p className="text-sm text-slate-600">
          Controle de capacidade total/adaptada por ano letivo e localização georreferenciada no Google Maps.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {schools.map((school) => {
            const schoolVacancies = vacancies.filter((v) => v.school === school.id);
            return (
              <div
                key={school.id}
                onClick={() => setSelectedSchool(school)}
                className={`cursor-pointer rounded-2xl border p-5 transition ${
                  selectedSchool?.id === school.id
                    ? "border-blue-600 bg-blue-50/40 shadow-sm"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <SchoolIcon className="h-5 w-5 text-blue-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-slate-900">{school.name}</h3>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    Ativa
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{school.address}</p>

                {schoolVacancies.map((v) => (
                  <div
                    key={v.id}
                    className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white p-3 text-xs border border-slate-200"
                  >
                    <div>
                      <span className="text-slate-500">Vagas Totais ({v.school_year})</span>
                      <div className="text-base font-bold text-slate-900">
                        {v.occupied_total} / {v.total_capacity}
                      </div>
                      <span className="text-emerald-700 font-medium">
                        {v.available_total} livres
                      </span>
                    </div>
                    <div>
                      <span className="text-violet-700 font-semibold">
                        ♿ Vagas Adaptadas
                      </span>
                      <div className="text-base font-bold text-violet-800">
                        {v.occupied_accessible} / {v.accessible_capacity}
                      </div>
                      <span className="text-violet-700 font-medium">
                        {v.available_accessible} livres
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <div>
          {selectedSchool && (
            <GoogleMapEmbed
              title={selectedSchool.name}
              address={selectedSchool.address}
              latitude={selectedSchool.latitude}
              longitude={selectedSchool.longitude}
              height={340}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================
// US06: FLEET TAB (VEHICLES, DRIVERS, MONITORS)
// ==========================
export function FleetPanel({
  vehicles,
  drivers,
  monitors,
}: {
  vehicles: Vehicle[];
  drivers: Driver[];
  monitors: Monitor[];
}) {
  const qc = useQueryClient();
  const [plate, setPlate] = useState("");
  const [brand, setBrand] = useState("Mercedes-Benz");
  const [model, setModel] = useState("");
  const [wheelchairCap, setWheelchairCap] = useState(2);
  const [hasLift, setHasLift] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const createVehicle = useMutation({
    mutationFn: () =>
      apiFetch<Vehicle>("/fleet/vehicles/", {
        method: "POST",
        body: JSON.stringify({
          plate: plate.toUpperCase(),
          brand,
          model,
          manufacturing_year: 2026,
          passenger_capacity: 10,
          wheelchair_capacity: Number(wheelchairCap),
          has_hydraulic_lift: hasLift,
        }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      setPlate("");
      setModel("");
      setMsg("Veículo cadastrado na frota com sucesso!");
    },
    onError: (err: Error) => setMsg(`Erro: ${err.message}`),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Frota Adaptada, Motoristas e Monitores (US06)
        </h2>
        <p className="text-sm text-slate-600">
          Controle de elevador hidráulico, capacidade de cadeiras de rodas e validade da CNH Categoria D.
        </p>
      </div>

      {/* Add Vehicle Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          createVehicle.mutate();
        }}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          + Cadastrar Novo Veículo na Frota
        </h3>
        {msg && (
          <div className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
            {msg}
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-5">
          <input
            required
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="Placa (ex: PQR-2A45)"
            className="h-11 rounded-xl border border-slate-300 px-3 font-mono text-sm"
          />
          <input
            required
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Marca"
            className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
          />
          <input
            required
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="Modelo (ex: Sprinter Van 05)"
            className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
          />
          <input
            type="number"
            min={0}
            value={wheelchairCap}
            onChange={(e) => setWheelchairCap(Number(e.target.value))}
            placeholder="Vagas Cadeira"
            className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
          />
          <button
            type="submit"
            disabled={createVehicle.isPending}
            className="h-11 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700"
          >
            Salvar Veículo
          </button>
        </div>
        <label className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={hasLift}
            onChange={(e) => setHasLift(e.target.checked)}
            className="h-4 w-4"
          />
          Possui Elevador Hidráulico (obrigatório para rotas de cadeirantes)
        </label>
      </form>

      {/* Vehicles Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className={`rounded-2xl border p-5 shadow-sm ${
              v.has_hydraulic_lift
                ? "border-violet-200 bg-white"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                {v.plate}
              </span>
              {v.has_hydraulic_lift ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-600 px-2.5 py-1 text-xs font-bold text-white">
                  <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
                  Elevador Hidráulico
                </span>
              ) : (
                <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  Veículo Padrão
                </span>
              )}
            </div>
            <h4 className="mt-3 text-base font-bold text-slate-900">
              {v.brand} {v.model}
            </h4>
            <p className="mt-1 text-xs text-slate-600">
              Ano {v.manufacturing_year} • {v.passenger_capacity} passageiros •{" "}
              <strong className="text-violet-700">
                {v.wheelchair_capacity} vagas cadeira
              </strong>
            </p>
          </div>
        ))}
      </div>

      {/* Drivers & Monitors */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Bus className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Motoristas Habilitados ({drivers.length})
          </h3>
          <div className="space-y-3">
            {drivers.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">{d.full_name}</div>
                  <div className="font-mono text-xs text-slate-500">
                    CNH {d.cnh_category} • {d.cnh_number} • Validade: {d.cnh_expiration}
                  </div>
                </div>
                {d.is_cnh_expired ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    CNH Vencida
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    CNH Regular
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <UserCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Monitores de Transporte Inclusivo ({monitors.length})
          </h3>
          <div className="space-y-3">
            {monitors.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">{m.full_name}</div>
                  <div className="text-xs text-slate-500">
                    Tel: {m.phone} • CPF: {m.cpf}
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                  Ativa
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================
// US07: TRANSPORT REQUESTS & ENROLLMENTS TAB
// ==========================
export function RequestsPanel({
  requests,
  enrollments,
}: {
  requests: TransportRequest[];
  enrollments: Enrollment[];
}) {
  const qc = useQueryClient();
  const [feedback, setFeedback] = useState<string | null>(null);

  const approveMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/requests/${id}/approve/`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["requests"] });
      qc.invalidateQueries({ queryKey: ["enrollments"] });
      qc.invalidateQueries({ queryKey: ["vacancies"] });
      setFeedback(
        "Solicitação aprovada atomicamente! Vínculo (Enrollment) criado e ocupação da vaga atualizada."
      );
    },
    onError: (err: Error) => setFeedback(`Erro ao aprovar: ${err.message}`),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/requests/${id}/reject/`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["requests"] });
      setFeedback("Solicitação marcada como rejeitada.");
    },
    onError: (err: Error) => setFeedback(`Erro ao rejeitar: ${err.message}`),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Solicitações de Vaga e Vínculos Ativos — Enrollment (US07)
        </h2>
        <p className="text-sm text-slate-600">
          Aprovação transacional que valida vagas adaptadas livres, atualiza ocupação e emite o vínculo oficial.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          {feedback}
        </div>
      )}

      <div className="space-y-3">
        {requests.map((r) => (
          <div
            key={r.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-base font-bold text-slate-900">{r.student_name}</h4>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    r.status === "APPROVED"
                      ? "bg-emerald-100 text-emerald-800"
                      : r.status === "PENDING"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {r.status}
                </span>
                {r.wheelchair_type !== "NONE" && (
                  <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-violet-800">
                    ♿ {r.wheelchair_type}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                <strong>Escola:</strong> {r.school_name}
              </p>
              <p className="text-xs text-slate-600">
                <strong>Embarque:</strong> {r.pickup_address}
              </p>
            </div>

            {r.status === "PENDING" ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={approveMutation.isPending}
                  onClick={() => approveMutation.mutate(r.id)}
                  className="inline-flex h-12 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Aprovar e Gerar Enrollment
                </button>
                <button
                  type="button"
                  disabled={rejectMutation.isPending}
                  onClick={() => rejectMutation.mutate(r.id)}
                  className="inline-flex h-12 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-bold text-red-700 hover:bg-red-100"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Rejeitar
                </button>
              </div>
            ) : (
              <div className="text-xs font-semibold text-slate-500">
                {r.enrollment_id ? "✅ Vínculo Enrollment emitido" : "Processada"}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Enrollments Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
          <ClipboardCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          Vínculos de Transporte Ativos ({enrollments.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Estudante</th>
                <th className="py-2.5 pr-4">Escola</th>
                <th className="py-2.5 pr-4">Início</th>
                <th className="py-2.5">Situação</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((en) => (
                <tr key={en.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-semibold text-slate-900">
                    {en.student_name}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{en.school_name}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                    {en.start_date}
                  </td>
                  <td className="py-3">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      {en.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
