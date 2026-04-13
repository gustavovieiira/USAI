import { Router } from "express";
import { getDashboard } from "../controllers/dashboardController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";

const dashboardRoutes = Router();

dashboardRoutes.use(ensureAuthenticated);
dashboardRoutes.get("/", getDashboard);

export { dashboardRoutes };
