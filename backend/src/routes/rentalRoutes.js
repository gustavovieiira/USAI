import { Router } from "express";
import {
  createRental,
  listRentals,
  updateRentalStatusById
} from "../controllers/rentalController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";

const rentalRoutes = Router();

rentalRoutes.use(ensureAuthenticated);
rentalRoutes.get("/", listRentals);
rentalRoutes.post("/", createRental);
rentalRoutes.patch("/:id/status", updateRentalStatusById);

export { rentalRoutes };
