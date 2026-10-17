import fs from "fs/promises";
import path from "path";
import mysql from "mysql2/promise";
import { env } from "../src/config/env.js";

async function initDatabase(dirname = import.meta.dirname) {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
  });

  try {
    const files = await fs.readdir(dirname);
    const sqlFiles = files.filter((file) => file.endsWith(".sql")).sort((a, b) => a.localeCompare(b));

    for (const file of sqlFiles) {
      const filePath = path.join(dirname, file);
      const sql = await fs.readFile(filePath, "utf8");

      if (sql.trim()) {
        await connection.query(sql);
        console.log(`Arquivo SQL executado com sucesso: ${file}`);
      }
    }
  } catch (error) {
    console.error("Erro ao inicializar o banco de dados:", error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

initDatabase();
