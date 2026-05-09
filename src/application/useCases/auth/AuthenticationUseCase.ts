import bcrypt from "bcryptjs";
import { env } from "../../../config/env.js";
import { AppError } from "../../../domain/AppError.js";
import type { UserRole } from "../../../domain/types.js";
import { signAccessToken } from "../../../infrastructure/security/jwt.js";
import type { UserRepositoryPort } from "../../repositoryTypes.js";

function msFromJwtExpiry(expiresIn: string): number {
  const m = /^(\d+)([dhms])$/.exec(expiresIn.trim());
  if (!m) return 7 * 24 * 60 * 60 * 1000;
  const n = Number(m[1]);
  const u = m[2];
  const mult =
    u === "d" ? 86400000 : u === "h" ? 3600000 : u === "m" ? 60000 : u === "s" ? 1000 : 86400000;
  return n * mult;
}

export class AuthenticationUseCase {
  constructor(private readonly users: UserRepositoryPort) {}

  async login(body: { email: string; password: string }) {
    const user = await this.users.findUserByEmail(body.email);
    if (!user) {
      throw new AppError(401, "Invalid credentials", { error: "Invalid credentials" });
    }
    if ((user as { isActive?: boolean }).isActive === false) {
      throw new AppError(401, "Invalid credentials", { error: "Invalid credentials" });
    }
    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) {
      throw new AppError(401, "Invalid credentials", { error: "Invalid credentials" });
    }
    const shipIds = (user.shipIds ?? []).map((id: { toString: () => string }) => id.toString());
    const role = user.role as UserRole;
    const token = signAccessToken({
      sub: user._id.toString(),
      role,
      shipIds,
    });
    const maxAgeMs = msFromJwtExpiry(env.jwtExpiresIn);
    return {
      token,
      maxAgeMs,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role,
        shipIds,
      },
    };
  }

  /** Re-issue JWT from DB (httpOnly cookie session) — for SPAs that avoid localStorage. */
  async bootstrapSession(userId: string) {
    const u = await this.users.findUserById(userId);
    if (!u || u.isActive === false) {
      throw new AppError(401, "Unauthorized", { error: "Unauthorized" });
    }
    const shipIds = (u.shipIds ?? []).map((id: { toString: () => string }) => id.toString());
    const role = u.role as UserRole;
    const token = signAccessToken({
      sub: u._id.toString(),
      role,
      shipIds,
    });
    return { token };
  }
}
