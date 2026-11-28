import { TicketService } from "../services/TicketService.js";

export class TicketController {
  constructor(service = new TicketService()) {
    this.service = service;
  }

  async getAll(req, res) {
    const filters = {
      categoryId: req.query.category_id,
      status: req.query.status,
      priority: req.query.priority,
    };

    const tickets = await this.service.getAll(filters);
    return res.status(200).json(tickets);
  }

  async getById(req, res) {
    const ticket = await this.service.getById(req.validatedId);
    return res.status(200).json(ticket);
  }

  async countByStatus(req, res) {
    const counts = await this.service.countByStatus();
    return res.status(200).json(counts);
  }

  async create(req, res) {
    const ticket = await this.service.create(req.validatedBody);
    return res.status(201).json(ticket);
  }

  async update(req, res) {
    const ticket = await this.service.update(req.validatedId, req.validatedBody);
    return res.status(200).json(ticket);
  }

  async delete(req, res) {
    await this.service.delete(req.validatedId);
    return res.status(204).send();
  }
}
