# 📐 Diagramas de Engenharia de Software (UML & Processos)

**Projeto 16:** Sistema de Gestão de Vagas e Adaptação de Transporte Escolar Inclusivo  
**Conformidade:** Lei Brasileira de Inclusão (LBI — Art. 28 e 48) e LGPD  
**Ferramenta:** Mermaid.js (Diagramas como Código — renderização nativa no GitHub)

---

## 1. Diagrama de Processos (Fluxo Operacional Ponta a Ponta — `To-Be`)

Representa o processo completo de negócio dividido por **raias (atores/áreas)**, desde a solicitação da vaga pela família até o desembarque seguro do estudante cadeirante na escola e a notificação em tempo real.

```mermaid
flowchart TD
    Start(["Inicio: Necessidade de Transporte Inclusivo"])

    subgraph Familia["Raia 1: Mae / Responsavel (Solange)"]
        F1["Solicitar vaga de transporte adaptado<br/>informando endereco e necessidades"]
        F2["Receber notificacao push de embarque<br/>e acompanhar van no mapa"]
        F3["Receber confirmacao de desembarque<br/>seguro na escola"]
    end

    subgraph Gestao["Raia 2: Gestor da Frota (Eng. Fernando) + Backend Django"]
        G1["Analisar TransportRequest e verificar<br/>vaga adaptada disponivel na escola"]
        G2{"Ha vaga adaptada<br/>disponivel?"}
        G3["Rejeitar ou colocar em lista de espera<br/>e notificar responsavel"]
        G4["Aprovar em transacao atomica:<br/>atualizar Vacancy e emitir Enrollment"]
        G5["Executar Otimizador de Rotas OR-Tools<br/>respeitando elevador e cadeiras"]
        G6["Escalar Viagem: Veiculo + Motorista + Monitora"]
    end

    subgraph Campo["Raia 3: Motorista (Seu Valdir) e Monitora (Marisa)"]
        C1["Iniciar viagem e seguir rota guiada<br/>no Google Maps por voz"]
        C2["Chegar na parada e acionar<br/>elevador hidraulico e cinto 5 pontos"]
        C3["Registrar Check-in em 1 toque ou QR Code<br/>AttendanceEvent: BOARDING"]
        C4["Chegar na escola e registrar Check-out<br/>AttendanceEvent: ALIGHTING"]
        C5{"Todos os alunos<br/>fizeram Check-out?"}
        C6["Bloquear encerramento da viagem<br/>Trava Anti-Esquecimento"]
        C7["Encerrar viagem com auditoria"]
    end

    subgraph Escola["Raia 4: Diretora Escolar (Profa. Tassia)"]
        E1["Monitorar ETA das vans no portal<br/>Alerta de 5 minutos antes da chegada"]
        E2["Posicionar equipe de apoio no portao<br/>para recepcao dos cadeirantes"]
    end

    End(["Fim: Aluno recebido com seguranca na escola"])

    Start --> F1
    F1 --> G1
    G1 --> G2
    G2 -->|"Nao"| G3
    G3 --> End
    G2 -->|"Sim"| G4
    G4 --> G5
    G5 --> G6
    G6 --> C1
    C1 --> C2
    C2 --> C3
    C3 -->|"Push FCM em tempo real"| F2
    C3 --> E1
    E1 --> E2
    E2 --> C4
    C4 -->|"Push FCM de chegada"| F3
    C4 --> C5
    C5 -->|"Nao"| C6
    C6 --> C4
    C5 -->|"Sim"| C7
    C7 --> End
```

### Comparativo Resumido (`As-Is` vs `To-Be`)
- **Processo Atual (`As-Is`):** Controle em papel → rotas empíricas sem otimização → atrasos severos → ausência de check-in/check-out auditável → famílias sem informação durante o trajeto.
- **Processo Proposto (`To-Be`):** Solicitação digital validada atomicamente (`Enrollment`) → rotas otimizadas por capacidade adaptada → check-in/check-out com trava anti-esquecimento → rastreamento e alertas em tempo real para famílias e escola.

---

## 2. Diagrama de Classes (UML)

Modelagem orientada a objetos refletindo diretamente os módulos Django implementados no **Mês 2 (`US03`–`US07`)** e os módulos operacionais de **Logística e Monitoramento (`Mês 3`–`Mês 4`)**.

