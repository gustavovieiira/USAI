import {
  createUser,
  deleteUser,
  findUserById,
  findUserByEmail,
  listUsersByCondominium,
  updateUser,
  updateUserStatus
} from "../repositories/userRepository.js";
import { AppError } from "../utils/appError.js";
import { hashPassword } from "../utils/password.js";
import { validateStrongPassword } from "../utils/passwordPolicy.js";

function validateResidentPayload(payload) {
  const requiredFields = ["fullName", "email", "password", "apartment"];

  for (const field of requiredFields) {
    if (!payload[field]?.trim()) {
      throw new AppError(`Campo obrigatorio ausente: ${field}.`, 400);
    }
  }

  validateStrongPassword(payload.password, "A senha do morador");
}

export async function listManagedUsers(manager) {
  return listUsersByCondominium(manager.condominiumId);
}

export async function createResidentUser(manager, payload) {
  validateResidentPayload(payload);

  const email = payload.email.trim().toLowerCase();
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError("Ja existe um usuario com este e-mail.", 409);
  }

  const role = payload.role === "manager" && manager.role === "admin"
    ? "manager"
    : "resident";

  const userId = await createUser({
    condominiumId: manager.condominiumId,
    fullName: payload.fullName.trim(),
    email,
    passwordHash: hashPassword(payload.password.trim()),
    phone: payload.phone?.trim() || null,
    apartment: payload.apartment.trim(),
    role,
    status: payload.status === "blocked" ? "blocked" : "active"
  });

  return findUserById(userId);
}

export async function changeManagedUserStatus(manager, userId, status) {
  const allowedStatuses = ["active", "blocked", "pending"];

  if (!allowedStatuses.includes(status)) {
    throw new AppError("Status de usuario invalido.", 400);
  }

  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("Usuario nao encontrado.", 404);
  }

  if (user.condominiumId !== Number(manager.condominiumId)) {
    throw new AppError("Usuario fora do seu condominio.", 403);
  }

  if (user.id === Number(manager.id) && status !== "active") {
    throw new AppError("Voce nao pode bloquear seu proprio acesso.", 400);
  }

  await updateUserStatus(userId, status);

  return findUserById(userId);
}

export async function updateManagedUser(manager, userId, payload) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("Usuario nao encontrado.", 404);
  }

  if (user.condominiumId !== Number(manager.condominiumId)) {
    throw new AppError("Usuario fora do seu condominio.", 403);
  }

  const fullName = payload.fullName?.trim();
  const email = payload.email?.trim().toLowerCase();
  const apartment = payload.apartment?.trim();

  if (!fullName || !email || !apartment) {
    throw new AppError("Nome, e-mail e apartamento sao obrigatorios.", 400);
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser && Number(existingUser.id) !== Number(userId)) {
    throw new AppError("Ja existe um usuario com este e-mail.", 409);
  }

  const role = payload.role === "manager" && manager.role === "admin"
    ? "manager"
    : payload.role === "admin"
      ? user.role
      : "resident";
  const status = payload.status === "blocked"
    ? "blocked"
    : payload.status === "pending"
      ? "pending"
      : "active";

  if (Number(user.id) === Number(manager.id) && role !== user.role) {
    throw new AppError("Voce nao pode alterar o proprio perfil administrativo.", 400);
  }

  if (Number(user.id) === Number(manager.id) && status !== "active") {
    throw new AppError("Voce nao pode bloquear seu proprio acesso.", 400);
  }

  let passwordHash;

  if (payload.password?.trim()) {
    validateStrongPassword(payload.password, "A senha do morador");
    passwordHash = hashPassword(payload.password.trim());
  }

  await updateUser(userId, {
    fullName,
    email,
    phone: payload.phone?.trim() || null,
    apartment,
    role,
    status,
    passwordHash
  });

  return findUserById(userId);
}

export async function removeManagedUser(manager, userId) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("Usuario nao encontrado.", 404);
  }

  if (user.condominiumId !== Number(manager.condominiumId)) {
    throw new AppError("Usuario fora do seu condominio.", 403);
  }

  if (Number(user.id) === Number(manager.id)) {
    throw new AppError("Voce nao pode excluir seu proprio acesso.", 400);
  }

  await deleteUser(userId);
}
