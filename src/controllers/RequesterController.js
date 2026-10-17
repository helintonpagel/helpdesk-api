import { RequesterService } from "../services/RequesterService.js";

export class RequesterController {
  constructor(service = new RequesterService()) {
    this.service = service;
  }

  getAll = async (req, res, next) => {
    try {
      const requesters = await this.service.getAll();
      return res.status(200).json(requesters);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req, res, next) => {
    try {
      const requester = await this.service.getById(req.validId);
      return res.status(200).json(requester);
    } catch (error) {
      next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      const requester = await this.service.create(req.validBody);
      return res.status(201).json(requester);
    } catch (error) {
      next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      const requester = await this.service.update(req.validId, req.validBody);
      return res.status(200).json(requester);
    } catch (error) {
      next(error);
    }
  };

  delete = async (req, res, next) => {
    try {
      await this.service.delete(req.validId);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
