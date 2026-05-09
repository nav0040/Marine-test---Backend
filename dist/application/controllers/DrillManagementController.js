import { replayIfIdempotent, storeIdempotentResult } from "../../infrastructure/http/idempotency.js";
import { validateBody, validateQuery } from "../../infrastructure/validation/validateRequest.js";
import { drillAttendanceBodySchema, drillListQuerySchema, scheduleDrillBodySchema, } from "../../infrastructure/validation/schemas/drillSchemas.js";
export class DrillManagementController {
    useCase;
    constructor(useCase) {
        this.useCase = useCase;
    }
    list = async (req, res, next) => {
        try {
            const q = await validateQuery(drillListQuerySchema, req.query);
            const user = req.user;
            const payload = await this.useCase.listDrills(user, q);
            res.json(payload);
        }
        catch (e) {
            next(e);
        }
    };
    schedule = async (req, res, next) => {
        try {
            const body = await validateBody(scheduleDrillBodySchema, req.body);
            const user = req.user;
            const drill = await this.useCase.scheduleDrill(user, body);
            res.status(201).json(drill);
        }
        catch (e) {
            next(e);
        }
    };
    patchAttendance = async (req, res, next) => {
        try {
            if (await replayIfIdempotent(req, res))
                return;
            const body = await validateBody(drillAttendanceBodySchema, req.body);
            const user = req.user;
            const updated = await this.useCase.patchAttendance(user, req.params.id, body.attendance);
            res.json(updated);
            await storeIdempotentResult(req, res.statusCode, updated);
        }
        catch (e) {
            next(e);
        }
    };
    complete = async (req, res, next) => {
        try {
            if (await replayIfIdempotent(req, res))
                return;
            const user = req.user;
            const updated = await this.useCase.completeDrill(user, req.params.id);
            res.json(updated);
            await storeIdempotentResult(req, res.statusCode, updated);
        }
        catch (e) {
            next(e);
        }
    };
    cancel = async (req, res, next) => {
        try {
            const user = req.user;
            const updated = await this.useCase.cancelDrill(user, req.params.id);
            res.json(updated);
        }
        catch (e) {
            next(e);
        }
    };
}
