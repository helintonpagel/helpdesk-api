import "dotenv/config";

const requiredKeys = ["PORT", "DB_HOST", "DB_PORT", "DB_USER", "DB_PASS", "DB_NAME"];
const missingKeys = requiredKeys.filter((key) => process.env[key] === undefined);

if (missingKeys.length > 0) {
  throw new Error(`Missing required environment variables: ${missingKeys.join(", ")}`);
}

export const env = Object.freeze({
  port: Number(process.env.PORT),
  db: Object.freeze({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    pass: process.env.DB_PASS,
    name: process.env.DB_NAME,
  }),
});
