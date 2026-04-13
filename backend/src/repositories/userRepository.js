import { pool } from "../config/database.js";

const baseUserSelect = `SELECT
    u.id,
    u.condominium_id AS condominiumId,
    u.username,
    u.full_name AS fullName,
    u.email,
    u.password_hash AS passwordHash,
    u.phone,
    u.apartment,
    u.role,
    u.status,
    u.rating,
    u.created_at AS createdAt,
    c.name AS condominiumName,
    c.slug AS condominiumSlug
   FROM users u
   LEFT JOIN condominiums c ON c.id = u.condominium_id`;

export async function findUserByEmail(email) {
  const [rows] = await pool.query(
    `${baseUserSelect}
     WHERE u.email = ?
     LIMIT 1`,
    [email]
  );

  return rows[0] || null;
}

export async function findUserByEmailOrUsername(identifier) {
  const [rows] = await pool.query(
    `${baseUserSelect}
     WHERE u.email = ?
        OR u.username = ?
     LIMIT 1`,
    [identifier, identifier]
  );

  return rows[0] || null;
}

export async function findUserById(id) {
  const [rows] = await pool.query(
    `${baseUserSelect}
     WHERE u.id = ?
     LIMIT 1`,
    [id]
  );

  return rows[0] || null;
}

export async function createUser(user) {
  const [result] = await pool.query(
    `INSERT INTO users (
        condominium_id,
        username,
        full_name,
        email,
        password_hash,
        phone,
        apartment,
        role,
        status
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.condominiumId,
      user.username,
      user.fullName,
      user.email,
      user.passwordHash,
      user.phone,
      user.apartment,
      user.role,
      user.status
    ]
  );

  return result.insertId;
}

export async function listUsersByCondominium(condominiumId) {
  const [rows] = await pool.query(
    `SELECT
        id,
        username,
        full_name AS fullName,
        email,
        phone,
        apartment,
        role,
        status,
        rating,
        created_at AS createdAt
     FROM users
     WHERE condominium_id = ?
     ORDER BY created_at DESC`,
    [condominiumId]
  );

  return rows;
}

export async function countManagementUsersByCondominium(condominiumId) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM users
     WHERE condominium_id = ?
       AND role IN ('manager', 'admin')`,
    [condominiumId]
  );

  return Number(rows[0]?.total || 0);
}

export async function updateUserStatus(userId, status) {
  await pool.query(
    `UPDATE users
     SET status = ?
     WHERE id = ?`,
    [status, userId]
  );
}

export async function updateUser(userId, user) {
  const fields = [
    "full_name = ?",
    "email = ?",
    "phone = ?",
    "apartment = ?",
    "role = ?",
    "status = ?"
  ];
  const values = [
    user.fullName,
    user.email,
    user.phone,
    user.apartment,
    user.role,
    user.status
  ];

  if (user.passwordHash) {
    fields.push("password_hash = ?");
    values.push(user.passwordHash);
  }

  values.push(userId);

  await pool.query(
    `UPDATE users
     SET ${fields.join(", ")}
     WHERE id = ?`,
    values
  );
}

export async function deleteUser(userId) {
  await pool.query(
    `DELETE FROM users
     WHERE id = ?`,
    [userId]
  );
}
