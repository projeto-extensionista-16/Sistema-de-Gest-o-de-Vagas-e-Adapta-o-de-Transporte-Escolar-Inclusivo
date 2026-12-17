# 🚌 Projeto 16: Sistema de Gestão de Vagas e Adaptação de Transporte Escolar Inclusivo

> Módulo logístico integrado ao transporte público e escolar para gestão de vagas, otimização de rotas de vans adaptadas (com elevador hidráulico) e monitoramento em tempo real do embarque e desembarque de estudantes com deficiência (**LBI — Lei Brasileira de Inclusão, Art. 28 e 48**).

---

## 📌 1. Visão Geral e Negócio (BRD — O "Porquê")

### Problema Solucionado
A evasão escolar causada pela falta ou ineficiência do transporte adaptado, rotas mal planejadas que submetem estudantes a longas horas de deslocamento e a ausência de informações em tempo real para as famílias e escolas.

### Público-Alvo
- Gestores da frota do transporte escolar municipal/institucional
- Motoristas de vans adaptadas
- Monitores de transporte inclusivo
- Famílias e responsáveis de estudantes com deficiência
- Direções e equipes de apoio das escolas receptoras

### Metas de Negócio
- Garantir **100% de acesso** dos alunos com deficiência à escola.
- Otimizar custos de combustível e reduzir o tempo de permanência dos alunos nos veículos.
- Eliminar o risco de esquecimento de alunos no veículo por meio de check-in/check-out auditável.
- Dar transparência e tranquilidade às famílias com notificações e rastreamento em tempo real.

### Mapa de Processos (`As-Is` → `To-Be`)

| Cenário | Fluxo Operacional |
| :--- | :--- |
| **As-Is (Atual)** | Rotas de vans adaptadas organizadas em papel → Motorista faz trajeto por intuição → Atrasos de horas e alunos perdendo aulas → Pais sem notícias do embarque/desembarque. |
| **To-Be (Proposto)** | Solicitação de vaga no sistema → Otimizador logístico gera rota inteligente → Monitor marca check-in/check-out no app da van → Notificação em tempo real para pais, escola e gestão da frota. |

---

## 📋 2. Especificação do Sistema (PRD — O "O quê")

### Funcionalidades-Chave
- **Cadastro de Alunos e Necessidades Específicas:** Registro de tipo de cadeira de rodas, necessidade de acompanhante, auxílio no embarque e observações restritas de mobilidade.
- **Gestão de Vagas e Solicitações:** Controle de capacidade total e adaptada por escola/ano letivo, aprovação de solicitações e emissão de vínculo de transporte (`Enrollment`).
- **Otimizador de Rotas Logísticas:** Traçado inteligente considerando endereços, paradas e especificidades dos veículos adaptados.
- **App do Monitor (Check-in/Check-out):** Confirmação rápida de embarque e desembarque com 1 toque ou QR Code.
- **Painel de Frota e Telemetria:** Monitoramento da frota em mapa em tempo real, indicadores operacionais e previsão de chegada na escola.

### Histórias de Usuário e Critérios de Aceite

- **US01 — Confirmação de Embarque/Desembarque**
  - *Como* Monitor da Van Escolar, *quero* dar check-in no aluno ao embarcá-lo na rampa da van, *para* notificar a família e a escola instantaneamente.
  - *Critérios de Aceite:* Clique único no nome do aluno no app do monitor; envio imediato de notificação push para os responsáveis autorizados.
- **US02 — Traçado Inteligente de Rota**
  - *Como* Gestor da Frota, *quero* que o sistema calcule a rota mais rápida considerando o endereço de 8 alunos cadeirantes, *para* reduzir o tempo de permanência no veículo.
  - *Critérios de Aceite:* Geração automática de itinerário no mapa com estimativa de horário de chegada em cada residência e na escola.

### Personas Atendidas

