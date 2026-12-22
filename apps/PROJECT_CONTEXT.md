# PROJECT_CONTEXT.md — SuperBatch Architecture Reference

> **Purpose:** Complete read-only architecture snapshot of the SuperBatch repository, capturing module layout, dependencies, backend/frontend structure, database design, security & licensing flow, inter-service communication, and build/run commands.

---

## 1. Project Structure & Dependencies

```text
super-batch/
├── README.md                    # High-level overview (partially outdated — see §8)
├── docs/                        # Empty placeholder directory
└── apps/
    ├── AGENTS.md                # Development & engineering guidelines
    ├── PROJECT_CONTEXT.md       # This architecture document
    ├── package.json             # Root dev/build orchestrator (concurrently + tsx)
    ├── dev-env.bat              # Windows local dev environment script
    ├── gateway/                 # Spring Cloud Gateway WebMVC (Java 21, port 8080)
    ├── common/                  # Shared security & JWT auto-configuration JAR (Java 21)
    ├── backend/                 # Core Spring Boot business API & Flyway owner (Java 21, port 8081)
    ├── acquisition/             # OPC-UA data acquisition service (Java 21, port 8082)
    ├── ai/                      # FastAPI BCT anomaly-detection service (Python, standalone)
    ├── frontend/                # Next.js 16 + React 19 + TypeScript web app (port 3030)
    ├── desktop/                 # Electron 43 desktop wrapper
    └── installer/               # TypeScript build pipeline + Inno Setup + bundled runtimes
```

### Core Stack by Module

| Module | Framework / Runtime | Key Dependencies | Default Port |
|---|---|---|---|
| `gateway` | Spring Boot `4.2.0` / Spring Cloud `2026.0.0` (Java 21) | `spring-cloud-starter-gateway-server-webmvc`, `spring-boot-starter-security`, `oauth2-resource-server`, `actuator`, `jackson-datatype-jsr310`, `com.supertech:common:1.0.0` | `8080` |
| `common` | Spring Boot `4.2.0` (Java 21, JAR) | `spring-boot-starter-security`, `spring-boot-starter-webmvc`, `jjwt-*` `0.12.6`, `lombok` | Library |
| `backend` | Spring Boot `4.0.6` (Java 21) | `data-jpa`, `validation`, `webmvc`, `security`, `actuator`, `postgresql`, `flyway` (`4.1.0` starter / `12.10.0` postgres), `jjwt-*` `0.13.0`, `spring-aop` `5.3.39`, `com.supertech:common:1.0.0` | `8081` |
| `acquisition` | Spring Boot `4.2.0` (Java 21) | `data-jpa`, `security`, `validation`, `webmvc`, `actuator`, `postgresql`, Eclipse Milo `milo-sdk-client` `1.1.6`, `com.supertech:common:1.0.0` | `8082` |
| `ai` | Python / FastAPI | `fastapi`, `uvicorn[standard]`, `pandas`, `numpy`, `scikit-learn`, `joblib`, `pydantic`, `pytest`, `httpx` | Standalone |
| `frontend` | Next.js `16.2.6` / React `19.2.4` / TS `5` | Tailwind CSS `4`, `radix-ui`, `shadcn`, `@tanstack/react-query`, `@tanstack/react-table`, `react-hook-form`, `zod`, `axios`, `recharts`, `@react-pdf/renderer`, `lucide-react`, `sonner`, `jwt-decode` | `3030` |
| `desktop` | Electron `43.1.1` / TS `7.0.2` | `electron-builder`, `concurrently`, `wait-on` | Wraps `:3030` |
| `installer` | Node + `tsx` + Inno Setup | `setup.iss`, `code/*.iss`, `scripts/*.ts`, bundled `runtime/{java,node,nssm}` | Build tool |

---

## 2. Backend Modules (`apps/backend`)

Root package: `com.supertech.superbatch` (12 top-level packages, **39 controllers**, **36 entities**).

