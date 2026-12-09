import { Router } from "express";
import { dashboardController } from "../controllers/dashboardController";
import { asyncHandler } from "../lib/http";

const router = Router();

router.get("/stats", asyncHandler(dashboardController.stats));
router.get("/activity", asyncHandler(dashboardController.activity));
router.get("/status-breakdown", asyncHandler(dashboardController.statusBreakdown));
router.get("/recent-applications", asyncHandler(dashboardController.recentApplications));

export default router;