```mermaid
classDiagram
    class Organization {
        +UUID id
        +String name
        +String cnpj
        +String organization_type
        +Boolean is_active
    }

    class User {
        +UUID id
        +String full_name
        +String email
        +String phone
        +Boolean is_active
        +authenticate()
    }

    class OrganizationMembership {
        +UUID id
        +String role
        +Boolean is_active
        +can_view_mobility_notes() Boolean
    }

    class Student {
        +UUID id
        +String full_name
        +Date birth_date
        +String registration_number
        +Boolean is_active
    }

    class Guardian {
        +UUID id
        +String full_name
        +String cpf
        +String phone
        +String email
    }

    class StudentGuardian {
        +UUID id
        +String relationship
        +Boolean is_primary
        +Boolean can_receive_notifications
    }

    class StudentNeed {
        +UUID id
        +String wheelchair_type
        +Boolean requires_companion
        +Boolean boarding_assistance
        +Text mobility_notes
        +redact_for_lgpd(user) String
    }

    class School {
        +UUID id
        +String name
        +Text address
        +Decimal latitude
        +Decimal longitude
        +String phone
    }

    class Vacancy {
        +UUID id
        +Integer school_year
        +Integer total_capacity
        +Integer accessible_capacity
        +Integer occupied_total
        +Integer occupied_accessible
        +String status
        +available_accessible() Integer
    }

    class TransportRequest {
        +UUID id
        +Text pickup_address
        +Decimal pickup_latitude
        +Decimal pickup_longitude
        +String status
        +DateTime requested_at
        +approve_atomic() Enrollment
        +reject() void
    }

    class Enrollment {
        +UUID id
        +Date start_date
        +Date end_date
        +String status
    }

    class Vehicle {
        +UUID id
        +String plate
        +String brand
        +String model
        +Integer passenger_capacity
        +Integer wheelchair_capacity
        +Boolean has_hydraulic_lift
    }

    class Driver {
        +UUID id
        +String full_name
        +String cpf
        +String cnh_number
        +String cnh_category
        +Date cnh_expiration
        +is_cnh_expired() Boolean
    }

    class Monitor {
        +UUID id
        +String full_name
        +String cpf
        +String phone
    }

    class Route {
        +UUID id
        +String name
        +Text description
        +optimize_stops() List
    }

    class RouteStop {
        +UUID id
        +String name
        +Text address
        +Integer sequence
    }

    class Trip {
        +UUID id
        +DateTime departure_time
        +DateTime started_at
        +DateTime finished_at
        +String status
        +can_finish() Boolean
    }

    class AttendanceEvent {
        +UUID id
        +String event_type
        +DateTime occurred_at
        +String confirmation_method
    }

    Organization "1" --> "0..*" OrganizationMembership : possui
    User "1" --> "0..*" OrganizationMembership : vincula
    Organization "1" --> "0..*" Student : gerencia
    Organization "1" --> "0..*" School : atende
    Organization "1" --> "0..*" Vehicle : opera
    Organization "1" --> "0..*" Driver : emprega
    Organization "1" --> "0..*" Monitor : emprega
    Organization "1" --> "0..*" Route : define

    Student "1" --> "0..1" StudentNeed : detalha
    Student "1" --> "0..*" StudentGuardian : associa
    Guardian "1" --> "0..*" StudentGuardian : responsavel
    User "0..1" --> "0..1" Guardian : conta
    User "0..1" --> "0..1" Driver : conta
    User "0..1" --> "0..1" Monitor : conta

    School "1" --> "0..*" Vacancy : oferta
    Student "1" --> "0..*" TransportRequest : solicita
    School "1" --> "0..*" TransportRequest : destino
    Vacancy "0..1" --> "0..*" TransportRequest : reserva
    TransportRequest "1" --> "0..1" Enrollment : origina

    Route "1" --> "1..*" RouteStop : ordena
    Route "1" --> "0..*" Trip : executa
    Vehicle "1" --> "0..*" Trip : realiza
    Driver "1" --> "0..*" Trip : conduz
    Monitor "1..*" --> "0..*" Trip : acompanha
    Trip "1" --> "0..*" AttendanceEvent : registra
```

---

## 3. Diagrama de Casos de Uso (UML)

Mapeia as interações dos **5 Atores (Personas)** e dos **Sistemas Externos** com os casos de uso do sistema, destacando relações de obrigatoriedade (`<<include>>`) e extensão (`<<extend>>`).

