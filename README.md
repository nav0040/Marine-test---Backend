# Marine Ops — Backend API

Node.js **Express** service providing REST APIs, JWT authentication, rate limiting, audit-friendly mutations, and **Socket.IO** realtime notifications. Persistence uses **MongoDB** via **Mongoose**. Business logic is organized in **use cases** and **controllers**, wired through a lightweight **composition root** (manual DI).

## Architecture

```
src/
  application/           # Use cases, controllers, repository interfaces
  domain/                # Roles, ship access rules, shared domain types
  infrastructure/        # HTTP app, routes, Mongoose models, JWT, Socket.IO, OpenAPI
  config/                # env loading & production security assertions
```

**Request path:** `createApp.ts` → route modules → `asyncHandler` → controller → use case → repository (Mongoose) → domain checks where applicable.

**Separation of concerns**

- **Controllers** parse/validate HTTP input, map errors to status codes.
- **Use cases** implement orchestration and rules (e.g. admin-only mutations, ship scope).
- **Repositories** isolate persistence; domain helpers (e.g. `shipAccess`) enforce **which ships** a principal may see or modify.

**Composition:** `infrastructure/compositionRoot.ts` instantiates use cases and controllers once at module load (predictable for a single-process API).

## HTTP surface

Mounted routes (see `createApp.ts`):

| Prefix | Area |
|--------|------|
| `/api/auth` | Login, logout, bootstrap (issue/refresh access token contract). |
| `/api/ships` | Vessel registry (role-gated). |
| `/api/maintenance` | Maintenance items and workflows. |
| `/api/drills` | Drill scheduling and participation. |
| `/api/dashboard` | Aggregated fleet / compliance dashboard metrics. |
| `/api/notifications` | User notifications (+ realtime push via Socket.IO). |
| `/api/users` | Profile (`/me`), crew directory and admin provisioning (`/crew`). |
| `/api/audit` | Audit log reads for authorized roles. |

**Documentation:** OpenAPI document served at `/api/docs` when enabled (see environment). **Disabled in production** unless explicitly turned on.

**Health:** `GET /api/health` → `{ "status": "ok" }` (no auth).

## Security model

### Authentication

- **JWT** access tokens (HS256) signed with `JWT_SECRET`. Payload includes subject (`sub`), `role`, and scoped `shipIds` where applicable.
- **Delivery:** Clients may send `Authorization: Bearer <token>` **or** use an HTTP-only cookie (see auth routes / cookie constants) — `authMiddleware` accepts either.
- **Validation:** On each protected request, middleware verifies the token, then loads the user and rejects **inactive** accounts.

### Authorization

- **`requireRole(...)`** — returns 403 if `req.user.role` is not in the allowed set (e.g. admin-only crew provisioning).
- **`forbidReadOnlyViewer`** — blocks mutating operations for read-only compliance viewers (`COMPLIANCE_VIEWER`).
- **Ship scope:** Domain helpers (`canAccessShip`, fleet principal) constrain data by assigned vessels so crew and scoped admins do not cross tenant boundaries.

### Transport & headers

- **Helmet** for baseline HTTP headers (CSP relaxed only when Swagger UI is enabled).
- **CORS** with configurable origin (`CORS_ORIGIN`) and `credentials: true` for cookie flows.
- **JSON body limit:** 1 MB.
- **Rate limiting:** Global limiter (default 400 requests per minute per key); stricter limiters on sensitive routes (e.g. crew creation).

### Production hardening

- **`assertProductionSecurity()`** refuses to start if `JWT_SECRET` is missing, shorter than 32 characters, or equal to the development placeholder.
- **`TRUST_PROXY=1`** when behind a reverse proxy so rate limiting and IP-derived logic use `X-Forwarded-For` correctly.

### What this API does not replace

- **TLS termination** belongs at the load balancer or ingress.
- **Secrets** belong in env vars / secret managers — never commit `.env`.

## Configuration

Loaded via `dotenv` from `.env` (see `src/config/env.ts`).

| Variable | Description |
|----------|-------------|
| `PORT` | Listen port (default `4000`). |
| `MONGODB_URI` | Mongo connection string. |
| `JWT_SECRET` | HS256 secret (**≥ 32 chars** in production). |
| `JWT_EXPIRES_IN` | Access token lifetime (default `7d`). |
| `CORS_ORIGIN` | Allowed browser origin (default `http://localhost:5173`). |
| `COMPLIANCE_DRILL_WINDOW_HOURS` | Compliance window for drill rules. |
| `TRUST_PROXY` | `1` / `true` when behind a proxy. |
| `ENABLE_API_DOCS` | Set `true` in production only if Swagger UI should be exposed. |
| `NODE_ENV` | `production` triggers stricter checks. |

## Local development

```bash
cd backend
npm install
# Ensure MongoDB is reachable (local or Atlas URI in MONGODB_URI)
npm run dev
```

API defaults to **http://localhost:4000**.

**Build & run (compiled)**

```bash
npm run build
npm start
```

**Tests**

```bash
npm test
```

Uses Jest with `supertest` for HTTP-level tests where present.

## Realtime

Socket.IO attaches to the HTTP server (`socketServer.ts`). Clients authenticate with the same JWT model as REST. Use the frontend’s Socket.IO client configuration (`path: /socket.io/`, credentials) to match.

## Compliance & audit

Mutations that matter for governance (crew provisioning, maintenance/drill changes per product rules) are designed to work with **audit logging** and role separation — see `AuditLogUseCase` and `/api/audit` routes. Exact retention and export policies are deployment concerns.

## Tech stack

Node (ESM), Express 4, Mongoose 8, Socket.IO 4, bcryptjs, jsonwebtoken, cookie-parser, helmet, cors, express-rate-limit, yup (validation), swagger-ui-express, dotenv, TypeScript, Jest, supertest, tsx.

## Related

- **Frontend:** `../frontend/README.md` — Vite proxy, guards, and API usage patterns.
