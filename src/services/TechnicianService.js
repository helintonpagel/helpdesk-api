import { ConflictError, NotFoundError } from "../errors/index.js";
import { Technician } from "../models/Technician.js";
import { TechnicianRepository } from "../repositories/TechnicianRepository.js";

export class TechnicianService {
  constructor(repository = new TechnicianRepository()) {
    this.repository = repository;
  }

  async getAll() {
    return await this.repository.findAll();
  }

  async getById(id) {
    const technician = await this.repository.findById(id);
    if (!technician) {
      throw new NotFoundError(`Technician with id ${id} not found.`);
    }

    return technician;
  }

  async create(data) {
    const technician = Technician.create(data);

    const existingTechnician = await this.repository.findByEmail(technician.email);
    if (existingTechnician) {
      throw new ConflictError(`Technician with email ${technician.email} already exists.`);
    }

    const technicianId = await this.repository.create(technician);
    return this.getById(technicianId);
  }

  async update(id, data) {
    const technician = await this.getById(id);
    technician.update(data);

    const existingTechnician = await this.repository.findByEmail(technician.email);
    if (existingTechnician && existingTechnician.id !== id) {
      throw new ConflictError(`Technician with email ${technician.email} already exists.`);
    }

    await this.repository.update(technician);
    return this.getById(id);
  }

  async delete(id) {
    const technician = await this.getById(id);
    return this.repository.delete(technician);
  }
}