```mermaid
flowchart LR
    %% Atores Primarios (Esquerda)
    Gestor["Ator: Gestor da Frota<br/>Eng. Fernando"]
    Diretora["Ator: Diretora Escolar<br/>Profa. Tassia"]
    Monitora["Ator: Monitora da Van<br/>Marisa Mari"]
    Motorista["Ator: Motorista<br/>Seu Valdir"]
    Mae["Ator: Mae / Responsavel<br/>Solange Sol"]

    %% Fronteira do Sistema
    subgraph Sistema["Sistema de Gestao de Vagas e Transporte Escolar Inclusivo"]
        UC01(("UC01: Autenticar Usuario<br/>JWT e RBAC"))
        UC02(("UC02: Gerenciar Alunos e<br/>Necessidades LGPD"))
        UC03(("UC03: Gerenciar Escolas<br/>e Vagas Adaptadas"))
        UC04(("UC04: Gerenciar Frota,<br/>Motoristas e Monitores"))
        UC05(("UC05: Solicitar Vaga<br/>de Transporte"))
        UC06(("UC06: Aprovar Vaga e<br/>Gerar Enrollment"))
        UC07(("UC07: Calcular Rota<br/>Otimizada VRP"))
        UC08(("UC08: Consultar Proxima<br/>Parada e GPS Voz"))
        UC09(("UC09: Registrar Check-in<br/>e Check-out 1 Toque"))
        UC10(("UC10: Ler QR Code<br/>do Estudante"))
        UC11(("UC11: Rastrear Van ao Vivo<br/>e Receber Push"))
        UC12(("UC12: Monitorar ETA das<br/>Vans no Portao"))
        UC13(("UC13: Enviar Notificacao<br/>Push aos Responsaveis"))
    end

    %% Atores Secundarios (Direita)
    GoogleMaps["Sistema Externo:<br/>Google Maps / OR-Tools"]
    FCM["Sistema Externo:<br/>Firebase Cloud Messaging"]

    %% Associacoes Atores -> Casos de Uso
    Gestor --> UC01
    Gestor --> UC02
    Gestor --> UC03
    Gestor --> UC04
    Gestor --> UC06
    Gestor --> UC07

    Diretora --> UC01
    Diretora --> UC03
    Diretora --> UC12

    Monitora --> UC01
    Monitora --> UC09

    Motorista --> UC01
    Motorista --> UC08

    Mae --> UC01
    Mae --> UC05
    Mae --> UC11

    %% Relacoes include / extend
    UC06 -.->|"include"| UC03
    UC09 -.->|"include"| UC13
    UC10 -.->|"extend"| UC09

    %% Integracoes Externas
    UC07 --> GoogleMaps
    UC08 --> GoogleMaps
    UC11 --> GoogleMaps
    UC13 --> FCM
```

### Matriz de Rastreabilidade (Casos de Uso × Histórias de Usuário × Marcos)

| Caso de Uso | Ator Principal | História Relacionada | Marco |
| :--- | :--- | :--- | :---: |
| **UC01 — Autenticar Usuário (JWT/RBAC)** | Todos os 5 Atores | `US03` | M2 ✅ |
| **UC02 — Gerenciar Alunos e Necessidades (LGPD)** | Gestor da Frota | `US04` | M2 ✅ |
| **UC03 — Gerenciar Escolas e Vagas Adaptadas** | Gestor / Diretora | `US05` | M2 ✅ |
| **UC04 — Gerenciar Frota, Motoristas e Monitores** | Gestor da Frota | `US06` | M2 ✅ |
| **UC05 / UC06 — Solicitar e Aprovar Vaga (`Enrollment`)** | Mãe / Gestor | `US07` | M2 ✅ |
| **UC07 — Calcular Rota Otimizada (OR-Tools)** | Gestor da Frota | `US02` | M3 |
| **UC08 — Consultar Próxima Parada e GPS por Voz** | Motorista | `US09` | M3 |
| **UC09 / UC10 — Check-in / Check-out (1 Toque / QR)** | Monitora da Van | `US01` | M3 |
| **UC11 / UC13 — Rastreamento ao Vivo e Push (FCM)** | Mãe / Responsável | `US10` | M4 |
| **UC12 — Monitorar ETA das Vans no Portão** | Diretora Escolar | `US11` | M4 |
