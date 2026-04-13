import {
  createOwnedItem,
  getItemsForCondominium,
  removeOwnedItem,
  updateOwnedItem
} from "../services/itemService.js";

export async function listItems(request, response, next) {
  try {
    const items = await getItemsForCondominium(request.user.condominiumId);
    response.json(items);
  } catch (error) {
    next(error);
  }
}

export async function createItem(request, response, next) {
  try {
    const item = await createOwnedItem(request.user, request.body);
    response.status(201).json(item);
  } catch (error) {
    next(error);
  }
}

export async function updateItemById(request, response, next) {
  try {
    const item = await updateOwnedItem(
      request.user,
      Number(request.params.id),
      request.body
    );
    response.json(item);
  } catch (error) {
    next(error);
  }
}

export async function deleteItemById(request, response, next) {
  try {
    await removeOwnedItem(request.user, Number(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
