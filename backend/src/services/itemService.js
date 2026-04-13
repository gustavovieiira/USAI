import { listCategories } from "../repositories/categoryRepository.js";
import {
  createItem,
  deleteItem,
  findItemById,
  listItemsByCondominium,
  updateItem
} from "../repositories/itemRepository.js";
import { AppError } from "../utils/appError.js";

function normalizeItemPayload(payload) {
  return {
    categoryId: payload.categoryId ? Number(payload.categoryId) : null,
    title: payload.title?.trim(),
    description: payload.description?.trim(),
    dailyPrice: Number(payload.dailyPrice),
    depositAmount: Number(payload.depositAmount || 0),
    status: payload.status?.trim() || "available",
    conditionNote: payload.conditionNote?.trim() || null,
    imageUrl: payload.imageUrl?.trim() || null
  };
}

async function ensureCategoryExists(categoryId) {
  if (!categoryId) {
    return;
  }

  const categories = await listCategories();
  const categoryExists = categories.some((category) => category.id === categoryId);

  if (!categoryExists) {
    throw new AppError("Categoria informada nao existe.", 400);
  }
}

function validateItemPayload(item) {
  if (!item.title) {
    throw new AppError("Titulo do item e obrigatorio.", 400);
  }

  if (!item.description) {
    throw new AppError("Descricao do item e obrigatoria.", 400);
  }

  if (!Number.isFinite(item.dailyPrice) || item.dailyPrice <= 0) {
    throw new AppError("Preco diario invalido.", 400);
  }

  if (!Number.isFinite(item.depositAmount) || item.depositAmount < 0) {
    throw new AppError("Caucao invalida.", 400);
  }
}

function canManageForeignItem(user) {
  return ["admin", "manager"].includes(user.role);
}

export async function getItemsForCondominium(condominiumId) {
  return listItemsByCondominium(condominiumId);
}

export async function createOwnedItem(user, payload) {
  const item = normalizeItemPayload(payload);
  validateItemPayload(item);
  await ensureCategoryExists(item.categoryId);

  const itemId = await createItem({
    condominiumId: user.condominiumId,
    ownerId: user.id,
    ...item
  });

  return findItemById(itemId);
}

export async function updateOwnedItem(user, itemId, payload) {
  const existingItem = await findItemById(itemId);

  if (!existingItem) {
    throw new AppError("Item nao encontrado.", 404);
  }

  if (
    existingItem.ownerId !== Number(user.id) &&
    (!canManageForeignItem(user) || existingItem.condominiumId !== Number(user.condominiumId))
  ) {
    throw new AppError("Voce nao pode editar um item de outro morador.", 403);
  }

  const item = normalizeItemPayload(payload);
  validateItemPayload(item);
  await ensureCategoryExists(item.categoryId);

  await updateItem(itemId, item);

  return findItemById(itemId);
}

export async function removeOwnedItem(user, itemId) {
  const existingItem = await findItemById(itemId, { includeDeleted: true });

  if (!existingItem) {
    throw new AppError("Item nao encontrado.", 404);
  }

  if (
    existingItem.ownerId !== Number(user.id) &&
    (!canManageForeignItem(user) || existingItem.condominiumId !== Number(user.condominiumId))
  ) {
    throw new AppError("Voce nao pode remover um item de outro morador.", 403);
  }

  await deleteItem(itemId);
}
