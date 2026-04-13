import { Router } from "express";
import {
  createCondominiumUser,
  deleteCondominiumUser,
  listCondominiumUsers,
  updateCondominiumUser,
  updateCondominiumUserStatus
} from "../controllers/adminController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";
import { ensureManagementRole } from "../middlewares/roleMiddleware.js";

const adminRoutes = Router();

adminRoutes.use(ensureAuthenticated, ensureManagementRole);
adminRoutes.get("/users", listCondominiumUsers);
adminRoutes.post("/users", createCondominiumUser);
adminRoutes.put("/users/:id", updateCondominiumUser);
adminRoutes.patch("/users/:id/status", updateCondominiumUserStatus);
adminRoutes.delete("/users/:id", deleteCondominiumUser);

export { adminRoutes };
