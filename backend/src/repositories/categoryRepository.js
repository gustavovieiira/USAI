import { pool } from "../config/database.js";

export async function listCategories() {
  const [rows] = await pool.query(
    `SELECT id, name, icon
     FROM categories
     ORDER BY name ASC`
  );

  return rows;
}