| Package | Sub-packages | Controllers |
|---|---|---|
| `application` | `controller`, `dto`, `service` | `ApplicationController` |
| `audit` | `controller`, `dto`, `entity`, `enums`, `mapper`, `repository`, `service`, `specification` | `BatchAuditController` |
| `batch` | `batch`, `batch_sop`, `batch_sop_material`, `batch_sop_parameter` | `BatchController` |
| `common` | `config`, `controller`, `dto`, `enums`, `exception`, `filter`, `security`, `service`, `util` | `MetadataController` |
| `controller` | — | `HomeController` |
| `dashboard` | `controller`, `dto`, `enums`, `helper`, `mapper`, `service` | `DashboardController` |
| `manager` | `auth`, `common`, `license`, `module`, `permission`, `role`, `setup`, `user` | `AuthController`, `LicenseController`, `InternalLicenseController`, `ModuleController`, `InternalPermissionController`, `RoleController`, `SetupController`, `UserController` |
| `plant` | `action`, `area`, `common`, `controlmodule`, `equipment`, `material`, `message`, `opcua`, `parameter`, `plant`, `tag`, `taglog`, `transition`, `unit` | `ActionController`, `AreaController`, `EquipmentHierarchyController`, `PlantHierarchyController`, `ControlModuleController`, `EquipmentController`, `MaterialController`, `MessageController`, `OpcUaServerConfigController`, `ParameterController`, `PlantController`, `TagController`, `TagLogController`, `TransitionController`, `UnitController` |
| `recipe` | `recipe`, `recipe_sop`, `recipe_sop_material`, `recipe_sop_parameter` | `RecipeController`, `RecipeSOPController` |
| `report` | `controller`, `dto`, `helper`, `mapper`, `service`, `specification` | `ReportController`, `ReportConfigurationController`, `ReportExportController` |
| `sample_check` | `batch_check`, `batch_check_result`, `check_parameter`, `check_parameter_options`, `material_correction` | `BatchCheckController`, `CheckParameterController`, `MaterialCorrectionController` |
| `scheduler` | `control_recipe`, `control_recipe_sop`, `control_recipe_sop_material`, `control_recipe_sop_parameter` | `ControlRecipeController`, `ControlRecipeSOPController` |

### Acquisition Service (`apps/acquisition`)

Root package: `com.supertech.acquisition`.
- `common` — `ApiResponse`, exception classes, `GlobalExceptionHandler`, `RequestLoggingFilter`
- `opcua` — `OpcUaClientFactory`, `OpcUaClientManager`, `OpcUaController`, browse/read/connection services, `OpcUaServerConfig` entity & repository
- `taglog` — `TagLog` entity, repository, mapper, service

### AI Service (`apps/ai`)

Standalone FastAPI service (`app/main.py`) exposing `bct_analysis` routes (`app/api/routes/bct_analysis.py`), feature analysis (`app/features/bct_analysis/*`), ML training/prediction (`app/ml/bct_analysis/*`), saved models (`artifacts/bct_analysis/*.joblib`), and training CSVs (`training/datasets/*`). Not currently routed through `gateway` or started by `apps/package.json`.

---

## 3. Frontend (`apps/frontend`)

Next.js 16 App Router configured for standalone production builds (`next.config.ts`).

### Routes (`app/`)
- `/` (`app/page.tsx`) & `/reset-first-password`
- `app/(Module)/Dashboard`
- `app/(Module)/PlantModel` — `plant`, `area`, `unit`, `equipment`, `control-module`, `materials`, `process`, `message`, `check-parameter`, `opc-ua`
- `app/(Module)/Recipe` & `/Recipe/edit`
- `app/(Module)/Scheduler` & `/Scheduler/edit`
- `app/(Module)/Batch/view` & `/Batch/check`
- `app/(Module)/Report` & `/Report/Detail`
- `app/(Module)/Audit`
- `app/(Module)/Manager` — `users`, `roles`, `license`
- `app/(Module)/Setting` — `profile`, `application`

### Feature Modules (`features/`)
`acquisition`, `application`, `audit`, `batch`, `check`, `common`, `dashboard`, `manager`, `plant`, `recipe`, `report`, `scheduler`, `setting`, `title-bar`

