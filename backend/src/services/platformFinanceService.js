import {
  findRentalById,
  listFinancialRentals,
  markRentalPayoutAsPaid,
  markRentalPayoutAsRejected
} from "../repositories/rentalRepository.js";
import { AppError } from "../utils/appError.js";

function toNumber(value) {
  return Number(value || 0);
}

function mapRentalFinancialEntry(rental) {
  const totalAmount = toNumber(rental.totalAmount);
  const platformFee = toNumber(rental.platformFee);
  const netAmount = Number((totalAmount - platformFee).toFixed(2));

  return {
    ...rental,
    totalAmount,
    platformFee,
    netAmount
  };
}

function monthLabel(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Sem data";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

function buildReport(entries) {
  const reportMap = new Map();

  for (const entry of entries) {
    const referenceDate = entry.paymentReceivedAt || entry.createdAt;
    const label = monthLabel(referenceDate);
    const current = reportMap.get(label) || {
      label,
      receivedAmount: 0,
      platformRevenue: 0,
      ownerNetAmount: 0,
      paidOutAmount: 0,
      rentalCount: 0
    };

    current.receivedAmount += entry.totalAmount;
    current.platformRevenue += entry.platformFee;
    current.ownerNetAmount += entry.netAmount;
    current.paidOutAmount += entry.payoutStatus === "paid" ? entry.netAmount : 0;
    current.rentalCount += 1;

    reportMap.set(label, current);
  }

  return Array.from(reportMap.values()).map((entry) => ({
    ...entry,
    receivedAmount: Number(entry.receivedAmount.toFixed(2)),
    platformRevenue: Number(entry.platformRevenue.toFixed(2)),
    ownerNetAmount: Number(entry.ownerNetAmount.toFixed(2)),
    paidOutAmount: Number(entry.paidOutAmount.toFixed(2))
  }));
}

export async function getPlatformFinanceOverview() {
  const rentals = await listFinancialRentals();
  const entries = rentals.map(mapRentalFinancialEntry);

  const summary = entries.reduce(
    (accumulator, entry) => {
      accumulator.totalReceived += entry.totalAmount;
      accumulator.platformRevenue += entry.platformFee;
      accumulator.ownerNetTotal += entry.netAmount;

      if (["paid", "pickup_pending", "active"].includes(entry.status)) {
        accumulator.amountInCustody += entry.netAmount;
      }

      if (entry.status === "completed" && entry.payoutStatus === "pending") {
        accumulator.pendingPayoutAmount += entry.netAmount;
        accumulator.pendingPayoutCount += 1;
      }

      if (entry.payoutStatus === "paid") {
        accumulator.completedPayoutAmount += entry.netAmount;
        accumulator.completedPayoutCount += 1;
      }

      return accumulator;
    },
    {
      totalReceived: 0,
      platformRevenue: 0,
      ownerNetTotal: 0,
      amountInCustody: 0,
      pendingPayoutAmount: 0,
      pendingPayoutCount: 0,
      completedPayoutAmount: 0,
      completedPayoutCount: 0
    }
  );

  return {
    summary: {
      totalReceived: Number(summary.totalReceived.toFixed(2)),
      platformRevenue: Number(summary.platformRevenue.toFixed(2)),
      ownerNetTotal: Number(summary.ownerNetTotal.toFixed(2)),
      amountInCustody: Number(summary.amountInCustody.toFixed(2)),
      pendingPayoutAmount: Number(summary.pendingPayoutAmount.toFixed(2)),
      pendingPayoutCount: summary.pendingPayoutCount,
      completedPayoutAmount: Number(summary.completedPayoutAmount.toFixed(2)),
      completedPayoutCount: summary.completedPayoutCount
    },
    entries,
    report: buildReport(entries)
  };
}

export async function registerOwnerPayout(rentalId, notes) {
  const rental = await findRentalById(rentalId);

  if (!rental) {
    throw new AppError("Locacao financeira nao encontrada.", 404);
  }

  if (rental.status !== "completed") {
    throw new AppError("O repasse so pode ser marcado apos a locacao ser concluida.", 400);
  }

  if (rental.payoutStatus === "paid") {
    throw new AppError("Esse repasse ja foi registrado como realizado.", 409);
  }

  await markRentalPayoutAsPaid(rentalId, notes?.trim() || null);
  const updatedRental = await findRentalById(rentalId);

  return mapRentalFinancialEntry(updatedRental);
}

export async function rejectOwnerPayout(rentalId, notes) {
  const rental = await findRentalById(rentalId);

  if (!rental) {
    throw new AppError("Locacao financeira nao encontrada.", 404);
  }

  if (rental.status !== "completed") {
    throw new AppError("A solicitacao so pode ser negada apos a locacao ser concluida.", 400);
  }

  if (rental.payoutStatus === "paid") {
    throw new AppError("Nao e possivel negar um repasse ja concluido.", 409);
  }

  if (rental.payoutStatus === "rejected") {
    throw new AppError("Esse repasse ja foi negado.", 409);
  }

  await markRentalPayoutAsRejected(rentalId, notes?.trim() || null);
  const updatedRental = await findRentalById(rentalId);

  return mapRentalFinancialEntry(updatedRental);
}
