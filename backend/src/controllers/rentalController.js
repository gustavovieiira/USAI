import {
  changeRentalStatus,
  createRentalRequest,
  getUserRentals
} from "../services/rentalService.js";

export async function listRentals(request, response, next) {
  try {
    const rentals = await getUserRentals(request.user);
    response.json(rentals);
  } catch (error) {
    next(error);
  }
}

export async function createRental(request, response, next) {
  try {
    const rental = await createRentalRequest(request.user, request.body);
    response.status(201).json(rental);
  } catch (error) {
    next(error);
  }
}

export async function updateRentalStatusById(request, response, next) {
  try {
    const rental = await changeRentalStatus(
      request.user,
      Number(request.params.id),
      request.body.status
    );
    response.json(rental);
  } catch (error) {
    next(error);
  }
}
