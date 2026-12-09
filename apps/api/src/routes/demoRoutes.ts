import { Router } from "express";
import { demoController } from "../controllers/demoController";
import { asyncHandler } from "../lib/http";

const router = Router();

router.get("/status", asyncHandler(demoController.status));
router.post("/reset", asyncHandler(demoController.reset));
router.delete("/clear", asyncHandler(demoController.clear));

export default router;
