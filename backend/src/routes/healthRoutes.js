import { Router } from "express";
import { getHealth } from "../controllers/healthController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";

const healthRoutes = Router();

healthRoutes.use(ensureAuthenticated);
healthRoutes.get("/", getHealth);

export { healthRoutes };
