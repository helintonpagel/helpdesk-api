import mysql from "mysql2/promise";
import { env } from "./env.js";

export const myPool = mysql.createPool({
  user: env.db.user,
  password: env.db.pass,
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
});
