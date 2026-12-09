import { Router } from "express";
import applicationRoutes from "./applicationRoutes";
import dashboardRoutes from "./dashboardRoutes";
import interviewRoutes from "./interviewRoutes";
import followUpRoutes from "./followUpRoutes";
import demoRoutes from "./demoRoutes";

const router = Router();

router.use("/applications", applicationRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/interviews", interviewRoutes);
router.use("/follow-ups", followUpRoutes);
router.use("/demo", demoRoutes);

export default router;
