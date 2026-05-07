import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/authMiddleware.js";
import * as shipRepo from "../../../infrastructure/persistence/repositories/shipRepository.js";
import { requireRole } from "../middleware/authMiddleware.js";
export function shipsRouter() {
    const r = Router();
    r.use(authMiddleware);
    r.get("/", async (_req, res) => {
        const ships = await shipRepo.listShips();
        res.json({ ships });
    });
    r.post("/", requireRole("ADMIN"), async (req, res) => {
        const schema = z.object({
            name: z.string().min(1),
            code: z.string().min(2).max(16),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        try {
            const ship = await shipRepo.createShip(parsed.data.name, parsed.data.code);
            res.status(201).json(ship);
        }
        catch (e) {
            const msg = e instanceof Error ? e.message : "Create failed";
            res.status(409).json({ error: msg });
        }
    });
    return r;
}
