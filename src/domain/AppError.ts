/** Domain / HTTP-safe errors mapped by global error middleware. */
export class AppError extends Error {
  readonly statusCode: number;
  readonly body: unknown;

  constructor(statusCode: number, message: string, body?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.body = body ?? { error: message };
  }
}
