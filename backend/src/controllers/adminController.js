import {
  changeManagedUserStatus,
  createResidentUser,
  listManagedUsers,
  removeManagedUser,
  updateManagedUser
} from "../services/adminService.js";

export async function listCondominiumUsers(request, response, next) {
  try {
    const users = await listManagedUsers(request.user);
    response.json(users);
  } catch (error) {
    next(error);
  }
}

export async function createCondominiumUser(request, response, next) {
  try {
    const user = await createResidentUser(request.user, request.body);
    response.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateCondominiumUserStatus(request, response, next) {
  try {
    const user = await changeManagedUserStatus(
      request.user,
      Number(request.params.id),
      request.body.status
    );
    response.json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateCondominiumUser(request, response, next) {
  try {
    const user = await updateManagedUser(
      request.user,
      Number(request.params.id),
      request.body
    );
    response.json(user);
  } catch (error) {
    next(error);
  }
}

export async function deleteCondominiumUser(request, response, next) {
  try {
    await removeManagedUser(request.user, Number(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
