import { env } from "../config/env.js";
import {
  findCondominiumBySlug,
  listCondominiums
} from "../repositories/condominiumRepository.js";
import {
  countManagementUsersByCondominium,
  createUser,
  findUserByEmail,
  findUserByEmailOrUsername,
  findUserById
} from "../repositories/userRepository.js";
import { AppError } from "../utils/appError.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { validateStrongPassword } from "../utils/passwordPolicy.js";
import { slugify } from "../utils/slug.js";
import { generateToken } from "../utils/token.js";

function buildAuthResponse(user) {
  const token = generateToken({
    sub: String(user.id),
    email: user.email,
    role: user.role,
    condominiumId: user.condominiumId
  });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      apartment: user.apartment,
      role: user.role,
      status: user.status,
      rating: user.rating,
      condominiumId: user.condominiumId,
      condominiumName: user.condominiumName,
      condominiumSlug: user.condominiumSlug
    }
  };
}

function validateRegistrationInput(data) {
  const requiredFields = [
    "fullName",
    "email",
    "password",
    "apartment",
    "condominiumSlug"
  ];

  for (const field of requiredFields) {
    if (!data[field]?.trim()) {
      throw new AppError(`Campo obrigatorio ausente: ${field}.`, 400);
    }
  }

  validateStrongPassword(data.password, "A senha");
}

export async function setupAdminUser(payload) {
  validateRegistrationInput(payload);

  const email = payload.email.trim().toLowerCase();
  const condominiumSlug = slugify(payload.condominiumSlug);

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError("Ja existe um usuario com este e-mail.", 409);
  }

  const condominium = await findCondominiumBySlug(condominiumSlug);

  if (!condominium) {
    throw new AppError("Condominio nao encontrado para o slug informado.", 404);
  }

  if (payload.inviteCode !== env.managementInviteCode) {
    throw new AppError(
      "Codigo de convite invalido para cadastro inicial do sindico.",
      403
    );
  }

  const managementUsers = await countManagementUsersByCondominium(condominium.id);

  if (managementUsers > 0) {
    throw new AppError(
      "Este condominio ja possui acesso administrativo configurado.",
      409
    );
  }

  const userId = await createUser({
    condominiumId: condominium.id,
    fullName: payload.fullName.trim(),
    email,
    passwordHash: hashPassword(payload.password.trim()),
    phone: payload.phone?.trim() || null,
    apartment: payload.apartment.trim(),
    role: "admin",
    status: "active"
  });

  const user = await findUserById(userId);

  return buildAuthResponse(user);
}

export async function loginUser(payload) {
  const identifier = payload.email?.trim().toLowerCase();
  const password = payload.password?.trim();

  if (!identifier || !password) {
    throw new AppError("Login e senha sao obrigatorios.", 400);
  }

  const user = await findUserByEmailOrUsername(identifier);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError("Credenciais invalidas.", 401);
  }

  if (user.status !== "active") {
    throw new AppError("Usuario sem acesso liberado.", 403);
  }

  const hydratedUser = await findUserById(user.id);

  return buildAuthResponse(hydratedUser);
}

export async function getAuthenticatedUser(userId) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("Usuario autenticado nao encontrado.", 404);
  }

  return {
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      apartment: user.apartment,
      role: user.role,
      status: user.status,
      rating: user.rating,
      condominiumId: user.condominiumId,
      condominiumName: user.condominiumName,
      condominiumSlug: user.condominiumSlug
    }
  };
}

export async function getPublicCondominiums() {
  return listCondominiums();
}
