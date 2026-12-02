import { isValidEmail } from "../utils/isValidEmail.js";
import { BadRequestError } from "../errors/BadRequestError.js";

export class Technician {
  constructor({ id, name, email, createdAt, updatedAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    this.#sanitize();
  }

  static create({ name, email }) {
    const technician = new Technician({ name, email });

    technician.#validate();
    return technician;
  }

  update({ name, email }) {
    this.name = name;
    this.email = email;

    this.#sanitize();
    this.#validate();
  }

  #sanitize() {
    if (typeof this.name === "string") this.name = this.name.trim();
    if (typeof this.email === "string") this.email = this.email.trim().toLowerCase();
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

    if (errors.length > 0) {
      throw new BadRequestError("Validation failed", errors);
    }
  }
}
