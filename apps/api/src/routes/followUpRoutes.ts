import { Router } from "express";
import { followUpController } from "../controllers/followUpController";
import { asyncHandler } from "../lib/http";

const router = Router();

router.get("/", asyncHandler(followUpController.list));
router.post("/", asyncHandler(followUpController.create));
router.put("/:id", asyncHandler(followUpController.update));
router.patch("/:id/complete", asyncHandler(followUpController.complete));
router.delete("/:id", asyncHandler(followUpController.remove));

export default router;