| Persona | Perfil | Necessidade Principal no Sistema |
| :--- | :--- | :--- |
| **Seu Valdir ("Valdivino")** | Motorista (56 anos, 18 anos de experiência) | Interface limpa, botões grandes e rota integrada com orientação clara sem distrações ao dirigir. |
| **Marisa ("Mari")** | Monitora da Van (38 anos) | App móvel ágil para check-in/check-out com **1 toque** após operar a rampa elevatória e o cinto. |
| **Solange ("Sol")** | Mãe de aluno com tetraplegia (32 anos) | Rastreamento da van no mapa em tempo real e notificações push imediatas de embarque e chegada. |
| **Eng. Fernando ("Nando")** | Gestor da Frota Municipal (45 anos) | Painel com telemetria em mapa, otimização de rotas, redução de quilometragem e tempo médio de viagem. |
| **Profa. Tássia Camargo** | Diretora de Escola Inclusiva (48 anos) | Portal web com horário estimado de chegada das vans para organizar os monitores de recepção no portão. |

---

## 👥 3. Equipe e Divisão de Papéis

| Área | Integrantes | Responsabilidades |
| :--- | :--- | :--- |
| **Frontend** | Eduardo, Erick | Desenvolvimento da interface web e mobile-first (painéis, formulários, acessibilidade, mapas e consumo da API) |
| **Backend** | Rita, Erick | API REST, regras de negócio, autenticação/permissões, otimização de rotas, tempo real e notificações |
| **Banco de Dados e Modelagem** | Edmilson, Karina, Eduardo | Modelagem conceitual/lógica (DER), dicionário de dados, integridade relacional, PostGIS e políticas de proteção de dados |

---

## 🛠️ 4. Stack Tecnológica e Justificativas (Por que cada tecnologia?)

A arquitetura segue o modelo de **monólito modular no backend** (centralizando regras de negócio, validações e LGPD na API) integrado a um **frontend tipado e responsivo** e a um **banco relacional com extensão geoespacial**.

### 🎨 Frontend

| Tecnologia | Por que usar neste projeto? |
| :--- | :--- |
| **Next.js (App Router) + React** | Permite construir em uma única base tanto os painéis administrativos (Gestor e Diretora) quanto as visões leves para celular (Monitor e Famílias), com roteamento organizado, boa performance e suporte nativo a SSR/CSR. |
| **TypeScript** | Garante segurança de tipos nas estruturas de dados complexas do domínio (alunos, necessidades de mobilidade, rotas, viagens e eventos), reduzindo bugs de integração entre Frontend e Backend. |
| **Tailwind CSS** | Acelera a construção de interfaces consistentes e responsivas (desktop para gestão e mobile-first com botões grandes para o motorista/monitor em campo). |
| **shadcn/ui (Radix UI)** | Como o projeto trata de **transporte inclusivo**, a acessibilidade da interface é indispensável. O `shadcn/ui` oferece componentes acessíveis por padrão (navegação por teclado, foco e atributos ARIA) e totalmente customizáveis com Tailwind. |
| **TanStack Query (React Query)** | Gerencia cache, estados de carregamento/erro e atualização automática de dados dinâmicos (status de solicitações, lista de embarque e telemetria) sem código repetitivo. |
| **React Hook Form + Zod** | O sistema possui cadastros sensíveis e extensos (`Student`, `Guardian`, `StudentNeed`, `Vehicle`). Essa dupla garante formulários performáticos e validação rigorosa no cliente antes de enviar à API. |
| **Leaflet (`react-leaflet`) / Mapbox** | Essencial para renderizar escolas, paradas (`RouteStop`), itinerários e a posição em tempo real das vans (`VehicleLocation`) no painel do gestor e no acompanhamento das famílias. |
| **PWA / Mobile-first + QR Code** | Permite que a monitora utilize o fluxo de check-in/check-out diretamente pelo navegador do celular com experiência semelhante a aplicativo nativo, botões de 1 toque e suporte opcional a leitura de QR Code. |
| **Lucide Icons + ESLint + Prettier** | Padronização visual (ícones claros para usuários com letramento digital básico) e consistência de código entre toda a equipe de frontend. |

### ⚙️ Backend

