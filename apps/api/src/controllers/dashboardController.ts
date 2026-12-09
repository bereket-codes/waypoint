import type { Request, Response } from "express";
import { dashboardService } from "../services/dashboardService";
import { ok } from "../lib/http";

export const dashboardController = {
  async stats(_req: Request, res: Response) {
    ok(res, await dashboardService.stats());
  },

  async activity(_req: Request, res: Response) {
    ok(res, await dashboardService.activity());
  },

  async statusBreakdown(_req: Request, res: Response) {
    ok(res, await dashboardService.statusBreakdown());
  },

  async recentApplications(req: Request, res: Response) {
    const limit = Number(req.query.limit ?? 5);
    const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 20) : 5;
    ok(res, await dashboardService.recentApplications(safeLimit));
  },
};
