import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function checkDatabaseConnection() {
  const connection = await pool.getConnection();

  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

export async function ensureChatTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS chat_threads (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      condominium_id BIGINT NOT NULL,
      item_id BIGINT NOT NULL,
      owner_id BIGINT NOT NULL,
      requester_id BIGINT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_thread_per_item (item_id, owner_id, requester_id),
      CONSTRAINT fk_chat_threads_condominium
        FOREIGN KEY (condominium_id) REFERENCES condominiums(id)
        ON DELETE CASCADE,
      CONSTRAINT fk_chat_threads_item
        FOREIGN KEY (item_id) REFERENCES items(id)
        ON DELETE CASCADE,
      CONSTRAINT fk_chat_threads_owner
        FOREIGN KEY (owner_id) REFERENCES users(id)
        ON DELETE CASCADE,
      CONSTRAINT fk_chat_threads_requester
        FOREIGN KEY (requester_id) REFERENCES users(id)
        ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      thread_id BIGINT NOT NULL,
      sender_id BIGINT NOT NULL,
      body TEXT NOT NULL,
      read_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_chat_messages_thread
        FOREIGN KEY (thread_id) REFERENCES chat_threads(id)
        ON DELETE CASCADE,
      CONSTRAINT fk_chat_messages_sender
        FOREIGN KEY (sender_id) REFERENCES users(id)
        ON DELETE CASCADE
    )
  `);
}

export async function ensureUserPlatformAdminSupport() {
  const [condominiumColumnRows] = await pool.query(
    `
      SELECT IS_NULLABLE AS isNullable
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ?
        AND TABLE_NAME = 'users'
        AND COLUMN_NAME = 'condominium_id'
      LIMIT 1
    `,
    [env.db.name]
  );

  if (condominiumColumnRows?.[0]?.isNullable !== "YES") {
    await pool.query(`
      ALTER TABLE users
      MODIFY COLUMN condominium_id BIGINT NULL
    `);
  }

  const [usernameRows] = await pool.query(
    `
      SELECT COUNT(*) AS total
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ?
        AND TABLE_NAME = 'users'
        AND COLUMN_NAME = 'username'
    `,
    [env.db.name]
  );

  if (Number(usernameRows?.[0]?.total || 0) === 0) {
    await pool.query(`
      ALTER TABLE users
      ADD COLUMN username VARCHAR(80) NULL UNIQUE AFTER condominium_id
    `);
  }

  await pool.query(`
    ALTER TABLE users
    MODIFY COLUMN role ENUM('resident', 'manager', 'admin', 'platform_admin')
      NOT NULL DEFAULT 'resident'
  `);

  const [platformAdminRows] = await pool.query(
    `
      SELECT id
      FROM users
      WHERE email = 'usai@usai.local'
         OR username = 'usai'
      LIMIT 1
    `
  );

  if (platformAdminRows[0]) {
    await pool.query(
      `
        UPDATE users
        SET condominium_id = NULL,
            username = 'usai',
            role = 'platform_admin',
            status = 'active',
            apartment = 'Financeiro USAI'
        WHERE id = ?
      `,
      [platformAdminRows[0].id]
    );
  } else {
    await pool.query(`
      INSERT INTO users (
        condominium_id,
        username,
        full_name,
        email,
        password_hash,
        phone,
        apartment,
        role,
        status
      ) VALUES (
        NULL,
        'usai',
        'Usai Financeiro',
        'usai@usai.local',
        'condorentsalt123:fa1bbd224528726fc0d5e591b5f9b7a6483a6ddb4dd07e61e3ccbace876013bfe4c4e357e9fd065d98e462579fefe29bbbeb5a9890337beb0ec3daae1a1683d1',
        '(11) 90000-0001',
        'Financeiro USAI',
        'platform_admin',
        'active'
      )
    `);
  }
}

export async function ensureSoftDeleteColumns() {
  const [rows] = await pool.query(
    `
      SELECT COUNT(*) AS total
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ?
        AND TABLE_NAME = 'items'
        AND COLUMN_NAME = 'deleted_at'
    `,
    [env.db.name]
  );

  if (Number(rows?.[0]?.total || 0) === 0) {
    await pool.query(`
      ALTER TABLE items
      ADD COLUMN deleted_at TIMESTAMP NULL DEFAULT NULL
    `);
  }
}

export async function ensureItemImageStorage() {
  const [rows] = await pool.query(
    `
      SELECT DATA_TYPE AS dataType
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ?
        AND TABLE_NAME = 'items'
        AND COLUMN_NAME = 'image_url'
      LIMIT 1
    `,
    [env.db.name]
  );

  const currentType = String(rows?.[0]?.dataType || "").toLowerCase();

  if (currentType && currentType !== "text" && currentType !== "mediumtext" && currentType !== "longtext") {
    await pool.query(`
      ALTER TABLE items
      MODIFY COLUMN image_url MEDIUMTEXT NULL
    `);
  }
}

export async function ensureRentalStatusOptions() {
  await pool.query(`
    ALTER TABLE rentals
    MODIFY COLUMN status ENUM(
      'requested',
      'approved',
      'paid',
      'pickup_pending',
      'rejected',
      'active',
      'completed',
      'cancelled'
    ) NOT NULL DEFAULT 'requested'
  `);
}

export async function ensureRentalFinancialColumns() {
  const columns = [
    {
      name: "payment_received_at",
      ddl: "ALTER TABLE rentals ADD COLUMN payment_received_at TIMESTAMP NULL AFTER status"
    },
    {
      name: "payout_status",
      ddl: "ALTER TABLE rentals ADD COLUMN payout_status ENUM('pending', 'paid') NOT NULL DEFAULT 'pending' AFTER payment_received_at"
    },
    {
      name: "payout_paid_at",
      ddl: "ALTER TABLE rentals ADD COLUMN payout_paid_at TIMESTAMP NULL AFTER payout_status"
    },
    {
      name: "payout_notes",
      ddl: "ALTER TABLE rentals ADD COLUMN payout_notes VARCHAR(255) NULL AFTER payout_paid_at"
    }
  ];

  for (const column of columns) {
    const [rows] = await pool.query(
      `
        SELECT COUNT(*) AS total
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = ?
          AND TABLE_NAME = 'rentals'
          AND COLUMN_NAME = ?
      `,
      [env.db.name, column.name]
    );

    if (Number(rows?.[0]?.total || 0) === 0) {
      await pool.query(column.ddl);
    }
  }

  await pool.query(`
    ALTER TABLE rentals
    MODIFY COLUMN payout_status ENUM('pending', 'paid', 'rejected') NOT NULL DEFAULT 'pending'
  `);
}

export async function ensureSeedCategories() {
  await pool.query(`
    INSERT IGNORE INTO categories (name, icon) VALUES
      ('Ferramentas', 'hammer'),
      ('Limpeza', 'sparkles'),
      ('Lazer', 'bike'),
      ('Eventos', 'party-popper'),
      ('Bebes e criancas', 'baby'),
      ('Utensilios domesticos', 'utensils'),
      ('Eletronicos', 'smartphone'),
      ('Eletroportateis', 'plug'),
      ('Esporte e fitness', 'dumbbell'),
      ('Moda e acessorios', 'shirt'),
      ('Decoracao', 'lamp'),
      ('Jardinagem', 'leaf'),
      ('Pet', 'paw'),
      ('Automotivo', 'car'),
      ('Tecnologia', 'monitor'),
      ('Moveis pequenos', 'armchair'),
      ('Camping e viagem', 'tent'),
      ('Cozinha', 'chef-hat'),
      ('Estudo e escritorio', 'book-open'),
      ('Saude e bem-estar', 'heart-pulse')
  `);
}
