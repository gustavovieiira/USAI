import { listCategories } from "../repositories/categoryRepository.js";

export async function getCategories() {
  return listCategories();
}
