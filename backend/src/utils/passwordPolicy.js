import { AppError } from "./appError.js";

export function validateStrongPassword(password, messagePrefix = "A senha") {
  const value = password?.trim() || "";

  if (value.length < 6) {
    throw new AppError(`${messagePrefix} deve ter pelo menos 6 caracteres.`, 400);
  }
}
