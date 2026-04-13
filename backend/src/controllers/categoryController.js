import { getCategories } from "../services/categoryService.js";

export async function listAllCategories(_request, response, next) {
  try {
    const categories = await getCategories();
    response.json(categories);
  } catch (error) {
    next(error);
  }
}
