/** Domain / HTTP-safe errors mapped by global error middleware. */
export class AppError extends Error {
    statusCode;
    body;
    constructor(statusCode, message, body) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.body = body ?? { error: message };
    }
}
