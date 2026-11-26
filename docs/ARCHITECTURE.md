# Enterprise Integration Fuse — Architecture & Phase 1 Blueprint

## 1. Executive Summary
**Enterprise Integration Fuse** is a dedicated, self-hosted Integration Middleware Platform designed to safely connect existing production applications, legacy Oracle databases, SOAP/REST services, file-based systems, and message brokers without requiring modifications or downtime on connected production systems.

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Users & External Systems"]
        UI["Web Console (React + TypeScript)"]
        EXT_API["External REST / Webhook Clients"]
        EXT_SYS["Production Systems (Oracle, REST, SOAP, SFTP, Files)"]
    end

    subgraph Edge["Self-Hosted Edge & Reverse Proxy"]
        NGINX["Nginx Reverse Proxy / TLS Termination"]
    end

    subgraph Core["Integration Middleware Core (Java 21 + Spring Boot 3.3)"]
        SEC["Spring Security (JWT + RBAC)"]
        API["Management REST APIs (OpenAPI 3)"]
        ADMIN["Platform Admin (Apps, Adapters, Connections, Envs)"]
        DESIGN["Workflow & Transformation Metadata Service"]
        CAMEL["Apache Camel 4.8 Integration Runtime"]
        CRYPTO["AES-256-GCM Secret Vault Service"]
        AUDIT["Immutable Audit & Execution Trace Service"]
    end

    subgraph Data["Persistence & Messaging"]
        PG[("PostgreSQL 16 (Metadata, Config, Executions, Audit)")]
        RMQ["RabbitMQ 3 (Async Queues, Retries, DLQ)"]
    end

    subgraph Obs["Observability Stack"]
        PROM["Prometheus"]
        GRAF["Grafana"]
    end

    UI --> NGINX
    EXT_API --> NGINX
    NGINX --> SEC
    SEC --> API
    API --> ADMIN
    API --> DESIGN
    ADMIN --> CRYPTO
    DESIGN --> CAMEL
    CAMEL <--> EXT_SYS
    CAMEL <--> RMQ
    ADMIN --> PG
    DESIGN --> PG
    AUDIT --> PG
    CAMEL --> AUDIT
    Core --> PROM --> GRAF
```

## 2.1 Execution & Logging Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client / Webhook
    participant Filter as RequestResponseLoggingFilter
    participant Auth as JWT & RBAC Security
    participant Camel as CamelRouteService
    participant Adapter as FuseAdapter (Oracle 10g/19c / REST)
    participant LogSvc as FuseLoggingService
    participant DB as PostgreSQL (executions / integration_logs)

    Client->>Filter: POST /api/v1/integrations/{id}/execute
    Filter->>Filter: Assign/Propagate X-Correlation-ID
    Filter->>Auth: Validate Bearer JWT & Role
    Auth->>Camel: executeIntegration(id, payload)
    Camel->>DB: Insert Execution (RUNNING)
    Camel->>LogSvc: ORCHESTRATION_START (INFO)
    Camel->>Adapter: Execute Route Step / Connection
    Adapter-->>Camel: Result / Banner / Response
    Camel->>LogSvc: ORCHESTRATION_STEP & ADAPTER_REQUEST_RESPONSE (DEBUG, masked)
    Camel->>DB: Update Execution (COMPLETED, durationMs)
    Camel->>LogSvc: ORCHESTRATION_END (INFO)
    Filter->>LogSvc: HTTP_REQUEST_RESPONSE (DEBUG, masked)
    Filter-->>Client: 200 OK + X-Correlation-ID
```

