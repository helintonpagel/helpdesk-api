import { Router } from "express";
import { TechnicianController } from "../controllers/TechnicianController.js";
import { validateId } from "../middlewares/validateId.js";

export const technicianRouter = Router();
const technicianController = new TechnicianController();

technicianRouter.get("/", technicianController.getAll);
technicianRouter.get("/:id", validateId, technicianController.getById);
