import { findItemById } from "../repositories/itemRepository.js";
import {
  createRental,
  findRentalById,
  hasRentalConflict,
  listRentalsForUser,
  updateRentalStatus
} from "../repositories/rentalRepository.js";
import { AppError } from "../utils/appError.js";

function normalizeDate(dateValue) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return dateValue;
}

export async function createRentalRequest(user, payload) {
  const itemId = Number(payload.itemId);
  const startDate = normalizeDate(payload.startDate);
  const endDate = normalizeDate(payload.endDate);

  if (!Number.isInteger(itemId)) {
    throw new AppError("Item invalido para locacao.", 400);
  }

  if (!startDate || !endDate) {
    throw new AppError("Periodo da locacao invalido.", 400);
  }

  if (startDate > endDate) {
    throw new AppError("A data inicial nao pode ser maior que a final.", 400);
  }

  const item = await findItemById(itemId);

  if (!item) {
    throw new AppError("Item nao encontrado.", 404);
  }

  if (item.condominiumId !== Number(user.condominiumId)) {
    throw new AppError("O item nao pertence ao seu condominio.", 403);
  }

  if (item.ownerId === Number(user.id)) {
    throw new AppError("Voce nao pode alugar o proprio item.", 400);
  }

  if (item.status !== "available") {
    throw new AppError("Item indisponivel para locacao.", 400);
  }

  const conflict = await hasRentalConflict(itemId, startDate, endDate);

  if (conflict) {
    throw new AppError("Ja existe uma locacao conflitante para este periodo.", 409);
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = end.getTime() - start.getTime();
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  const totalAmount = Number(item.dailyPrice) * days;
  const platformFee = Number((totalAmount * 0.1).toFixed(2));

  const rentalId = await createRental({
    condominiumId: user.condominiumId,
    itemId,
    ownerId: item.ownerId,
    renterId: user.id,
    startDate,
    endDate,
    totalAmount,
    platformFee,
    status: "requested",
    pickupNotes: payload.pickupNotes?.trim() || null,
    returnNotes: null
  });

  return findRentalById(rentalId);
}

export async function getUserRentals(user) {
  return listRentalsForUser(user.id, user.condominiumId);
}

export async function changeRentalStatus(user, rentalId, status) {
  const allowedStatuses = ["approved", "paid", "pickup_pending", "rejected", "cancelled", "completed", "active"];

  if (!allowedStatuses.includes(status)) {
    throw new AppError("Status de locacao invalido.", 400);
  }

  const rental = await findRentalById(rentalId);

  if (!rental) {
    throw new AppError("Locacao nao encontrada.", 404);
  }

  if (rental.condominiumId !== Number(user.condominiumId)) {
    throw new AppError("Locacao fora do seu condominio.", 403);
  }

  const isOwner = rental.ownerId === Number(user.id);
  const isRenter = rental.renterId === Number(user.id);

  if (status === "approved") {
    if (!isOwner) throw new AppError("Somente o dono do item pode aprovar a locacao.", 403);
    if (rental.status !== "requested") throw new AppError("A locacao precisa estar como solicitada.", 400);
  }

  if (status === "rejected") {
    if (!isOwner) throw new AppError("Somente o dono do item pode recusar a locacao.", 403);
    if (rental.status !== "requested") throw new AppError("A locacao precisa estar como solicitada.", 400);
  }

  if (status === "paid") {
    if (!isRenter) throw new AppError("Somente o locatario pode confirmar o pagamento.", 403);
    if (rental.status !== "approved") throw new AppError("A locacao precisa estar aprovada para pagamento.", 400);
  }

  if (status === "pickup_pending") {
    if (!isOwner) throw new AppError("Somente o dono do item pode liberar a retirada.", 403);
    if (rental.status !== "paid") throw new AppError("O pagamento precisa ser confirmado antes da retirada.", 400);
  }

  if (status === "active") {
    if (!isOwner) throw new AppError("Somente o dono do item pode marcar a locacao em uso.", 403);
    if (rental.status !== "pickup_pending") throw new AppError("A locacao precisa estar aguardando retirada.", 400);
  }

  if (status === "completed") {
    if (!isOwner) throw new AppError("Somente o dono do item pode concluir a locacao.", 403);
    if (rental.status !== "active") throw new AppError("A locacao precisa estar em uso para ser concluida.", 400);
  }

  if (status === "cancelled") {
    if (!isOwner && !isRenter) throw new AppError("Voce nao pode cancelar esta locacao.", 403);
    if (!["requested", "approved"].includes(rental.status)) {
      throw new AppError("So e possivel cancelar antes do pagamento.", 400);
    }
  }

  await updateRentalStatus(rentalId, status);

  return findRentalById(rentalId);
}
