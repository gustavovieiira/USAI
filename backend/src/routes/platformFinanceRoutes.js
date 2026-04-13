import { Router } from "express";
import {
  getPlatformFinanceDashboard,
  markPlatformPayoutPaid,
  rejectPlatformPayout
} from "../controllers/platformFinanceController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";
import { ensurePlatformAdminRole } from "../middlewares/roleMiddleware.js";

const platformFinanceRoutes = Router();

platformFinanceRoutes.use(ensureAuthenticated, ensurePlatformAdminRole);
platformFinanceRoutes.get("/dashboard", getPlatformFinanceDashboard);
platformFinanceRoutes.patch("/payouts/:id/pay", markPlatformPayoutPaid);
platformFinanceRoutes.patch("/payouts/:id/reject", rejectPlatformPayout);

export { platformFinanceRoutes };
