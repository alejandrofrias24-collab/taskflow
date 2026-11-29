require("dotenv").config();

const connectMongo = require("./config/mongodb");

const PORT = Number(process.env.PORT || 3000);
const SQL_CONNECT_ATTEMPTS = 3;

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

function isTransientSqlConnectionError(error) {
  const errors = [error, error?.original, error?.parent].filter(Boolean);
  const transientCodes = new Set([
    "ETIMEOUT",
    "ETIMEDOUT",
    "ESOCKET",
    "ECONNRESET",
    "ECONNREFUSED",
  ]);

  return errors.some(
    (item) =>
      transientCodes.has(item.code) ||
      Number(item.number) === 40613 ||
      Number(item.originalError?.info?.number) === 40613
  );
}

async function authenticateSqlWithRetry(sequelize) {
  for (let attempt = 1; attempt <= SQL_CONNECT_ATTEMPTS; attempt += 1) {
    try {
      await sequelize.authenticate();
      return;
    } catch (error) {
      if (attempt === SQL_CONNECT_ATTEMPTS || !isTransientSqlConnectionError(error)) {
        throw error;
      }

      const delay = attempt * 5000;
      console.warn(
        `Conexión a Azure SQL temporalmente no disponible. Reintento ${attempt + 1}/${SQL_CONNECT_ATTEMPTS} en ${delay / 1000}s.`
      );
      await wait(delay);
    }
  }
}

async function startServer() {

  const sequelize = require("./config/sqlserver");
  require("./models");

  await authenticateSqlWithRetry(sequelize);
  await sequelize.sync();
  console.log("SQL Server conectado (solo usuarios).");

  await connectMongo();
  console.log("MongoDB conectado (proyectos, tareas y notificaciones).");

  const app = require("./app");
  app.listen(PORT, "0.0.0.0", () => {
    console.log("Servidor ejecutándose en puerto " + PORT);
  });
}

startServer().catch((error) => {
  console.error("No se pudo iniciar TaskFlow API:", error);
  process.exitCode = 1;
});
