/** Minimal OpenAPI 3.1 document for `/api/docs`. */
export declare const openApiDocument: {
    readonly openapi: "3.1.0";
    readonly info: {
        readonly title: "Marine Operations & Compliance API";
        readonly version: "1.0.0";
        readonly description: "REST API for maintenance, drills, compliance, idempotent writes, and audit trail.";
    };
    readonly servers: readonly [{
        readonly url: "/api";
    }];
    readonly components: {
        readonly securitySchemes: {
            readonly bearerAuth: {
                readonly type: "http";
                readonly scheme: "bearer";
                readonly bearerFormat: "JWT";
            };
        };
    };
    readonly security: readonly [{
        readonly bearerAuth: readonly [];
    }];
    readonly paths: {
        readonly "/health": {
            readonly get: {
                readonly summary: "Health";
                readonly security: readonly [];
                readonly responses: {
                    readonly "200": {
                        readonly description: "OK";
                    };
                };
            };
        };
        readonly "/auth/login": {
            readonly post: {
                readonly summary: "JWT login";
                readonly security: readonly [];
                readonly responses: {
                    readonly "200": {
                        readonly description: "token + user";
                    };
                    readonly "401": {
                        readonly description: "Invalid";
                    };
                };
            };
        };
        readonly "/maintenance": {
            readonly get: {
                readonly summary: "List tasks (page/limit optional)";
                readonly responses: {
                    readonly "200": {
                        readonly description: "tasks";
                    };
                };
            };
            readonly post: {
                readonly summary: "Create (admin)";
                readonly responses: {
                    readonly "201": {
                        readonly description: "created";
                    };
                };
            };
        };
        readonly "/drills": {
            readonly get: {
                readonly summary: "List drills";
                readonly responses: {
                    readonly "200": {
                        readonly description: "drills";
                    };
                };
            };
            readonly post: {
                readonly summary: "Schedule (admin)";
                readonly responses: {
                    readonly "201": {
                        readonly description: "created";
                    };
                };
            };
        };
        readonly "/dashboard": {
            readonly get: {
                readonly summary: "Dashboard KPIs";
                readonly responses: {
                    readonly "200": {
                        readonly description: "dashboard";
                    };
                };
            };
        };
        readonly "/dashboard/crew-summary": {
            readonly get: {
                readonly summary: "Crew roster & onboarding counts for the reporting window";
                readonly responses: {
                    readonly "200": {
                        readonly description: "counts";
                    };
                };
            };
        };
        readonly "/users/crew": {
            readonly post: {
                readonly summary: "Create crew account (admin only, rate-limited)";
                readonly responses: {
                    readonly "201": {
                        readonly description: "created";
                    };
                    readonly "409": {
                        readonly description: "email exists";
                    };
                };
            };
        };
        readonly "/audit": {
            readonly get: {
                readonly summary: "Audit log (admin)";
                readonly responses: {
                    readonly "200": {
                        readonly description: "entries";
                    };
                };
            };
        };
    };
};
