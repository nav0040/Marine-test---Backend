import { validateQuery } from "../../infrastructure/validation/validateRequest.js";
import { auditListQuerySchema, } from "../../infrastructure/validation/schemas/auditSchemas.js";
export class AuditLogController {
    useCase;
    constructor(useCase) {
        this.useCase = useCase;
    }
    list = async (req, res, next) => {
        try {
            const q = await validateQuery(auditListQuerySchema, req.query);
            const user = req.user;
            const payload = await this.useCase.list(user, q);
            res.json(payload);
        }
        catch (e) {
            next(e);
        }
    };
}
