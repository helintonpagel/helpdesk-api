import { app } from "./src/app.js";
import { env } from "./src/config/env.js";

try {
  app.listen(env.port, () => {
    console.log(`Servidor rodando na porta ${env.port}`);
  });
} catch (error) {
  console.error("Erro ao iniciar o servidor:", error);
  process.exit(1);
}
