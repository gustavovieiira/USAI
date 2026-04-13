import { findItemById } from "../repositories/itemRepository.js";
import {
  createMessage,
  createOrFindThread,
  deleteThreadById,
  findThreadById,
  listMessagesForThread,
  listThreadsForUser,
  markThreadAsRead
} from "../repositories/chatRepository.js";
import { AppError } from "../utils/appError.js";

function ensureThreadParticipant(user, thread) {
  const isParticipant =
    thread.ownerId === Number(user.id) || thread.requesterId === Number(user.id);

  if (!isParticipant) {
    throw new AppError("Voce nao participa desta conversa.", 403);
  }

  if (thread.condominiumId !== Number(user.condominiumId)) {
    throw new AppError("Conversa fora do seu condominio.", 403);
  }
}

export async function getThreadsForUser(user) {
  const threads = await listThreadsForUser(user.id, user.condominiumId);
  const uniqueThreads = new Map();

  for (const thread of threads) {
    const pairKey = `${thread.ownerId}:${thread.requesterId}`;

    if (!uniqueThreads.has(pairKey)) {
      uniqueThreads.set(pairKey, thread);
    }
  }

  return [...uniqueThreads.values()];
}

export async function openThreadFromItem(user, payload) {
  const itemId = Number(payload.itemId);

  if (!Number.isInteger(itemId)) {
    throw new AppError("Item invalido para abrir conversa.", 400);
  }

  const item = await findItemById(itemId);

  if (!item) {
    throw new AppError("Item nao encontrado.", 404);
  }

  if (item.condominiumId !== Number(user.condominiumId)) {
    throw new AppError("O item nao pertence ao seu condominio.", 403);
  }

  if (item.ownerId === Number(user.id)) {
    throw new AppError("Voce nao pode abrir chat com o proprio item.", 400);
  }

  return createOrFindThread({
    condominiumId: user.condominiumId,
    itemId,
    ownerId: item.ownerId,
    requesterId: user.id
  });
}

export async function getThreadMessages(user, threadId) {
  const thread = await findThreadById(threadId);

  if (!thread) {
    throw new AppError("Conversa nao encontrada.", 404);
  }

  ensureThreadParticipant(user, thread);
  return listMessagesForThread(threadId);
}

export async function sendThreadMessage(user, threadId, payload) {
  const thread = await findThreadById(threadId);

  if (!thread) {
    throw new AppError("Conversa nao encontrada.", 404);
  }

  ensureThreadParticipant(user, thread);

  const body = payload.body?.trim();

  if (!body) {
    throw new AppError("Mensagem vazia.", 400);
  }

  if (body.length > 1000) {
    throw new AppError("Mensagem muito longa.", 400);
  }

  const messageId = await createMessage(threadId, user.id, body);
  const messages = await listMessagesForThread(threadId);

  return messages.find((message) => message.id === messageId) || null;
}

export async function readThread(user, threadId) {
  const thread = await findThreadById(threadId);

  if (!thread) {
    throw new AppError("Conversa nao encontrada.", 404);
  }

  ensureThreadParticipant(user, thread);
  await markThreadAsRead(threadId, user.id);

  return { success: true };
}

export async function deleteThread(user, threadId) {
  const thread = await findThreadById(threadId);

  if (!thread) {
    throw new AppError("Conversa nao encontrada.", 404);
  }

  ensureThreadParticipant(user, thread);
  await deleteThreadById(threadId);

  return { success: true };
}
