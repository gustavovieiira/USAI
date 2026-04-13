import {
  getAuthenticatedUser,
  loginUser,
  setupAdminUser
} from "../services/authService.js";
import { clearAuthCookie, setAuthCookie } from "../utils/authCookie.js";

export async function setupAdmin(request, response, next) {
  try {
    const result = await setupAdminUser(request.body);
    setAuthCookie(response, result.token);
    response.status(201).json({ user: result.user });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const result = await loginUser(request.body);
    setAuthCookie(response, result.token);
    response.json({ user: result.user });
  } catch (error) {
    next(error);
  }
}

export function logout(_request, response) {
  clearAuthCookie(response);
  response.status(204).send();
}

export async function me(request, response, next) {
  try {
    const result = await getAuthenticatedUser(request.user.id);
    response.json(result);
  } catch (error) {
    next(error);
  }
}
