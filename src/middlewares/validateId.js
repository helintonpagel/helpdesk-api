import { BadRequestError } from "../errors/BadRequestError.js";

export function validateId(req, res, next) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new BadRequestError("Field 'id' must be a positive integer.");
  }

  req.validatedId = id;
  next();
}
