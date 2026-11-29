require("dotenv").config();
const { Sequelize } = require("sequelize");

const requiredVariables = [
  "SQL_SERVER",
  "SQL_DATABASE",
  "SQL_USER",
  "SQL_PASSWORD",
];
const missingVariables = requiredVariables.filter(
  (name) => !process.env[name]
);

if (missingVariables.length > 0) {
  throw new Error(
    `Faltan variables para Azure SQL: ${missingVariables.join(", ")}`
  );
}

const port = Number(process.env.SQL_PORT || 1433);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("SQL_PORT debe ser un número de puerto válido.");
}

const sequelize = new Sequelize(
  process.env.SQL_DATABASE,
  process.env.SQL_USER,
  process.env.SQL_PASSWORD,
  {
    host: process.env.SQL_SERVER,
    port,
    dialect: "mssql",
    dialectOptions: {
      options: {
        encrypt: true,
        trustServerCertificate: false,
        connectTimeout: 60000,
      },
    },
    logging: false,
  }
);

module.exports = sequelize;
