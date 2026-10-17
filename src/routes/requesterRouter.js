import { Router } from "express";
import { RequesterController } from "../controllers/RequesterController.js";
import { validateId } from "../middlewares/validateId.js";
import { validateBody } from "../middlewares/validateBody.js";
import { validateEmail } from "../middlewares/validateEmail.js";

export const requesterRouter = Router();

const requesterController = new RequesterController();
const requiredFields = {
  name: "Nome",
  email: "Email",
  department: "Departamento",
};

requesterRouter.get("/", requesterController.getAll);
requesterRouter.get("/:id", validateId, requesterController.getById);
requesterRouter.post("/", validateBody(requiredFields), validateEmail, requesterController.create);
requesterRouter.put("/:id", validateId, validateBody(requiredFields), validateEmail, requesterController.update);
requesterRouter.delete("/:id", validateId, requesterController.delete);
