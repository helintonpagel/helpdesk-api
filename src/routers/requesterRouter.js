import { Router } from "express";
import { validateId } from "../middlewares/validateId.js";
import { validateBody } from "../middlewares/validateBody.js";
import { RequesterController } from "../controllers/RequesterController.js";

export const requesterRouter = Router();

const controller = new RequesterController();
const allowedFields = ["name", "email", "department"];

requesterRouter.get("/", controller.getAll.bind(controller));
requesterRouter.get("/:id", validateId, controller.getById.bind(controller));
requesterRouter.post("/", validateBody(allowedFields), controller.create.bind(controller));
requesterRouter.put("/:id", validateId, validateBody(allowedFields), controller.update.bind(controller));
requesterRouter.delete("/:id", validateId, controller.delete.bind(controller));
