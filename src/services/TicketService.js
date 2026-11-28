import { BadRequestError, NotFoundError } from "../errors/index.js";
import { Ticket, VALID_STATUSES, VALID_PRIORITIES } from "../models/Ticket.js";
import { TicketRepository } from "../repositories/TicketRepository.js";
import { RequesterService } from "./RequesterService.js";
import { CategoryService } from "./CategoryService.js";
import { TechnicianService } from "./TechnicianService.js";

export class TicketService {
  constructor(
    repository = new TicketRepository(),
    categoryService = new CategoryService(),
    requesterService = new RequesterService(),
    technicianService = new TechnicianService(),
  ) {
    this.repository = repository;
    this.categoryService = categoryService;
    this.requesterService = requesterService;
    this.technicianService = technicianService;
  }

  async getAll(filters = {}) {
    return this.repository.findAll(this.#normalizeFilters(filters));
  }

  #normalizeFilters(filters) {
    const normalized = {};

    if (filters.status) {
      const status = String(filters.status).toUpperCase().trim();
      if (!VALID_STATUSES.includes(status)) {
        throw new BadRequestError(
          `Query parameter 'status' must be one of the following: ${VALID_STATUSES.join(", ")}`,
        );
      }
      normalized.status = status;
    }

    if (filters.priority) {
      const priority = String(filters.priority).toUpperCase().trim();
      if (!VALID_PRIORITIES.includes(priority)) {
        throw new BadRequestError(
          `Query parameter 'priority' must be one of the following: ${VALID_PRIORITIES.join(", ")}`,
        );
      }
      normalized.priority = priority;
    }

    if (filters.categoryId) {
      const categoryId = Number(filters.categoryId);
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        throw new BadRequestError("Query parameter 'category_id' must be a positive integer.");
      }
      normalized.categoryId = categoryId;
    }

    return normalized;
  }

  async getById(id) {
    const ticket = await this.repository.findById(id);
    if (!ticket) {
      throw new NotFoundError(`Ticket with id ${id} not found.`);
    }

    return ticket;
  }

  async countByStatus() {
    return this.repository.countByStatus();
  }

  async create(data) {
    const { requesterId, categoryId, title, description, priority } = data;

    const requester = requesterId ? await this.requesterService.getById(requesterId) : null;
    const category = categoryId ? await this.categoryService.getById(categoryId) : null;

    const ticket = Ticket.create({ title, description, priority, requester, category });
    const ticketId = await this.repository.create(ticket);

    return this.getById(ticketId);
  }

  async update(id, data) {
    const ticket = await this.getById(id);
    const { categoryId, requesterId, technicianId, title, description, status, priority, solution } = data;

    const category = categoryId ? await this.categoryService.getById(categoryId) : null;
    const requester = requesterId ? await this.requesterService.getById(requesterId) : null;
    const technician = technicianId ? await this.technicianService.getById(technicianId) : null;

    ticket.update({ title, description, status, priority, solution, category, requester, technician });

    await this.repository.update(ticket);
    return this.getById(id);
  }

  async delete(id) {
    const ticket = await this.getById(id);
    return this.repository.delete(ticket);
  }
}
