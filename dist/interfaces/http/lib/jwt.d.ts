import type { UserRole } from "../../../domain/types.js";
export interface AccessTokenPayload {
    sub: string;
    role: UserRole;
    shipIds: string[];
}
export declare function signAccessToken(payload: AccessTokenPayload): string;
export declare function verifyAccessToken(token: string): AccessTokenPayload;
