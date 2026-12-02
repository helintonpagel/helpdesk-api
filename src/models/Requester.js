import { isValidEmail } from "../utils/isValidEmail.js";
import { BadRequestError } from "../errors/BadRequestError.js";

export class Requester {
  constructor({ id, name, email, department, createdAt, updatedAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.department = department;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    this.#sanitize();
  }

  static create({ name, email, department }) {
    const requester = new Requester({ name, email, department });

    requester.#validate();
    return requester;
  }

  update({ name, email, department }) {
    this.name = name;
    this.email = email;
    this.department = department;

    this.#sanitize();
    this.#validate();
  }

  #sanitize() {
    if (typeof this.name === "string") this.name = this.name.trim();
    if (typeof this.email === "string") this.email = this.email.trim().toLowerCase();
    if (typeof this.department === "string") this.department = this.department.trim();
  }

  #validate() {
    const errors = [];

    if (typeof this.name !== "string" || !this.name) {
      errors.push({
        field: "name",
        message: "Field 'name' is required and must be a string.",
      });
    }

    if (!isValidEmail(this.email)) {
      errors.push({
        field: "email",
        message: "Field 'email' is required and must be a valid email address.",
      });
    }

    if (typeof this.department !== "string" || !this.department) {
      errors.push({
        field: "department",
        message: "Field 'department' is required and must be a string.",
      });
    }

    if (errors.length > 0) {
      throw new BadRequestError("Validation failed", errors);
    }
  }
}
