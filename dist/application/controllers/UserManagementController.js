import { validateBody, validateQuery } from "../../infrastructure/validation/validateRequest.js";
import { createCrewBodySchema, crewListQuerySchema, } from "../../infrastructure/validation/schemas/userSchemas.js";
export class UserManagementController {
    useCase;
    constructor(useCase) {
        this.useCase = useCase;
    }
    me = async (req, res, next) => {
        try {
            const payload = await this.useCase.getMe(req.user.id);
            res.json(payload);
        }
        catch (e) {
            next(e);
        }
    };
    listCrew = async (req, res, next) => {
        try {
            const q = await validateQuery(crewListQuerySchema, req.query);
            const result = await this.useCase.listCrew(q);
            if (result.mode === "paginated") {
                res.json({
                    crew: result.crew,
                    total: result.total,
                    page: result.page,
                    pageSize: result.pageSize,
                    summary: result.summary,
                });
                return;
            }
            res.json({ crew: result.crew });
        }
        catch (e) {
            next(e);
        }
    };
    createCrew = async (req, res, next) => {
        try {
            const body = await validateBody(createCrewBodySchema, req.body);
            const out = await this.useCase.createCrew(req.user, body);
            res.status(201).json(out);
        }
        catch (e) {
            next(e);
        }
    };
    deactivateCrew = async (req, res, next) => {
        try {
            await this.useCase.deactivateCrew(req.user, req.params.id);
            res.json({ ok: true });
        }
        catch (e) {
            next(e);
        }
    };
}
