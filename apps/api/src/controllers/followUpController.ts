import type { Request, Response } from "express";
import { followUpService } from "../services/followUpService";
import { created, ok } from "../lib/http";
import { followUpCreateSchema, followUpQuerySchema, followUpUpdateSchema } from "../validators/schemas";

export const followUpController = {
  async list(req: Request, res: Response) {
    const query = followUpQuerySchema.parse(req.query);
    ok(res, await followUpService.list(query));
  },

  async create(req: Request, res: Response) {
    const input = followUpCreateSchema.parse(req.body);
    created(res, await followUpService.create(input));
  },

  async update(req: Request, res: Response) {
    const input = followUpUpdateSchema.parse(req.body);
    ok(res, await followUpService.update(req.params.id, input));
  },

  async complete(req: Request, res: Response) {
    const completed = req.body?.completed !== false;
    const notes = typeof req.body?.notes === "string" ? req.body.notes : undefined;
    ok(res, await followUpService.setCompleted(req.params.id, completed, notes ?? null));
  },

  async remove(req: Request, res: Response) {
    await followUpService.remove(req.params.id);
    ok(res, { id: req.params.id, deleted: true });
  },
};
