import { Router } from "express";
import { listAllCategories } from "../controllers/categoryController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";

const categoryRoutes = Router();

categoryRoutes.use(ensureAuthenticated);
categoryRoutes.get("/", listAllCategories);

export { categoryRoutes };
