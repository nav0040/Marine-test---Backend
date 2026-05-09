function readIdsFromBody(body) {
    if (!body || typeof body !== "object")
        return null;
    const ids = body.ids;
    if (!Array.isArray(ids))
        return null;
    const out = [];
    for (const x of ids) {
        if (typeof x === "string" && x.length > 0)
            out.push(x);
    }
    return out;
}
export class NotificationController {
    useCase;
    constructor(useCase) {
        this.useCase = useCase;
    }
    list = async (req, res, next) => {
        try {
            const payload = await this.useCase.listForUser(req.user);
            res.json(payload);
        }
        catch (e) {
            next(e);
        }
    };
    markRead = async (req, res, next) => {
        try {
            const ids = readIdsFromBody(req.body);
            if (!ids) {
                res.status(400).json({ message: "Expected body: { ids: string[] }" });
                return;
            }
            await this.useCase.markRead(req.user, ids);
            res.status(204).end();
        }
        catch (e) {
            next(e);
        }
    };
    markUnread = async (req, res, next) => {
        try {
            const ids = readIdsFromBody(req.body);
            if (!ids) {
                res.status(400).json({ message: "Expected body: { ids: string[] }" });
                return;
            }
            await this.useCase.markUnread(req.user, ids);
            res.status(204).end();
        }
        catch (e) {
            next(e);
        }
    };
    markAllRead = async (req, res, next) => {
        try {
            await this.useCase.markAllRead(req.user);
            res.status(204).end();
        }
        catch (e) {
            next(e);
        }
    };
}
