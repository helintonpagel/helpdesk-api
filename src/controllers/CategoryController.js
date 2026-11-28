import { CategoryService } from "../services/CategoryService.js";

export class CategoryController {
  constructor(service = new CategoryService()) {
    this.service = service;
  }

  async getAll(req, res) {
    const categories = await this.service.getAll();
    return res.status(200).json(categories);
  }

  async getById(req, res) {
    const category = await this.service.getById(req.validatedId);
    return res.status(200).json(category);
  }

  async create(req, res) {
    const category = await this.service.create(req.validatedBody);
    return res.status(201).json(category);
  }

  async update(req, res) {
    const category = await this.service.update(req.validatedId, req.validatedBody);
    return res.status(200).json(category);
  }

  async delete(req, res) {
    await this.service.delete(req.validatedId);
    return res.status(204).send();
  }
}
