import { AppError } from "../utils/appError.js";
import { getAuthTokenFromCookies } from "../utils/authCookie.js";
import { verifyToken } from "../utils/token.js";

export function ensureAuthenticated(request, _response, next) {
  const authHeader = request.headers.authorization;
  const cookieToken = getAuthTokenFromCookies(request);
  let token = cookieToken;

  if (authHeader) {
    const [scheme, headerToken] = authHeader.split(" ");

    if (scheme !== "Bearer" || !headerToken) {
      return next(new AppError("Formato do token invalido.", 401));
    }

    token = headerToken;
  }

  if (!token) {
    return next(new AppError("Token de acesso nao informado.", 401));
  }

  try {
    const payload = verifyToken(token);

    request.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      condominiumId: payload.condominiumId
    };

    return next();
  } catch (_error) {
    return next(new AppError("Token invalido ou expirado.", 401));
  }
}