### Shared Layer (`common/`)
- `components/` — shadcn/ui primitives, data tables, form controls, charts, navigation/sidebar, PDF export (`@react-pdf/renderer`), mapping UI
- `hooks/`, `providers/`, `types/`, `utils/`
- `lib/` — `axios.ts` (injects Bearer token from `localStorage` `user`, handles 401 `TOKEN_EXPIRED`/`INVALID_TOKEN`), `query-client.ts`, `show-api-error.ts`, `show-form-error.ts`, `format-enum.ts`, `formatMinutes.ts`, `utils.ts`
- Runtime API URL loaded from `public/config.js` (`window.__SUPERBATCH_CONFIG__.API_URL = "http://127.0.0.1:8080/api"`)

### Desktop (`apps/desktop`)
Electron app (`src/main.ts`, `src/preload.ts`, `src/config.ts`) with `window-manager`, `download-manager`, `ipc-handlers`, `deep-links`, and `splash.html`. Loads `http://${HOSTNAME}:${PORT}` (default `http://localhost:3030`).

---

## 4. Database Entities & Migrations

- **Database:** PostgreSQL (shared by `backend` and `acquisition`).
- **Schema Management:** Flyway in `backend` (`spring.flyway.enabled=true`, `ddl-auto=validate`). `acquisition` has `spring.flyway.enabled=false`, `ddl-auto=none`.
- **Migrations:** `V1__create_schema.sql` through `V45__add_is_min_max_to_check_parameter.sql` (`V33` is skipped).

### Entities by Domain (36 total in `backend`)
- **Audit:** `BatchAudit`
- **Batch Execution:** `Batch`, `BatchSOP`, `BatchSOPMaterial`, `BatchSOPParameter`
- **Manager / Security / Licensing:** `License`, `Module`, `Permission`, `DefaultRole`, `Role`, `User`
- **Plant Model (ISA-88) & OPC-UA:** `Plant`, `Area`, `Unit`, `Equipment`, `ControlModule`, `Tag`, `TagLog`, `OpcUaServerConfig`, `Material`, `Parameter`, `Action`, `Transition`, `Message`
- **Master Recipe:** `Recipe`, `RecipeSOP`, `RecipeSOPParameter`
- **Quality / Sample Check:** `BatchCheck`, `BatchCheckResult`, `CheckParameter`, `CheckParameterOptions`, `MaterialCorrection`
- **Scheduler / Control Recipe:** `ControlRecipe`, `ControlRecipeSOP`, `ControlRecipeSOPMaterial`, `ControlRecipeSOPParameter`

---

## 5. Authentication, Authorization & Licensing

1. **Shared JWT Auto-Config (`common`):**
   - `CommonSecurityAutoConfiguration` provides `JwtService`, `JwtAuthenticationFilter`, `CommonAuthenticationEntryPoint`, and `CommonAccessDeniedHandler`.
   - `JwtAuthenticationFilter` parses `Authorization: Bearer <token>`, validates issuer/audience/expiry (`JWT_SECRET`, `JWT_EXP`, issuer `superbatch-auth`, audience `superbatch`), and populates `SecurityContext` with a `UsernamePasswordAuthenticationToken` (`principal = userId`, authority `ROLE_<role>`).
2. **Gateway Security (`gateway`):**
   - Permits: `OPTIONS /**`, `/api/auth/**`, `/api/setup`, `/api/setup/**`, `/api/application/**`, `/api/license/**`, `/api/metadata/**`, `/internal/**`, `/actuator/health`.
   - Runs `JwtAuthenticationFilter` before `UsernamePasswordAuthenticationFilter`, and `LicenseValidationFilter` after it.
   - `LicenseStartupValidator` and `LicenseValidationScheduler` (every 5 min / `300000ms`) poll the backend's internal license endpoint and update `LicenseStatusService`.
