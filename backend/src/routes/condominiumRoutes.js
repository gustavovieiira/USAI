import { Router } from "express";
import { listAllCondominiums } from "../controllers/condominiumController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";

const condominiumRoutes = Router();

condominiumRoutes.use(ensureAuthenticated);
condominiumRoutes.get("/", listAllCondominiums);

export { condominiumRoutes };
