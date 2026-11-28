import { Router } from "express";
import { requesterRouter } from "./requesterRouter.js";
import { technicianRouter } from "./technicianRouter.js";
import { categoryRouter } from "./categoryRouter.js";
import { ticketRouter } from "./ticketRouter.js";

export const router = Router();

router.use("/requesters", requesterRouter);
router.use("/technicians", technicianRouter);
router.use("/categories", categoryRouter);
router.use("/tickets", ticketRouter);
