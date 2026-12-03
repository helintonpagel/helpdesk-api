import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { myPool } from "./config/myPool.js";
import { openApiSpec } from "./config/swagger.js";
import { NotFoundError } from "./errors/index.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { router } from "./routers/index.js";

export const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

app.get("/docs/openapi.json", (req, res) => {
  res.status(200).json(openApiSpec);
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.use(router);

app.get("/health", async (req, res) => {
  const [rows] = await myPool.query("SELECT NOW() AS now");
  res.status(200).json({ message: "API is running", date: rows[0].now });
});

app.use((req, _res) => {
  throw new NotFoundError(`Route ${req.method} ${req.originalUrl} not found.`);
});

app.use(errorHandler);
