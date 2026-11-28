import { NotFoundError } from "../errors/index.js";
import { Category } from "../models/Category.js";
import { CategoryRepository } from "../repositories/CategoryRepository.js";

export class CategoryService {
  constructor(repository = new CategoryRepository()) {
    this.repository = repository;
  }

  async getAll() {
    return await this.repository.findAll();
  }

  async getById(id) {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new NotFoundError(`Category with id ${id} not found.`);
    }
    return category;
  }

  async create(data) {
    const category = Category.create(data);
    const categoryId = await this.repository.create(category);
    return this.getById(categoryId);
  }

  async update(id, data) {
    const category = await this.getById(id);
    category.update(data);

    await this.repository.update(category);
    return this.getById(id);
  }

  async delete(id) {
    const category = await this.getById(id);
    return this.repository.delete(category);
  }
}
