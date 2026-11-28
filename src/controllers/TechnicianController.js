import { TechnicianService } from "../services/TechnicianService.js";

export class TechnicianController {
  constructor(service = new TechnicianService()) {
    this.service = service;
  }

  async getAll(req, res) {
    const technicians = await this.service.getAll();
    return res.status(200).json(technicians);
  }

  async getById(req, res) {
    const technician = await this.service.getById(req.validatedId);
    return res.status(200).json(technician);
  }

  async create(req, res) {
    const technician = await this.service.create(req.validatedBody);
    return res.status(201).json(technician);
  }

  async update(req, res) {
    const technician = await this.service.update(req.validatedId, req.validatedBody);
    return res.status(200).json(technician);
  }

  async delete(req, res) {
    await this.service.delete(req.validatedId);
    return res.status(204).send();
  }
}
