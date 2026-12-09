import { Router } from "express";
import { interviewController } from "../controllers/interviewController";
import { asyncHandler } from "../lib/http";

const router = Router();

router.get("/", asyncHandler(interviewController.list));
router.post("/", asyncHandler(interviewController.create));
router.put("/:id", asyncHandler(interviewController.update));
router.delete("/:id", asyncHandler(interviewController.remove));

export default router;
