import { AppError } from "../utils/appError.js";

function getClientIp(request) {
  return (
    request.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    request.socket.remoteAddress ||
    "unknown"
  );
}

export function createRateLimiter({
  windowMs,
  maxRequests,
  message
}) {
  const hits = new Map();

  return function rateLimit(request, _response, next) {
    const now = Date.now();
    const key = `${getClientIp(request)}:${request.baseUrl || request.path}`;
    const entry = hits.get(key);

    if (!entry || entry.expiresAt <= now) {
      hits.set(key, {
        count: 1,
        expiresAt: now + windowMs
      });
      return next();
    }

    if (entry.count >= maxRequests) {
      return next(new AppError(message, 429));
    }

    entry.count += 1;
    hits.set(key, entry);
    return next();
  };
}
