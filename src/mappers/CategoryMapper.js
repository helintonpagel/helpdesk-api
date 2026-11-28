import { Category } from "../models/Category.js";

export class CategoryMapper {
  static toDomain(data) {
    return new Category({
      id: data.id,
      name: data.name,
      description: data.description,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  }

  static toPersistence(category) {
    return {
      name: category.name,
      description: category.description,
    };
  }
}
