import type { Request, Response } from "express";
import { applicationService } from "../services/applicationService";
import { created, ok } from "../lib/http";
import {
  applicationCreateSchema,
  applicationQuerySchema,
  applicationUpdateSchema,
  statusUpdateSchema,
} from "../validators/schemas";

export const applicationController = {
  async list(req: Request, res: Response) {
    const query = applicationQuerySchema.parse(req.query);
    ok(res, await applicationService.list(query));
  },

  async get(req: Request, res: Response) {
    ok(res, await applicationService.getById(req.params.id));
  },

  async create(req: Request, res: Response) {
    const input = applicationCreateSchema.parse(req.body);
    created(res, await applicationService.create(input));
  },

  async update(req: Request, res: Response) {
    const input = applicationUpdateSchema.parse(req.body);
    ok(res, await applicationService.update(req.params.id, input));
  },

  async updateStatus(req: Request, res: Response) {
    const { status } = statusUpdateSchema.parse(req.body);
    ok(res, await applicationService.updateStatus(req.params.id, status));
  },

  async remove(req: Request, res: Response) {
    await applicationService.remove(req.params.id);
    ok(res, { id: req.params.id, deleted: true });
  },
};
