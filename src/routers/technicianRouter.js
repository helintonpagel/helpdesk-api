import { Router } from "express";
import { validateId } from "../middlewares/validateId.js";
import { validateBody } from "../middlewares/validateBody.js";
import { TechnicianController } from "../controllers/TechnicianController.js";

export const technicianRouter = Router();

const controller = new TechnicianController();
const allowedFields = ["name", "email"];

technicianRouter.get("/", controller.getAll.bind(controller));
technicianRouter.get("/:id", validateId, controller.getById.bind(controller));
technicianRouter.post("/", validateBody(allowedFields), controller.create.bind(controller));
technicianRouter.put("/:id", validateId, validateBody(allowedFields), controller.update.bind(controller));
technicianRouter.delete("/:id", validateId, controller.delete.bind(controller));
