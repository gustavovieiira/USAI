import { getPublicCondominiums } from "../services/authService.js";

export async function listAllCondominiums(_request, response, next) {
  try {
    const condominiums = await getPublicCondominiums();
    response.json(condominiums);
  } catch (error) {
    next(error);
  }
}
