import { AppError } from "../utils/appError.js";

export function ensureManagementRole(request, _response, next) {
  if (!["manager", "admin"].includes(request.user.role)) {
    return next(
      new AppError("Apenas perfis de gestao podem acessar este recurso.", 403)
    );
  }

  return next();
}

export function ensurePlatformAdminRole(request, _response, next) {
  if (request.user.role !== "platform_admin") {
    return next(
      new AppError("Apenas o perfil financeiro da USAI pode acessar este recurso.", 403)
    );
  }

  return next();
}
