import { CategoryService } from "../services/CategoryService.js";

export class CategoryController {
  constructor(service = new CategoryService()) {
    this.service = service;
  }

  getAll = async (req, res, next) => {
    try {
      const categories = await this.service.getAll();
      return res.status(200).json(categories);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const { id } = req.params;
      const category = await this.service.getById(id);
      return res.status(200).json(category);
    } catch (error) {
      next(error);
    }
  };
}
