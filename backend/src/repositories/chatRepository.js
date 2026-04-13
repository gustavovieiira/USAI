import { pool } from "../config/database.js";

const threadSelectFields = `
  SELECT
    t.id,
    t.condominium_id AS condominiumId,
    t.item_id AS itemId,
    t.owner_id AS ownerId,
    t.requester_id AS requesterId,
    t.created_at AS createdAt,
    t.updated_at AS updatedAt,
    i.title AS itemTitle,
    i.image_url AS imageUrl,
    c.name AS category,
    owner.full_name AS ownerName,
    owner.apartment AS ownerApartment,
    requester.full_name AS requesterName,
    requester.apartment AS requesterApartment
`;

const threadSelectFrom = `
  FROM chat_threads t
  INNER JOIN items i ON i.id = t.item_id
  LEFT JOIN categories c ON c.id = i.category_id
  INNER JOIN users owner ON owner.id = t.owner_id
  INNER JOIN users requester ON requester.id = t.requester_id
`;

export async function createOrFindThread(thread) {
  const existingThread = await findThreadByParticipants(
    thread.condominiumId,
    thread.ownerId,
    thread.requesterId
  );

  if (existingThread) {
    await pool.query(
      `UPDATE chat_threads
       SET item_id = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [thread.itemId, existingThread.id]
    );

    return findThreadById(existingThread.id);
  }

  const [result] = await pool.query(
    `INSERT INTO chat_threads (
      condominium_id,
      item_id,
      owner_id,
      requester_id
    ) VALUES (?, ?, ?, ?)`,
    [thread.condominiumId, thread.itemId, thread.ownerId, thread.requesterId]
  );

  return findThreadById(result.insertId);
}

export async function findThreadByParticipants(condominiumId, ownerId, requesterId) {
  const [rows] = await pool.query(
    `${threadSelectFields}
     ${threadSelectFrom}
     WHERE t.condominium_id = ?
       AND t.owner_id = ?
       AND t.requester_id = ?
     ORDER BY t.updated_at DESC, t.id DESC
     LIMIT 1`,
    [condominiumId, ownerId, requesterId]
  );

  return rows[0] || null;
}

export async function findThreadById(threadId) {
  const [rows] = await pool.query(
    `${threadSelectFields}
     ${threadSelectFrom}
     WHERE t.id = ?
     LIMIT 1`,
    [threadId]
  );

  return rows[0] || null;
}

export async function listThreadsForUser(userId, condominiumId) {
  const [rows] = await pool.query(
    `${threadSelectFields},
      (
        SELECT m.body
        FROM chat_messages m
        WHERE m.thread_id = t.id
        ORDER BY m.created_at DESC, m.id DESC
        LIMIT 1
      ) AS lastMessage,
      (
        SELECT COUNT(*)
        FROM chat_messages m
        WHERE m.thread_id = t.id
          AND m.sender_id <> ?
          AND m.read_at IS NULL
      ) AS unreadCount
     ${threadSelectFrom}
     WHERE t.condominium_id = ?
       AND (t.owner_id = ? OR t.requester_id = ?)
     ORDER BY t.updated_at DESC, t.id DESC`,
    [userId, condominiumId, userId, userId]
  );

  return rows;
}

export async function listMessagesForThread(threadId) {
  const [rows] = await pool.query(
    `SELECT
      id,
      thread_id AS threadId,
      sender_id AS senderId,
      body,
      read_at AS readAt,
      created_at AS createdAt
     FROM chat_messages
     WHERE thread_id = ?
     ORDER BY created_at ASC, id ASC`,
    [threadId]
  );

  return rows;
}

export async function createMessage(threadId, senderId, body) {
  const [result] = await pool.query(
    `INSERT INTO chat_messages (
      thread_id,
      sender_id,
      body
    ) VALUES (?, ?, ?)`,
    [threadId, senderId, body]
  );

  await pool.query(
    `UPDATE chat_threads
     SET updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [threadId]
  );

  return result.insertId;
}

export async function markThreadAsRead(threadId, userId) {
  await pool.query(
    `UPDATE chat_messages
     SET read_at = CURRENT_TIMESTAMP
     WHERE thread_id = ?
       AND sender_id <> ?
       AND read_at IS NULL`,
    [threadId, userId]
  );
}

export async function deleteThreadById(threadId) {
  await pool.query("DELETE FROM chat_threads WHERE id = ?", [threadId]);
}
