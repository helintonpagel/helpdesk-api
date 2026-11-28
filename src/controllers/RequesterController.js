import { RequesterService } from "../services/RequesterService.js";

export class RequesterController {
  constructor(service = new RequesterService()) {
    this.service = service;
  }

  async getAll(req, res) {
    const requesters = await this.service.getAll();
    return res.status(200).json(requesters);
  }

  async getById(req, res) {
    const requester = await this.service.getById(req.validatedId);
    return res.status(200).json(requester);
  }

  async create(req, res) {
    const requester = await this.service.create(req.validatedBody);
    return res.status(201).json(requester);
  }

  async update(req, res) {
    const requester = await this.service.update(req.validatedId, req.validatedBody);
    return res.status(200).json(requester);
  }

  async delete(req, res) {
    await this.service.delete(req.validatedId);
    return res.status(204).send();
  }
}
