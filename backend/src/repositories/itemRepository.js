import { pool } from "../config/database.js";

const itemSelect = `
  SELECT
    i.id,
    i.condominium_id AS condominiumId,
    i.owner_id AS ownerId,
    i.category_id AS categoryId,
    i.title,
    i.description,
    i.daily_price AS dailyPrice,
    i.deposit_amount AS depositAmount,
    i.status,
    i.condition_note AS conditionNote,
    i.image_url AS imageUrl,
    i.deleted_at AS deletedAt,
    i.created_at AS createdAt,
    i.updated_at AS updatedAt,
    c.name AS category,
    u.full_name AS ownerName,
    u.apartment
  FROM items i
  INNER JOIN users u ON u.id = i.owner_id
  LEFT JOIN categories c ON c.id = i.category_id
`;

export async function listItemsByCondominium(condominiumId) {
  const [rows] = await pool.query(
    `${itemSelect}
     WHERE i.condominium_id = ?
       AND i.deleted_at IS NULL
     ORDER BY i.created_at DESC`,
    [condominiumId]
  );

  return rows;
}

export async function findItemById(itemId, options = {}) {
  const whereDeleted = options.includeDeleted ? "" : "AND i.deleted_at IS NULL";
  const [rows] = await pool.query(
    `${itemSelect}
     WHERE i.id = ?
       ${whereDeleted}
     LIMIT 1`,
    [itemId]
  );

  return rows[0] || null;
}

export async function createItem(item) {
  const [result] = await pool.query(
    `INSERT INTO items (
      condominium_id,
      owner_id,
      category_id,
      title,
      description,
      daily_price,
      deposit_amount,
      status,
      condition_note,
      image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.condominiumId,
      item.ownerId,
      item.categoryId,
      item.title,
      item.description,
      item.dailyPrice,
      item.depositAmount,
      item.status,
      item.conditionNote,
      item.imageUrl
    ]
  );

  return result.insertId;
}

export async function updateItem(itemId, item) {
  await pool.query(
    `UPDATE items
     SET
      category_id = ?,
      title = ?,
      description = ?,
      daily_price = ?,
      deposit_amount = ?,
      status = ?,
      condition_note = ?,
      image_url = ?
     WHERE id = ?`,
    [
      item.categoryId,
      item.title,
      item.description,
      item.dailyPrice,
      item.depositAmount,
      item.status,
      item.conditionNote,
      item.imageUrl,
      itemId
    ]
  );
}

export async function deleteItem(itemId) {
  await pool.query(
    `UPDATE items
     SET deleted_at = CURRENT_TIMESTAMP,
         status = 'unavailable'
     WHERE id = ?`,
    [itemId]
  );
}
