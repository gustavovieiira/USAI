import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3333),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "troque-esta-chave",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  managementInviteCode:
    process.env.MANAGEMENT_INVITE_CODE || "condorent-gestao",
  allowSetupAdminRoute: process.env.ALLOW_SETUP_ADMIN_ROUTE === "true",
  authCookieName: process.env.AUTH_COOKIE_NAME || "condorent_session",
  authCookieSecure:
    process.env.AUTH_COOKIE_SECURE === "true" ||
    process.env.NODE_ENV === "production",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || "condorent",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || ""
  }
};

if (env.nodeEnv === "production" && env.jwtSecret === "troque-esta-chave") {
  throw new Error("JWT_SECRET inseguro para ambiente de producao.");
}
