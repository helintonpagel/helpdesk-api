import { BadRequestError } from "../errors/BadRequestError.js";

export class Category {
  constructor({ id, name, description, createdAt, updatedAt }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    this.#sanitize();
  }

  static create({ name, description }) {
    const category = new Category({ name, description });

    category.#validate();
    return category;
  }

  update({ name, description }) {
    this.name = name;
    this.description = description;

    this.#sanitize();
    this.#validate();
  }

  #sanitize() {
    if (typeof this.name === "string") this.name = this.name.trim();
    if (typeof this.description === "string") this.description = this.description.trim();
  }

  #validate() {
    const errors = [];

    if (typeof this.name !== "string" || !this.name) {
      errors.push({
        field: "name",
        message: "Field 'name' is required and must be a string.",
      });
    }

    if (typeof this.description !== "string" || !this.description) {
      errors.push({
        field: "description",
        message: "Field 'description' is required and must be a string.",
      });
    }

    if (errors.length > 0) {
      throw new BadRequestError("Validation failed", errors);
    }
  }
}
