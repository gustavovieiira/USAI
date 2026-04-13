import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { createRateLimiter } from "./middlewares/rateLimit.js";
import { applySecurityHeaders } from "./middlewares/securityHeaders.js";
import { adminRoutes } from "./routes/adminRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { categoryRoutes } from "./routes/categoryRoutes.js";
import { chatRoutes } from "./routes/chatRoutes.js";
import { condominiumRoutes } from "./routes/condominiumRoutes.js";
import { dashboardRoutes } from "./routes/dashboardRoutes.js";
import { healthRoutes } from "./routes/healthRoutes.js";
import { itemRoutes } from "./routes/itemRoutes.js";
import { platformFinanceRoutes } from "./routes/platformFinanceRoutes.js";
import { rentalRoutes } from "./routes/rentalRoutes.js";

const app = express();
const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 300,
  message: "Limite de requisicoes excedido. Tente novamente em instantes."
});

app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true
  })
);
app.use(applySecurityHeaders);
app.use(apiLimiter);
app.use(express.json({ limit: "8mb" }));

app.get("/", (_request, response) => {
  response.status(404).json({
    message: "Recurso nao encontrado."
  });
});

app.use("/health", healthRoutes);
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/categories", categoryRoutes);
app.use("/chats", chatRoutes);
app.use("/condominiums", condominiumRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/items", itemRoutes);
app.use("/platform-finance", platformFinanceRoutes);
app.use("/rentals", rentalRoutes);
app.use(errorHandler);

export { app };
