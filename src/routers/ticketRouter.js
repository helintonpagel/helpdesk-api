import { Router } from "express";
import { validateId } from "../middlewares/validateId.js";
import { validateBody } from "../middlewares/validateBody.js";
import { validateBodyIds } from "../middlewares/validateBodyIds.js";
import { TicketController } from "../controllers/TicketController.js";

export const ticketRouter = Router();

const controller = new TicketController();
const createFields = ["title", "description", "priority", "categoryId", "requesterId"];
const updateFields = [
  "title",
  "description",
  "status",
  "priority",
  "solution",
  "categoryId",
  "requesterId",
  "technicianId",
];

ticketRouter.get("/", controller.getAll.bind(controller));
ticketRouter.get("/count-by-status", controller.countByStatus.bind(controller));
ticketRouter.get("/:id", validateId, controller.getById.bind(controller));
ticketRouter.post(
  "/",
  validateBody(createFields),
  validateBodyIds(["categoryId", "requesterId"]),
  controller.create.bind(controller),
);
ticketRouter.put(
  "/:id",
  validateId,
  validateBody(updateFields),
  validateBodyIds(["categoryId", "requesterId", "technicianId"]),
  controller.update.bind(controller),
);
ticketRouter.delete("/:id", validateId, controller.delete.bind(controller));
