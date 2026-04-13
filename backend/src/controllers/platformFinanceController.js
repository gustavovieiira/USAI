import {
  getPlatformFinanceOverview,
  registerOwnerPayout,
  rejectOwnerPayout
} from "../services/platformFinanceService.js";

export async function getPlatformFinanceDashboard(_request, response, next) {
  try {
    const payload = await getPlatformFinanceOverview();
    response.json(payload);
  } catch (error) {
    next(error);
  }
}

export async function markPlatformPayoutPaid(request, response, next) {
  try {
    const rental = await registerOwnerPayout(
      Number(request.params.id),
      request.body.notes
    );
    response.json(rental);
  } catch (error) {
    next(error);
  }
}

export async function rejectPlatformPayout(request, response, next) {
  try {
    const rental = await rejectOwnerPayout(
      Number(request.params.id),
      request.body.notes
    );
    response.json(rental);
  } catch (error) {
    next(error);
  }
}
