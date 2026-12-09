import type { Request, Response } from "express";
import { interviewService } from "../services/interviewService";
import { created, ok } from "../lib/http";
import { interviewCreateSchema, interviewQuerySchema, interviewUpdateSchema } from "../validators/schemas";

export const interviewController = {
  async list(req: Request, res: Response) {
    const { scope } = interviewQuerySchema.parse(req.query);
    ok(res, await interviewService.list(scope));
  },

  async create(req: Request, res: Response) {
    const input = interviewCreateSchema.parse(req.body);
    created(res, await interviewService.create(input));
  },

  async update(req: Request, res: Response) {
    const input = interviewUpdateSchema.parse(req.body);
    ok(res, await interviewService.update(req.params.id, input));
  },

  async remove(req: Request, res: Response) {
    await interviewService.remove(req.params.id);
    ok(res, { id: req.params.id, deleted: true });
  },
};
