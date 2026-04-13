import { pool } from "../config/database.js";

export async function listCondominiums() {
  const [rows] = await pool.query(
    `SELECT id, name, slug, city, state
     FROM condominiums
     ORDER BY name ASC`
  );

  return rows;
}

export async function findCondominiumBySlug(slug) {
  const [rows] = await pool.query(
    `SELECT id, name, slug, city, state
     FROM condominiums
     WHERE slug = ?
     LIMIT 1`,
    [slug]
  );

  return rows[0] || null;
}
