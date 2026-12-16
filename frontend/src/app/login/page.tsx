"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Accessibility, Bus, Lock, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const DEMO_PERSONAS = [
  {
    name: "Eng. Fernando (Gestor)",
    role: "FLEET_MANAGER • Acesso Total + LGPD",
    email: "fernando.gestor@prefeitura.gov.br",
    color: "border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100",
  },
  {
    name: "Profa. Tássia (Diretora)",
    role: "SCHOOL_DIRECTOR • Escolas & Portão",
    email: "tassia.diretora@escola.gov.br",
    color: "border-violet-200 bg-violet-50 text-violet-900 hover:bg-violet-100",
  },
  {
    name: "Marisa 'Mari' (Monitora)",
    role: "MONITOR • Operação & Necessidades",
    email: "marisa.monitora@frota.gov.br",
    color: "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
  },
  {
    name: "Seu Valdir (Motorista)",
    role: "DRIVER • Notas LGPD Ocultas",
    email: "valdir.motorista@frota.gov.br",
    color: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
  },
  {
    name: "Solange 'Sol' (Mãe)",
    role: "GUARDIAN • Portal da Família",
    email: "solange.mae@familia.com",
    color: "border-slate-200 bg-slate-100 text-slate-900 hover:bg-slate-200",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("fernando.gestor@prefeitura.gov.br");
  const [password, setPassword] = useState("Demo@2027");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha na autenticação.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-2">
        {/* Left Institutional Column */}
        <section className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 p-8 text-white shadow-xl">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
              <Accessibility className="h-4 w-4" aria-hidden="true" />
              PROJETO 16 • LBI ART. 28 E 48
            </div>
            <h1 className="text-3xl font-bold leading-tight">
              Sistema de Gestão de Vagas e Transporte Escolar Inclusivo
            </h1>
            <p className="text-sm leading-relaxed text-blue-100">
              Autenticação multi-perfil (RBAC) com isolamento por organização e
              proteção de dados sensíveis de estudantes conforme a LGPD (US03).
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              Contas Demo das 5 Personas (clique para preencher — senha: Demo@2027)
            </p>
            <div className="grid gap-2">
              {DEMO_PERSONAS.map((p) => (
                <button
                  key={p.email}
                  type="button"
                  onClick={() => {
                    setEmail(p.email);
                    setPassword("Demo@2027");
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${p.color}`}
                >
                  <div>
                    <div className="text-sm font-bold">{p.name}</div>
                    <div className="text-xs opacity-80">{p.role}</div>
                  </div>
                  <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Login Form */}
        <section className="flex flex-col justify-center rounded-2xl bg-white p-8 shadow-xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Bus className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Entrar no Sistema</h2>
              <p className="text-sm text-slate-500">
                Acesso seguro via JWT (Django REST Framework)
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                E-mail institucional
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 text-sm text-slate-900 focus:border-blue-600"
                  placeholder="seu.email@prefeitura.gov.br"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Senha
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 text-sm text-slate-900 focus:border-blue-600"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-base font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              {submitting ? "Autenticando..." : "Acessar Painel"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
