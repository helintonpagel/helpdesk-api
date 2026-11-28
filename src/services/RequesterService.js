import { ConflictError, NotFoundError } from "../errors/index.js";
import { Requester } from "../models/Requester.js";
import { RequesterRepository } from "../repositories/RequesterRepository.js";

export class RequesterService {
  constructor(repository = new RequesterRepository()) {
    this.repository = repository;
  }

  async getAll() {
    return await this.repository.findAll();
  }

  async getById(id) {
    const requester = await this.repository.findById(id);
    if (!requester) {
      throw new NotFoundError(`Requester with id ${id} not found.`);
    }

    return requester;
  }

  async create(data) {
    const requester = Requester.create(data);

    const existingRequester = await this.repository.findByEmail(requester.email);
    if (existingRequester) {
      throw new ConflictError(`Requester with email ${requester.email} already exists.`);
    }

    const requesterId = await this.repository.create(requester);
    return this.getById(requesterId);
  }

  async update(id, data) {
    const requester = await this.getById(id);
    requester.update(data);

    const existingRequester = await this.repository.findByEmail(requester.email);
    if (existingRequester && existingRequester.id !== id) {
      throw new ConflictError(`Requester with email ${requester.email} already exists.`);
    }

    await this.repository.update(requester);
    return this.getById(id);
  }

  async delete(id) {
    const requester = await this.getById(id);
    return this.repository.delete(requester);
  }
}
