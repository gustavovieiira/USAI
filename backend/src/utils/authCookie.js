import { env } from "../config/env.js";

function buildCookieParts(token, maxAgeMs) {
  const parts = [
    `${env.authCookieName}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`
  ];

  if (env.authCookieSecure) {
    parts.push("Secure");
  }

  return parts;
}

export function setAuthCookie(response, token) {
  const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
  response.setHeader("Set-Cookie", buildCookieParts(token, maxAgeMs).join("; "));
}

export function clearAuthCookie(response) {
  const parts = [
    `${env.authCookieName}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0"
  ];

  if (env.authCookieSecure) {
    parts.push("Secure");
  }

  response.setHeader("Set-Cookie", parts.join("; "));
}

export function getAuthTokenFromCookies(request) {
  const rawCookie = request.headers.cookie;

  if (!rawCookie) {
    return null;
  }

  const cookies = rawCookie.split(";").map((part) => part.trim());

  for (const cookie of cookies) {
    const [name, ...valueParts] = cookie.split("=");

    if (name === env.authCookieName) {
      return decodeURIComponent(valueParts.join("="));
    }
  }

  return null;
}
