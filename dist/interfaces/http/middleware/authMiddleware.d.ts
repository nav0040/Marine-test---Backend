import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../../../domain/types.js";
export interface AuthedUser {
    id: string;
    role: UserRole;
    shipIds: string[];
}
declare global {
    namespace Express {
        interface Request {
            user?: AuthedUser;
        }
    }
}
export declare function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function requireRole(...roles: UserRole[]): (req: Request, res: Response, next: NextFunction) => void;
/** Blocks COMPLIANCE_VIEWER from mutating routes (read-only fleet role). */
export declare function forbidReadOnlyViewer(req: Request, res: Response, next: NextFunction): void;
export declare function canAccessShip(user: AuthedUser, shipId: string): boolean;
