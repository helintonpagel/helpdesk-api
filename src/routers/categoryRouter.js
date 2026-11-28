import { Router } from "express";
import { validateId } from "../middlewares/validateId.js";
import { validateBody } from "../middlewares/validateBody.js";
import { CategoryController } from "../controllers/CategoryController.js";

export const categoryRouter = Router();

const controller = new CategoryController();
const allowedFields = ["name", "description"];

categoryRouter.get("/", controller.getAll.bind(controller));
categoryRouter.get("/:id", validateId, controller.getById.bind(controller));
categoryRouter.post("/", validateBody(allowedFields), controller.create.bind(controller));
categoryRouter.put("/:id", validateId, validateBody(allowedFields), controller.update.bind(controller));
categoryRouter.delete("/:id", validateId, controller.delete.bind(controller));
