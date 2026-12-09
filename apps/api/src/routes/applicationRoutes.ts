import { Router } from "express";
import { applicationController } from "../controllers/applicationController";
import { asyncHandler } from "../lib/http";

const router = Router();

router.get("/", asyncHandler(applicationController.list));
router.get("/:id", asyncHandler(applicationController.get));
router.post("/", asyncHandler(applicationController.create));
router.put("/:id", asyncHandler(applicationController.update));
router.patch("/:id/status", asyncHandler(applicationController.updateStatus));
router.delete("/:id", asyncHandler(applicationController.remove));

export default router;
