import { pool } from "../config/database.js";

const rentalSelect = `
  SELECT
    r.id,
    r.condominium_id AS condominiumId,
    r.item_id AS itemId,
    r.owner_id AS ownerId,
    r.renter_id AS renterId,
    r.start_date AS startDate,
    r.end_date AS endDate,
    r.total_amount AS totalAmount,
    r.platform_fee AS platformFee,
    r.status,
    r.payment_received_at AS paymentReceivedAt,
    r.payout_status AS payoutStatus,
    r.payout_paid_at AS payoutPaidAt,
    r.payout_notes AS payoutNotes,
    r.pickup_notes AS pickupNotes,
    r.return_notes AS returnNotes,
    r.created_at AS createdAt,
    i.title AS itemTitle,
    i.deleted_at AS itemDeletedAt,
    c.name AS condominiumName,
    owner.full_name AS ownerName,
    renter.full_name AS renterName
  FROM rentals r
  INNER JOIN items i ON i.id = r.item_id
  LEFT JOIN condominiums c ON c.id = r.condominium_id
  INNER JOIN users owner ON owner.id = r.owner_id
  INNER JOIN users renter ON renter.id = r.renter_id
`;

export async function createRental(rental) {
  const [result] = await pool.query(
    `INSERT INTO rentals (
      condominium_id,
      item_id,
      owner_id,
      renter_id,
      start_date,
      end_date,
      total_amount,
      platform_fee,
      status,
      pickup_notes,
      return_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      rental.condominiumId,
      rental.itemId,
      rental.ownerId,
      rental.renterId,
      rental.startDate,
      rental.endDate,
      rental.totalAmount,
      rental.platformFee,
      rental.status,
      rental.pickupNotes,
      rental.returnNotes
    ]
  );

  return result.insertId;
}

export async function findRentalById(rentalId) {
  const [rows] = await pool.query(
    `${rentalSelect}
     WHERE r.id = ?
     LIMIT 1`,
    [rentalId]
  );

  return rows[0] || null;
}

export async function listRentalsForUser(userId, condominiumId) {
  const [rows] = await pool.query(
    `${rentalSelect}
     WHERE r.condominium_id = ?
       AND (r.owner_id = ? OR r.renter_id = ?)
     ORDER BY r.created_at DESC`,
    [condominiumId, userId, userId]
  );

  return rows;
}

export async function updateRentalStatus(rentalId, status) {
  const fields = ["status = ?"];
  const values = [status];

  if (status === "paid") {
    fields.push("payment_received_at = CURRENT_TIMESTAMP");
  }

  values.push(rentalId);

  await pool.query(
    `UPDATE rentals
     SET ${fields.join(", ")}
     WHERE id = ?`,
    values
  );
}

export async function hasRentalConflict(itemId, startDate, endDate) {
  const [rows] = await pool.query(
    `SELECT id
     FROM rentals
     WHERE item_id = ?
       AND status IN ('requested', 'approved', 'paid', 'pickup_pending', 'active')
       AND start_date <= ?
       AND end_date >= ?
     LIMIT 1`,
    [itemId, endDate, startDate]
  );

  return Boolean(rows[0]);
}

export async function listFinancialRentals() {
  const [rows] = await pool.query(
    `${rentalSelect}
     WHERE r.status IN ('paid', 'pickup_pending', 'active', 'completed')
     ORDER BY COALESCE(r.payment_received_at, r.updated_at, r.created_at) DESC`
  );

  return rows;
}

export async function markRentalPayoutAsPaid(rentalId, notes = null) {
  await pool.query(
    `UPDATE rentals
     SET payout_status = 'paid',
         payout_paid_at = CURRENT_TIMESTAMP,
         payout_notes = ?
     WHERE id = ?`,
    [notes, rentalId]
  );
}

export async function markRentalPayoutAsRejected(rentalId, notes = null) {
  await pool.query(
    `UPDATE rentals
     SET payout_status = 'rejected',
         payout_notes = ?
     WHERE id = ?`,
    [notes, rentalId]
  );
}