3. **Backend Security (`backend`):**
   - Mirrors the same `permitAll()` routes and `JwtAuthenticationFilter`.
   - Exposes `InternalLicenseController` (`/internal/license/valid`) and `InternalPermissionController` (`/internal/permission/check`), both verifying `X-Internal-Service-Secret` against `${gateway.internal.secret}`.
   - Validates licenses against `${LICENSE_SERVER_URL}` using `${LICENSE_PUBLIC_KEY}` (interval `3600000ms`).
   - Encrypts sensitive OPC-UA config with `${OPCUA_ENCRYPTION_SECRET}` (`AesEncryptionUtil`).

---

## 6. Inter-Service Communication

```text
Desktop (Electron) ──loads──▶ Frontend (Next.js :3030)
                                 │  (public/config.js → http://127.0.0.1:8080/api)
                                 ▼
                         Gateway (:8080)
                    ┌────────────┴────────────┐
                    │ /api/acquisition/**     │ /api/**
                    ▼                         ▼
           Acquisition (:8082)         Backend (:8081)
           (OPC-UA / Eclipse Milo)     (Flyway owner)
                    └────────────┬────────────┘
                                 ▼
                            PostgreSQL
```

- `GatewayRouteConfig` evaluates `/api/acquisition/**` → `http://localhost:8082` before `/api/**` → `http://localhost:8081`.
- Gateway → Backend internal calls authenticate using `X-Internal-Service-Secret`.
- `acquisition` connects directly to the same PostgreSQL database and communicates with industrial PLCs/servers via OPC-UA (Eclipse Milo).

---

## 7. Build & Execution Commands

Run from `apps/`:

```bash
npm run dev:gateway       # cd gateway && mvnw.cmd -q spring-boot:run   (:8080)
npm run dev:backend       # cd backend && mvnw.cmd -q spring-boot:run   (:8081)
npm run dev:acquisition   # cd acquisition && mvnw.cmd -q spring-boot:run (:8082)
npm run dev:frontend      # npm --prefix frontend run dev               (:3030)
npm run dev:desktop       # npm --prefix desktop run dev
npm run dev:all           # Run all 5 concurrently
npm run build:all         # tsx installer/build-dist.ts (builds services, frontend, desktop & setup.iss)
```

Individual builds:
- **Java modules:** `mvnw.cmd clean package` (build `apps/common` first if modified)
- **Frontend:** `npm run build` / `npm run build:standalone` / `npm run lint`
- **Desktop:** `npm run build` / `npm run dist`
- **AI service:** `uvicorn app.main:app --reload` (from `apps/ai`)

---

## 8. Known Issues & Technical Debt

| # | Area | Issue |
|---|---|---|
| 1 | `gateway` — Licensing | `LicenseValidationFilter` checks `instanceof JwtAuthenticationToken`, but `common`'s `JwtAuthenticationFilter` sets `UsernamePasswordAuthenticationToken`. License enforcement is silently bypassed on authenticated requests. |
| 2 | `gateway` — Routing | `PublicRouteMatcher` includes `/api/modules`, which is missing from `gateway/SecurityConfig.java`'s `permitAll()`. Also `/internal/**` is permitted in gateway even though it shouldn't be exposed externally. |
| 3 | `backend` — Dependencies | `backend/pom.xml` uses Spring Boot `4.0.6` (vs `4.2.0` elsewhere), declares `jjwt 0.13.0` (vs `0.12.6` in `common`), and explicitly pulls `spring-aop:5.3.39` (Spring 5.x mismatch). |
| 4 | `common` / Services | `ApiResponse` and exception classes are duplicated across `common`, `gateway`, `backend`, and `acquisition`. |
| 5 | `logging` | All Java services hardcode `C:/ProgramData/Supertech/SuperBatch/logs/*.log`. |
| 6 | `docs` | `README.md` still states **SQL Server** instead of **PostgreSQL** and omits `gateway`, `common`, `acquisition`, `ai`, and `installer`. `docs/` is empty. |
| 7 | `ai` | Standalone FastAPI service is not integrated into `gateway` or `apps/package.json`. |
