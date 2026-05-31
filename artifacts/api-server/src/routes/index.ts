import { Router, type IRouter } from "express";
import healthRouter from "./health";
import patientsRouter from "./patients";
import doctorsRouter from "./doctors";
import appointmentsRouter from "./appointments";
import vitalsRouter from "./vitals";
import prescriptionsRouter from "./prescriptions";
import dashboardRouter from "./dashboard";
import notificationsRouter from "./notifications";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(patientsRouter);
router.use(doctorsRouter);
router.use(appointmentsRouter);
router.use(vitalsRouter);
router.use(prescriptionsRouter);
router.use(dashboardRouter);
router.use(notificationsRouter);
router.use(settingsRouter);

export default router;
