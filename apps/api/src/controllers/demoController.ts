import type { Request, Response } from "express";
import { demoService } from "../services/demoService";
import { ok } from "../lib/http";

export const demoController = {
  async status(_req: Request, res: Response) {
    ok(res, await demoService.status());
  },

  async reset(_req: Request, res: Response) {
    ok(res, await demoService.reset());
  },

  async clear(_req: Request, res: Response) {
    ok(res, await demoService.clear());
  },
};
