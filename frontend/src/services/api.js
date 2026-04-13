export const API_URL = import.meta.env.VITE_API_URL || "/api";

export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };

  return fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
    headers
  });
}

export async function readJsonSafe(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch (_error) {
    return null;
  }
}

export function getResponseMessage(response, data, fallbackMessage) {
  if (data && typeof data === "object" && "message" in data && data.message) {
    return data.message;
  }

  if (response.status === 429) {
    return "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.";
  }

  if (response.status >= 500) {
    return "O servidor encontrou um problema. Tente novamente em instantes.";
  }

  return fallbackMessage;
}
