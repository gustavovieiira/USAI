import { app } from "./app.js";
import {
  checkDatabaseConnection,
  ensureChatTables,
  ensureItemImageStorage,
  ensureRentalFinancialColumns,
  ensureRentalStatusOptions,
  ensureSeedCategories,
  ensureSoftDeleteColumns,
  ensureUserPlatformAdminSupport
} from "./config/database.js";
import { env } from "./config/env.js";

async function startServer() {
  try {
    await checkDatabaseConnection();
    await ensureUserPlatformAdminSupport();
    await ensureSoftDeleteColumns();
    await ensureItemImageStorage();
    await ensureRentalStatusOptions();
    await ensureRentalFinancialColumns();
    await ensureSeedCategories();
    await ensureChatTables();
    console.log(
      `Banco conectado com sucesso: ${env.db.host}:${env.db.port}/${env.db.name}`
    );

    app.listen(env.port, () => {
      console.log(`CondoRent API rodando na porta ${env.port}`);
    });
  } catch (error) {
    console.error("Falha ao conectar no banco de dados.");
    console.error(error.message);
    process.exit(1);
  }
}

startServer();