| Tecnologia | Por que usar neste projeto? |
| :--- | :--- |
| **Python + Django + Django REST Framework (DRF)** | Produtividade alta para construir um monólito modular bem estruturado, com ORM maduro, sistema de migrations robusto, autenticação customizada e controle fino de permissões por perfil e organização. |
| **Django Channels ou Supabase Realtime** *(em avaliação)* | Necessário para transmitir atualizações de localização GPS e eventos de check-in/check-out em tempo real para o painel do gestor, escola e responsáveis sem polling excessivo. |
| **Google OR-Tools** *(em avaliação)* | Biblioteca referência para problemas de roteamento de veículos (VRP), ideal para calcular rotas otimizadas considerando múltiplas paradas, capacidade de passageiros e vagas para cadeiras de rodas. |
| **Firebase Cloud Messaging (FCM)** *(proposta)* | Entrega confiável de notificações push em dispositivos móveis para alertar os responsáveis no instante do embarque e desembarque. |

### 🗄️ Banco de Dados e Infraestrutura

| Tecnologia | Por que usar neste projeto? |
| :--- | :--- |
| **PostgreSQL (via Supabase)** | Banco relacional sólido, com suporte a transações ACID, constraints de unicidade/integridade e chaves estrangeiras indispensáveis para evitar duplicidade de alunos, conflitos de viagem ou falhas de alocação de vagas. |
| **PostGIS** | Extensão geoespacial padrão de mercado para armazenar coordenadas (`SRID 4326`), calcular distâncias, indexar pontos de parada e consultar posições dos veículos com eficiência. |
| **Supabase Storage** *(opcional)* | Armazenamento privado de documentos e arquivos com controle de acesso por URLs assinadas, mantendo dados sensíveis protegidos. |

---

## 🧩 5. Domínios e Modelagem Inicial (v0.1)

O banco de dados e a arquitetura modular do Django são organizados em 6 domínios principais (detalhes completos, dicionário de dados, cardinalidades e critérios de aceite disponíveis em [`docs/modelagem-arquitetura-v0.1.md`](docs/modelagem-arquitetura-v0.1.md)):

| Domínio | Entidades Principais | Responsabilidade |
| :--- | :--- | :--- |
| **Administração e Acesso** | `Organization`, `User`, `OrganizationMembership` | Multi-organização (prefeituras/instituições), usuário customizado e papéis de acesso. |
| **Alunos e Responsáveis** | `Student`, `Guardian`, `StudentGuardian`, `StudentNeed` | Cadastro de alunos, relação N:N com responsáveis autorizados e necessidades específicas de deslocamento. |
| **Escolas e Vagas** | `School`, `Vacancy`, `TransportRequest`, `Enrollment` | Capacidade total e adaptada por escola, fluxo de aprovação de pedidos e vínculo ativo de transporte. |
| **Frota** | `Vehicle`, `Driver`, `Monitor` | Veículos (capacidade comum, vagas para cadeira de rodas, elevador hidráulico), CNH de motoristas e monitores. |
| **Logística** | `Route`, `RouteStop`, `Trip`, `TripMonitor`, `TripStudent` | Rotas reutilizáveis, paradas ordenadas, execução de viagens, alocação de monitores e alunos. |
| **Operação e Monitoramento** | `AttendanceEvent`, `VehicleLocation`, `Notification`, `AuditLog` | Eventos auditáveis de embarque/desembarque (`BOARDING`/`ALIGHTING`), histórico GPS, avisos e auditoria. |

---

## 🔒 6. Segurança, Privacidade e LGPD

Por tratar **dados pessoais de crianças** e **informações sensíveis de saúde/deficiência e geolocalização**, a arquitetura adota:

- **Menor privilégio e isolamento multi-organização:** Toda requisição na API valida o vínculo organizacional e o papel do usuário.
- **Restrição de acesso a `StudentNeed`:** Informações de mobilidade e observações médicas ficam acessíveis apenas a quem tem necessidade operacional.
- **Nenhuma exposição direta do banco ao frontend:** Chaves privilegiadas do Supabase nunca vão para o cliente; toda regra crítica passa pelo backend Django.
- **Auditoria e retenção:** Registro de ações relevantes em `AuditLog` (sem expor dados sensíveis em logs ou notificações de tela bloqueada) e política de retenção para histórico de GPS.

---

## 📑 7. Entregas por Marco (Guia de Apresentação — M1 e M2)

