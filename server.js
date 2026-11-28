import { app } from "./src/app.js";
import { env } from "./src/config/env.js";
import { myPool } from "./src/config/myPool.js";

const GREEN = "\x1b[32m";
const BLUE = "\x1b[34m";
const RESET = "\x1b[0m";

try {
  await myPool.query("SELECT 1");

  const server = app.listen(env.port, () => {
    console.log(`${GREEN}Server is running on port ${env.port}. Database is running on port ${env.db.port}.${RESET}`);
  });

  process.on("SIGINT", () => {
    server.close(async () => {
      try {
        await myPool.end();
        console.log(`${BLUE}Server and database closed. Exiting.${RESET}`);
        process.exit(0);
      } catch (error) {
        console.error("Error closing database pool:", error);
        process.exit(1);
      }
    });
  });
} catch (error) {
  console.error("Failed to start server:", error);
  process.exit(1);
}
