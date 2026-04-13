import { Router } from "express";
import { login, logout, me, setupAdmin } from "../controllers/authController.js";
import { env } from "../config/env.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.js";

const authRoutes = Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  message: "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente."
});

if (env.allowSetupAdminRoute) {
  authRoutes.post("/setup-admin", authLimiter, setupAdmin);
}

authRoutes.post("/login", authLimiter, login);
authRoutes.post("/logout", ensureAuthenticated, logout);
authRoutes.get("/me", ensureAuthenticated, me);

export { authRoutes };