Todos os artefatos exigidos pela disciplina estão organizados por Marco para facilitar a apresentação e validação pelo docente orientador:

### ✅ Marco 1 (M1) — Iniciação, Arquitetura & Setup *(Entregue em 02/12/2026 | Peso: 10%)*

| Entregável do Marco 1 | Arquivo / Link Oficial | O que foi entregue |
| :--- | :--- | :--- |
| **1. BRD, PRD e Personas** | [`docs/premissa_projeto.md`](docs/premissa_projeto.md) | Problema, metas (LBI Art. 28 e 48), mapa `As-Is / To-Be`, `US01`, `US02` e as 5 Personas. |
| **2. Arquitetura, ADRs e C4** | [`docs/ADR-arquitetura.md`](docs/ADR-arquitetura.md) | `ADR-001` a `ADR-005` + Diagramas C4 (Contexto, Contêineres, Módulos Django e Infraestrutura Cloud) em Mermaid. |
| **2b. Diagramas UML & Processos** | [`docs/diagramas-uml-processos.md`](docs/diagramas-uml-processos.md) | **Diagrama de Processos** (raias ponta a ponta), **Diagrama de Classes (UML)** e **Diagrama de Casos de Uso (UML)** em Mermaid. |
| **3. Modelagem de Dados (v0.1)** | [`docs/modelagem-arquitetura-v0.1.md`](docs/modelagem-arquitetura-v0.1.md) | Dicionário completo das 23 entidades em 6 domínios, cardinalidades, regras de integridade e LGPD. |
| **4. Backlog, Sprints e Kanban** | [`docs/backlog-sprint-planning.md`](docs/backlog-sprint-planning.md) & [📋 Quadro Kanban no Trello](https://trello.com/b/mrON8JzB/projeto-16-transporte-escolar-inclusivo-kanban-backlog) | Épicos, 16 Histórias de Usuário/Entregáveis pontuadas em *Story Points* (128 pts) e distribuídas nos Marcos M1 a M4. |
| **5. Wireframes Responsivos** | [`docs/wireframes-fluxo-telas.md`](docs/wireframes-fluxo-telas.md) & [🎨 Protótipo no Figma](https://www.figma.com/design/caIccM5BeNfomthMS7QNVl) | 10 telas editáveis (5 Desktop `1440×900` + 5 Mobile `390×844`) baseadas nas 5 Personas e cenários de uso. |
| **6. Design System & Figma MCP** | [`docs/design-system-rules.md`](docs/design-system-rules.md) & [`CLAUDE.md`](CLAUDE.md) | Tokens de alto contraste (WCAG AA/AAA), componentes `shadcn/ui`, alvos de toque `>= 56px` e regras Figma-to-Code. |
| **7. Governança e GitFlow** | [`CONTRIBUTING.md`](CONTRIBUTING.md), [`LICENSE`](LICENSE) e [`.github/`](.github/) | Branches `main` e `develop`, Conventional Commits, Code Review, Licença MIT e templates de PR e Issue. |

---

### ✅ Marco 2 (M2) — Desenvolvimento I / Ciclo Core *(Entrega: 13/01/2027 | Peso: 15%)*

| Entregável do Marco 2 | Onde está no Repositório | O que foi implementado |
| :--- | :--- | :--- |
| **1. Software Funcional (Backend + Frontend Integrados)** | [`backend/`](backend/) & [`frontend/`](frontend/) | API REST modular em **Django 6 + DRF** integrada ao **Next.js 15 + TypeScript + Tailwind + TanStack Query + React Hook Form + Zod**, com **Google Fonts** e **Google Maps** integrado. |
| **2. Banco de Dados (`migrations` + `seeds`)** | `backend/apps/*/migrations/` & [`seed_demo.py`](backend/apps/core/management/commands/seed_demo.py) | Migrations geradas e aplicadas nos 5 módulos (`organizations`, `accounts`, `students`, `schools`, `fleet`) + comando `python manage.py seed_demo` populando as 5 Personas, escolas, vagas, frota e solicitações. |
| **3. Documentação da API (Swagger / OpenAPI)** | [`docs/openapi-schema.yaml`](docs/openapi-schema.yaml) & `/api/docs/` | Documentação interativa automática com **Swagger UI** (`/api/docs/`), **ReDoc** (`/api/redoc/`) e schema OpenAPI 3 versionado. |
| **4. Testes Automatizados & Evidência Ágil** | [`backend/apps/core/tests.py`](backend/apps/core/tests.py) & [📋 Trello](https://trello.com/b/mrON8JzB/projeto-16-transporte-escolar-inclusivo-kanban-backlog) | **6 testes de integração passando (`OK`)** validando JWT, isolamento multi-organização, mascaramento LGPD, capacidade de vagas, bloqueio de CNH vencida e aprovação atômica de `Enrollment` + cards movimentados no Kanban. |

#### Histórias de Usuário Implementadas no M2 (34 Story Points):
- **`US03` (8 pts) — Autenticação Multi-Perfil (RBAC) e Isolamento por Organização:** Login JWT (`/api/auth/login/`, `/api/auth/me/`), `User` customizado com `UUID`, `OrganizationMembership` e `OrganizationScopedMixin` impedindo acesso cruzado entre prefeituras.
- **`US04` (8 pts) — Cadastro de Alunos, Responsáveis e Necessidades (`StudentNeed`):** CRUD completo com validação **Zod** no frontend e **proteção LGPD no backend** (observações médicas `mobility_notes` mascaradas automaticamente como `[Acesso restrito — LGPD]` para perfis sem necessidade operacional).
- **`US05` (5 pts) — Gestão de Escolas e Vagas Adaptadas:** CRUD de `School` e `Vacancy` validando `accessible_capacity <= total_capacity` + visualização georreferenciada no **Google Maps** com botão **"Navegar por Voz"**.
- **`US06` (5 pts) — Frota Adaptada, Motoristas e Monitores:** CRUD de `Vehicle` (destaque para **Elevador Hidráulico** e vagas para cadeirantes), `Driver` (validação bloqueando CNH vencida) e `Monitor`.
- **`US07` (8 pts) — Solicitações e Aprovação Atômica de Vínculo (`Enrollment`):** Endpoint `POST /api/requests/{id}/approve/` executando `transaction.atomic()`, validando vagas adaptadas livres, incrementando ocupação e emitindo o `Enrollment` oficial.

---

## ▶️ 8. Como Rodar Localmente (Demonstração M2)

### 1. Backend (Django + DRF + Swagger — Porta `8000`)
```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\activate  |  Linux/Mac: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```
- **Healthcheck:** `http://127.0.0.1:8000/api/health/`
- **Swagger UI:** `http://127.0.0.1:8000/api/docs/`
- **Testes automatizados:** `python manage.py test apps.core.tests -v 2`

### 2. Frontend (Next.js + Tailwind + Google Maps — Porta `3000`)
```bash
cd frontend
npm install
npm run dev
```
- **Aplicação Web/Mobile:** `http://localhost:3000/login`

### 🔑 Contas Demo das 5 Personas (Senha padrão: `Demo@2027`)
| Persona | Perfil RBAC | E-mail | Comportamento LGPD |
| :--- | :--- | :--- | :--- |
| **Eng. Fernando ("Nando")** | `FLEET_MANAGER` | `fernando.gestor@prefeitura.gov.br` | Acesso completo + notas LGPD visíveis |
| **Profa. Tássia Camargo** | `SCHOOL_DIRECTOR` | `tassia.diretora@escola.gov.br` | Gestão escolar + notas LGPD visíveis |
| **Marisa ("Mari")** | `MONITOR` | `marisa.monitora@frota.gov.br` | Operação + notas LGPD visíveis |
| **Seu Valdir ("Valdivino")** | `DRIVER` | `valdir.motorista@frota.gov.br` | Notas médicas `mobility_notes` **ocultadas** |
| **Solange ("Sol")** | `GUARDIAN` | `solange.mae@familia.com` | Notas médicas restritas **ocultadas** |

---

## 📁 9. Estrutura Atual do Repositório

```text
.
├── .github/                  # Templates de Pull Request e Histórias de Usuário
├── backend/                  # API modular em Django 6 + DRF + JWT + Swagger
│   ├── config/               # settings.py (CORS, JWT, Spectacular, Postgres/SQLite) e urls.py
│   ├── apps/
│   │   ├── core/             # BaseModel (UUID), comando seed_demo.py e testes de integração
│   │   ├── organizations/    # Organization
│   │   ├── accounts/         # User customizado, OrganizationMembership, RBAC e isolamento tenant
│   │   ├── students/         # Student, Guardian, StudentGuardian, StudentNeed (LGPD)
│   │   ├── schools/          # School, Vacancy, TransportRequest (approve atômico), Enrollment
│   │   └── fleet/            # Vehicle (elevador hidráulico), Driver (validação CNH), Monitor
│   └── manage.py
├── docs/                     # Documentação Técnica, Arquitetura, UML, Backlog, OpenAPI e UX
│   ├── ADR-arquitetura.md
│   ├── backlog-sprint-planning.md
│   ├── design-system-rules.md
│   ├── diagramas-uml-processos.md
│   ├── modelagem-arquitetura-v0.1.md
│   ├── openapi-schema.yaml
│   ├── premissa_projeto.md
│   └── wireframes-fluxo-telas.md
├── frontend/                 # Aplicação Next.js 15 + TypeScript + Tailwind + Google Maps
│   └── src/
│       ├── app/              # layout.tsx (Google Fonts), login/page.tsx (US03), page.tsx
│       ├── components/       # DashboardTabs.tsx (US04-US07), GoogleMapEmbed.tsx, Providers.tsx
│       ├── context/          # AuthContext.tsx (JWT)
│       ├── lib/              # api.ts
│       └── types/            # api.ts
├── CLAUDE.md                 # Regras de contexto e integração Figma MCP
├── CONTRIBUTING.md           # Guia de GitFlow, Conventional Commits e Code Review
├── LICENSE                   # Licença de Software Livre (MIT)
└── README.md                 # Visão executiva e guia de apresentação por Marco
```

---

## 🗺️ 10. Cronograma de Marcos e Entregas

- [x] **MÊS 01 — Iniciação & Setup (Entrega: 02/12/2026 | Peso: 10%)**
  - [x] Definição de equipe, BRD/PRD, personas e histórias de usuário
  - [x] Modelagem de dados v0.1 (23 entidades) e documento de ADRs + Diagramas C4
  - [x] Estruturação do repositório GitHub (`README`, `CONTRIBUTING`, `LICENSE`, GitFlow `main`/`develop` e templates)
  - [x] Backlog do produto mapeado em Sprints no Trello com *Story Points*
  - [x] Regras do Design System inclusivo e Wireframes responsivos (Desktop + Mobile) no Figma
- [x] **MÊS 02 — Desenvolvimento I / Ciclo Core (Entrega: 13/01/2027 | Peso: 15%)**
  - [x] Backend modular Django + DRF com `migrations`, `seed_demo` e Swagger/OpenAPI (`/api/docs/`)
  - [x] Autenticação JWT Multi-Perfil (`US03`), proteção LGPD (`US04`), Escolas/Vagas (`US05`), Frota (`US06`) e `Enrollment` atômico (`US07`)
  - [x] Frontend Next.js + TypeScript + Tailwind + Google Maps integrado à API e validado com build + testes
- [ ] **MÊS 03 — Desenvolvimento II (Entrega: 17/02/2027 | Peso: 15%)**
  - [ ] Otimizador de rotas (`US02` com Google OR-Tools), gestão de viagens (`US08`), App do Monitor com Check-in/Out em 1 toque (`US01`) e painel do motorista (`US09`)
- [ ] **MÊS 04 — Polimento & Publicação em Nuvem (Entrega: 17/03/2027 | Peso: 60%)**
  - [ ] Rastreamento em tempo real e notificações push para famílias (`US10`), painel da escola (`US11`), telemetria/auditoria LGPD e deploy Cloud (`US12`)

---

## 📚 Referências Técnicas

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Supabase & PostGIS](https://supabase.com/docs/guides/database/extensions/postgis)
- [Google OR-Tools](https://developers.google.com/optimization)
