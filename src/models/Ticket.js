import { BadRequestError } from "../errors/BadRequestError.js";

export const VALID_STATUSES = ["OPEN", "IN_PROGRESS", "CLOSED"];
export const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export class Ticket {
  constructor({
    id,
    title,
    description,
    status,
    priority,
    solution,
    requester,
    category,
    technician,
    createdAt,
    updatedAt,
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.status = status;
    this.priority = priority;
    this.solution = solution ?? null;
    this.requester = requester;
    this.category = category;
    this.technician = technician ?? null;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;

    this.#sanitize();
  }

  static create({ title, description, priority, requester, category }) {
    const ticket = new Ticket({
      title,
      description,
      status: "OPEN",
      priority,
      solution: null,
      requester,
      category,
      technician: null,
    });

    ticket.#validate();
    return ticket;
  }

  update({ title, description, status, priority, solution, requester, category, technician }) {
    this.title = title;
    this.description = description;
    this.status = status;
    this.priority = priority;
    this.solution = solution ?? null;
    this.requester = requester;
    this.category = category;
    this.technician = technician ?? null;

    this.#sanitize();
    this.#validate();
  }

  #sanitize() {
    if (typeof this.title === "string") this.title = this.title.trim();
    if (typeof this.description === "string") this.description = this.description.trim();
    if (typeof this.status === "string") this.status = this.status.trim().toUpperCase();
    if (typeof this.priority === "string") this.priority = this.priority.trim().toUpperCase();
    if (typeof this.solution === "string") this.solution = this.solution.trim() || null;
  }

  #validate() {
    const errors = [];

    if (typeof this.title !== "string" || !this.title) {
      errors.push({
        field: "title",
        message: "Field 'title' is required and must be a string.",
      });
    }

    if (typeof this.description !== "string" || !this.description) {
      errors.push({
        field: "description",
        message: "Field 'description' is required and must be a string.",
      });
    }

    if (!VALID_STATUSES.includes(this.status)) {
      errors.push({
        field: "status",
        message: `Field 'status' must be one of: ${VALID_STATUSES.join(", ")}.`,
      });
    }

    if (!VALID_PRIORITIES.includes(this.priority)) {
      errors.push({
        field: "priority",
        message: `Field 'priority' must be one of: ${VALID_PRIORITIES.join(", ")}.`,
      });
    }

    if (!this.requester) {
      errors.push({
        field: "requesterId",
        message: "Field 'requesterId' is required.",
      });
    }

    if (!this.category) {
      errors.push({
        field: "categoryId",
        message: "Field 'categoryId' is required.",
      });
    }

    if (this.status === "IN_PROGRESS" && !this.technician) {
      errors.push({
        field: "technicianId",
        message: "A ticket with status 'IN_PROGRESS' must have an assigned technician.",
      });
    }

    if (this.status === "CLOSED" && !this.solution) {
      errors.push({
        field: "solution",
        message: "A ticket with status 'CLOSED' must have a solution.",
      });
    }

    if (errors.length > 0) {
      throw new BadRequestError("Validation failed", errors);
    }
  }
}