## 2.2 Database Entity-Relationship Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : assigns
    ENVIRONMENTS ||--o{ APPLICATIONS : scopes
    ENVIRONMENTS ||--o{ CONNECTIONS : scopes
    APPLICATIONS ||--o{ CONNECTIONS : owns
    ADAPTERS ||--o{ CONNECTIONS : implements
    APPLICATIONS ||--o{ INTEGRATIONS : source_or_target
    INTEGRATIONS ||--o{ EXECUTIONS : runs
    EXECUTIONS ||--o{ EXECUTION_STEPS : traces
    EXECUTIONS ||--o{ INTEGRATION_LOGS : logs
    INTEGRATIONS {
        uuid id PK
        string code UK
        string status
        string deployment_status
        jsonb workflow_graph
    }
    CONNECTIONS {
        uuid id PK
        string adapter_code FK
        string encrypted_secrets
        boolean read_only
    }
    INTEGRATION_LOGS {
        uuid id PK
        string correlation_id
        string log_level
        string event_type
        text request_payload
        text response_payload
    }
```

## 3. Technology Stack Validation
| Layer | Technology | Version | Rationale |
| :--- | :--- | :--- | :--- |
| **Backend & Runtime** | Java + Spring Boot + Apache Camel | Java 21 LTS, Spring Boot 3.3.5, Camel 4.8.1 | Enterprise-grade EIP engine, long-term support, native virtual threads support, rich Camel component ecosystem. |
| **Security** | Spring Security + JJWT + AES-256-GCM | Spring Security 6.3, JJWT 0.12.6 | Stateless JWT auth, fine-grained RBAC, encrypted credentials at rest (never returned to frontend). |
| **Database** | PostgreSQL + Flyway | PostgreSQL 16, Flyway 10 | ACID metadata/config storage, JSONB for flexible workflow/schema graphs, versioned migrations. |
| **Messaging** | RabbitMQ | RabbitMQ 3.13 | Reliable AMQP 0-9-1 buffering, dead-letter exchanges, decoupling, future Kafka extensibility. |
| **Frontend** | React + TypeScript + Vite + Tailwind CSS | React 18.3, TS 5.6, Vite 5.4, Tailwind 3.4 | Modern, responsive, fast SPA with custom interactive SVG/HTML workflow & mapping designers. |
| **Deployment** | Docker + Docker Compose + Nginx | Compose v2 | Zero-cloud-dependency self-hosted deployment on Linux VMs, on-prem servers, or Windows dev. |
| **Observability** | Micrometer + Prometheus + Grafana | Actuator + Prometheus | `/actuator/prometheus` metrics, structured JSON logs, health checks. |

## 4. Module Breakdown
1. **Dual Configuration Store (`FuseConfigStore`)**: Admin-configurable persistence layer supporting **PostgreSQL (`database` mode)** or **Zero-DB JSON Files (`file` mode)** via `FUSE_CONFIG_SOURCE=database|file` and `SPRING_PROFILES_ACTIVE=file`.
2. **Platform Administration Module**: Applications, Environments (`DEV`, `TEST`, `UAT`, `STAGING`, `PROD`), Users, Roles, Permissions, Settings.
2. **Adapter / Connector Framework**: Standardized `FuseAdapter` SPI (`testConnection`, `execute`, `validateConfig`, `metadata`), built-in adapters (`REST`, `ORACLE_DB`, `SOAP`, `FILE`, `RABBITMQ`), and extensible registry.
3. **Connection Management**: Reusable, environment-scoped connections with encrypted secrets (`AES-256-GCM`), pool/timeout limits, and live connection testing.
4. **Workflow & Transformation Metadata**: Versioned integration definitions, visual node/edge graphs, and sandboxed transformation mappings (no arbitrary code execution).
5. **Integration Runtime Engine**: Embedded Apache Camel 4.8 `CamelContext` dynamically compiling validated workflow definitions into isolated Camel routes with correlation IDs, retry policies, and dead-letter handling.
6. **Monitoring, Execution & Audit**: Execution/step history, correlation trace timeline, immutable audit log, and Prometheus metrics.

## 5. Project Structure
```text
Fuse/
├── docker-compose.yml              # Full self-hosted stack (Postgres, RabbitMQ, Backend, Frontend, Monitoring)
├── .env.example                    # Environment configuration template
├── README.md                       # Quickstart & self-hosted deployment guide
├── docs/
│   ├── ARCHITECTURE.md             # Complete architecture & Phase 1 blueprint
│   └── PRODUCTION_RISK_ASSESSMENT.md # Production coexistence & safety controls
├── infra/
│   └── prometheus/prometheus.yml   # Metrics scrape configuration
├── backend/                        # Java 21 + Spring Boot + Apache Camel
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/
│       ├── main/java/com/fuse/platform/
│       │   ├── config/             # Security, OpenAPI, Camel, Crypto config
│       │   ├── domain/             # JPA entities
│       │   ├── repository/         # Spring Data JPA repositories
│       │   ├── security/           # JWT provider, filter, RBAC user details
│       │   ├── adapter/            # Adapter SPI & built-in adapters
│       │   ├── runtime/            # Camel route compiler & execution engine
│       │   ├── service/            # Business logic & audit services
│       │   └── web/                # REST controllers & DTOs
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/migration/V1__init_schema.sql
│       └── test/java/com/fuse/platform/
└── frontend/                       # React 18 + TypeScript + Vite + Tailwind
    ├── package.json
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── types/                  # TypeScript domain models
        ├── api/                    # Typed API client + offline demo fallback
        ├── components/             # Layout, shared UI, charts, badges
        └── pages/                  # Dashboard, Apps, Adapters, Connections, Designer, etc.
```

## 6. Development Roadmap
- **Phase 1 (Implemented Foundation)**: Project structure, Docker Compose, PostgreSQL Flyway schema, JWT/RBAC security, AES-256-GCM secret encryption, Application Registry, Adapter Registry & SPI, Connection Management + testing, Integration & Workflow persistence, Camel runtime foundation, Execution & Audit tracking, and Modern React/TS UI with Visual Workflow & Transformation Designers.
- **Phase 2**: Live Oracle JDBC driver integration & stored procedure execution, WSDL parser for SOAP, local/SFTP file polling routes.
- **Phase 3**: Full drag-and-drop workflow validation & live Camel route hot-deployment from canvas.
- **Phase 4**: Advanced sandboxed transformation functions & XML/CSV/JSON streaming mappers.
- **Phase 5**: Automated exponential-backoff retry worker, idempotency store, and selective step replay.
- **Phase 6**: Quartz/Cron scheduler & RabbitMQ consumer/producer route templates.
- **Phase 7**: Multi-environment promotion, approval gates, and rollback automation.
- **Phase 8**: Kafka adapter, Kubernetes Helm charts, HashiCorp Vault integration, and HA clustering.
