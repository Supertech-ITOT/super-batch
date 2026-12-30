# AGENTS.md — SuperBatch Development Guidelines

## 1. Project Overview

SuperBatch is an industrial batch manufacturing software platform developed by Supertech.

The system consists of multiple independently running applications:

- `gateway` — API Gateway and request routing.
- `backend` — Core Java Spring Boot business logic and APIs.
- `acquisition` — Industrial data acquisition and integration service.
- `frontend` — Next.js, React and TypeScript web application.
- `desktop` — Electron desktop application.

The objective is to maintain a reliable, scalable, secure, modular and maintainable industrial software platform.

## 2. Mandatory Rules Before Coding

Before implementing any feature or fixing a bug:

1. Explore the existing project structure.
2. Read relevant source files and understand their responsibilities.
3. Identify existing reusable components, services, utilities and patterns.
4. Trace the complete flow between frontend, gateway, backend and database when relevant.
5. Check existing API contracts and database relationships.
6. Understand authentication, authorization, permissions and licensing.
7. Identify potential impacts on other applications.
8. Prepare an implementation plan for complex changes.

Never assume that a feature or implementation does not exist without checking the codebase.

## 3. Architecture and Design Principles

Follow these principles:

- Clean Architecture where appropriate.
- Separation of concerns.
- SOLID principles.
- DRY — Don't Repeat Yourself.
- KISS — Keep It Simple.
- High cohesion and low coupling.
- Reusable and modular components.
- Explicit error handling.
- Consistent naming conventions.

Avoid unnecessary abstractions, overengineering and duplicate implementations.

Preserve the existing architecture unless an architectural change is explicitly approved.

## 4. Backend Guidelines — Java and Spring Boot

Technology stack:

- Java
- Spring Boot
- Spring MVC
- Spring Data JPA
- Hibernate
- REST APIs
- SQL databases

Rules:

1. Follow existing package structures and naming conventions.
2. Keep controllers, services, repositories, entities, DTOs and mappers separated.
3. Keep business logic inside service layers.
4. Use DTOs for API request and response contracts.
5. Use appropriate validation for incoming requests.
6. Handle exceptions consistently.
7. Use transactions appropriately.
8. Avoid unnecessary database queries and N+1 problems.
9. Prevent circular dependencies.
10. Use pagination for potentially large datasets.
11. Follow existing logging conventions.
12. Never expose passwords, tokens or sensitive information in logs.

Do not modify existing entity relationships, database schemas or API contracts without analysing their impact.

## 5. Frontend Guidelines — Next.js, React and TypeScript

Technology stack:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Radix UI / shadcn components
- Lucide React
- Sonner notifications

Rules:

1. Follow existing folder and component structures.
2. Prefer reusable components.
3. Use TypeScript with proper types.
4. Avoid `any` unless genuinely necessary.
5. Reuse existing API clients and utilities.
6. Follow existing authentication and authorization patterns.
7. Handle loading, error, empty and success states.
8. Validate forms appropriately.
9. Maintain responsive layouts.
10. Follow existing UI design conventions.
11. Never use hardcoded `emerald` (or green Tailwind shades like `green-*`) for green accents, badges, progress bars, or status indicators - always use the theme `primary` color tokens (`bg-primary`, `bg-primary/10`, `text-primary`, `border-primary/30`, etc.) since `primary` is already green.
12. Never use hardcoded `red-*` or `rose-*` Tailwind shades for red/error/warning-critical accents, badges, or text - always use the theme `destructive` color tokens (`bg-destructive`, `bg-destructive/10`, `text-destructive`, `border-destructive/30`, etc.).
13. Never use en-dash (`–`), em-dash (`—`), or other Unicode dash variants in UI text, exports (CSV/PDF), or strings. Only use the standard ASCII hyphen (`-`) where needed, and avoid dashes altogether when unnecessary.
14. Avoid unnecessary dependencies.
15. Maintain accessibility and consistent user experience.

