import {
  deleteThread,
  getThreadMessages,
  getThreadsForUser,
  openThreadFromItem,
  readThread,
  sendThreadMessage
} from "../services/chatService.js";

export async function listThreads(request, response, next) {
  try {
    const threads = await getThreadsForUser(request.user);
    response.json(threads);
  } catch (error) {
    next(error);
  }
}

export async function createThread(request, response, next) {
  try {
    const thread = await openThreadFromItem(request.user, request.body);
    response.status(201).json(thread);
  } catch (error) {
    next(error);
  }
}

export async function listThreadMessages(request, response, next) {
  try {
    const messages = await getThreadMessages(
      request.user,
      Number(request.params.id)
    );
    response.json(messages);
  } catch (error) {
    next(error);
  }
}

export async function createThreadMessage(request, response, next) {
  try {
    const message = await sendThreadMessage(
      request.user,
      Number(request.params.id),
      request.body
    );
    response.status(201).json(message);
  } catch (error) {
    next(error);
  }
}

export async function markThreadRead(request, response, next) {
  try {
    const result = await readThread(request.user, Number(request.params.id));
    response.json(result);
  } catch (error) {
    next(error);
  }
}

export async function removeThread(request, response, next) {
  try {
    const result = await deleteThread(request.user, Number(request.params.id));
    response.json(result);
  } catch (error) {
    next(error);
  }
}
