# Enterprise Integration Fuse

**Dedicated Self-Hosted Integration Middleware Platform** for safely connecting existing production applications, legacy Oracle databases, SOAP/REST APIs, file systems, and message brokers.

## Features
- **Self-Hosted First**: 100% containerized with Docker Compose (`PostgreSQL 16`, `RabbitMQ 3`, `Java 21 + Spring Boot 3.3 + Apache Camel 4.8`, `React 18 + TypeScript + Nginx`, plus optional `Prometheus + Grafana` monitoring).
- **Security & RBAC**: JWT authentication, 6 enterprise roles (`PLATFORM_ADMIN`, `INTEGRATION_ADMIN`, `INTEGRATION_DEVELOPER`, `INTEGRATION_OPERATOR`, `MONITORING_USER`, `AUDITOR`), AES-256-GCM encrypted connection secrets, and immutable audit logs.
- **Adapter Framework**: Standardized `FuseAdapter` SPI with built-in `REST`, `ORACLE_DB`, `SOAP`, `FILE`, and `RABBITMQ` adapters.
- **Visual Workflow Designer**: Interactive drag-and-drop canvas with zoom/pan, context-sensitive node configuration, validation, and Camel route execution.
- **Data Transformation Designer**: Visual source-to-target schema mapping across JSON, XML, and CSV with safe sandboxed functions.
- **Operations & Reliability**: Execution trace timeline, correlation IDs, retry policies, dead-letter tracking, and health monitoring.

## Quickstart (Self-Hosted Docker Compose)

### Option A: Standard Mode (PostgreSQL 16 + RabbitMQ + Full Stack)
```bash
cp .env.example .env
# Edit .env with strong production secrets
docker compose up -d --build
```

### Option B: Zero-Database File-Based Mode (`FUSE_CONFIG_SOURCE=file`)
Run without PostgreSQL using local JSON configuration files (`./config`):
```bash
docker compose -f docker-compose.file-mode.yml up -d --build
```

- **Web Console**: http://localhost:3000
- **Backend API & Swagger UI**: http://localhost:8080/swagger-ui.html
- **RabbitMQ Management**: http://localhost:15672
- **Monitoring Stack** (optional):
  ```bash
  docker compose --profile monitoring up -d
  ```
  - Prometheus: http://localhost:9090
  - Grafana: http://localhost:3001

## Default Seeded Credentials (Change Immediately)
- **Username**: `admin`
- **Password**: `FuseAdmin!2026`
- **Role**: `PLATFORM_ADMIN`

## Documentation
- [Architecture & Phase 1 Blueprint](docs/ARCHITECTURE.md)
- [Production Integration Risk Assessment](docs/PRODUCTION_RISK_ASSESSMENT.md)