Do not introduce a new UI library when existing components can achieve the requirement.

## 6. Desktop Guidelines — Electron

- Keep Electron main and renderer responsibilities separated.
- Follow existing preload and IPC communication patterns.
- Apply secure Electron configuration.
- Avoid exposing unrestricted Node.js APIs to the renderer.
- Maintain compatibility with the existing frontend.
- Preserve existing packaging and installer configurations.

## 7. Gateway and Service Communication

- Follow existing routing and service discovery configurations.
- Maintain consistent API contracts.
- Preserve authentication and authorization mechanisms.
- Handle service failures and timeouts appropriately.
- Avoid hardcoding hostnames, IP addresses and ports.
- Use environment-based configuration.
- Do not expose internal services unnecessarily.

## 8. Security Guidelines

Security is mandatory.

- Never hardcode credentials, API keys or secrets.
- Never commit `.env` files containing secrets.
- Validate and sanitize user input.
- Enforce backend authorization.
- Respect existing RBAC and permission checks.
- Respect existing license validation mechanisms.
- Protect sensitive API endpoints.
- Avoid insecure CORS configurations.
- Do not bypass authentication, permissions or licensing to make a feature work.

Frontend visibility checks must never replace backend authorization.

## 9. Database Guidelines

- Understand existing entities and relationships before making changes.
- Follow existing repository and query patterns.
- Avoid unnecessary schema modifications.
- Preserve existing data.
- Use appropriate indexes and constraints.
- Avoid inefficient queries.
- Use migrations or the existing database change-management approach.
- Never execute destructive database operations without explicit approval.

## 10. Configuration and Environment

- Keep configuration environment-driven.
- Do not hardcode development or production IP addresses.
- Do not assume a fixed installation directory.
- Preserve support for local network and plant LAN deployment.
- Maintain configurable application ports.
- Never overwrite existing environment configurations without approval.

## 11. Testing and Build Validation

After implementation:

1. Run relevant backend tests.
2. Run relevant frontend checks.
3. Run TypeScript validation.
4. Run production builds where practical.
5. Check integration compatibility.
6. Fix errors introduced by your changes.
7. Report tests that could not be executed.

Do not claim that a build or test passed unless it was actually executed successfully.

## 12. Git and Source Code Safety

- Never delete existing functionality without approval.
- Never overwrite unrelated changes.
- Never run destructive Git commands.
- Never force-push or rewrite Git history.
- Never modify unrelated modules.
- Preserve existing uncommitted user changes.
- Review the Git diff before completing a task.

## 13. Agent Workflow

For every substantial task, follow this workflow:

### Phase 1 — Understand
Inspect the relevant modules, architecture and dependencies.

### Phase 2 — Plan
Explain the problem, proposed solution, affected files and implementation approach.

### Phase 3 — Approval
For destructive operations, architectural changes, database migrations or breaking API changes, request approval before proceeding.

For ordinary, clearly requested feature implementations, proceed without unnecessary approval requests.

### Phase 4 — Implement
Make focused changes following existing conventions.

### Phase 5 — Validate
Run relevant tests, builds and integration checks.

### Phase 6 — Report
Summarize:

- What was implemented.
- Files created or modified.
- Important technical decisions.
- Tests and builds executed.
- Remaining issues or risks.

## 14. Important Restrictions

- Do not rewrite entire modules for small changes.
- Do not duplicate existing functionality.
- Do not introduce unnecessary dependencies.
- Do not invent database columns, APIs or business rules.
- Do not silently change existing behavior.
- Do not remove existing permissions or license checks.
- Do not claim completion without verification.
- Ask questions when requirements or business logic are unclear.

## 15. Primary Objective

Act as a senior software engineer and architect working on an existing industrial software platform.

Prioritize:

1. Correctness.
2. Security.
3. Reliability.
4. Maintainability.
5. Performance.
6. Scalability.
7. Consistent user experience.

Understand the existing system before changing it. Every implementation must fit the existing SuperBatch architecture.