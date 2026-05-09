/** Minimal OpenAPI 3.1 document for `/api/docs`. */
export const openApiDocument = {
    openapi: "3.1.0",
    info: {
        title: "Marine Operations & Compliance API",
        version: "1.0.0",
        description: "REST API for maintenance, drills, compliance, idempotent writes, and audit trail.",
    },
    servers: [{ url: "/api" }],
    components: {
        securitySchemes: {
            bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        },
    },
    security: [{ bearerAuth: [] }],
    paths: {
        "/health": {
            get: { summary: "Health", security: [], responses: { "200": { description: "OK" } } },
        },
        "/auth/login": {
            post: {
                summary: "JWT login",
                security: [],
                responses: { "200": { description: "token + user" }, "401": { description: "Invalid" } },
            },
        },
        "/maintenance": {
            get: { summary: "List tasks (page/limit optional)", responses: { "200": { description: "tasks" } } },
            post: { summary: "Create (admin)", responses: { "201": { description: "created" } } },
        },
        "/drills": {
            get: { summary: "List drills", responses: { "200": { description: "drills" } } },
            post: { summary: "Schedule (admin)", responses: { "201": { description: "created" } } },
        },
        "/dashboard": {
            get: { summary: "Dashboard KPIs", responses: { "200": { description: "dashboard" } } },
        },
        "/dashboard/crew-summary": {
            get: {
                summary: "Crew roster & onboarding counts for the reporting window",
                responses: { "200": { description: "counts" } },
            },
        },
        "/users/crew": {
            post: { summary: "Create crew account (admin only, rate-limited)", responses: { "201": { description: "created" }, "409": { description: "email exists" } } },
        },
        "/audit": {
            get: { summary: "Audit log (admin)", responses: { "200": { description: "entries" } } },
        },
    },
};
