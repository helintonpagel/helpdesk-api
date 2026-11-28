import { BadRequestError } from "../errors/BadRequestError.js";

export function validateBody(allowedFields) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new BadRequestError("Request body must be a valid JSON object.");
    }

    const validatedBody = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        const value = req.body[field];
        validatedBody[field] = typeof value === "string" ? value.trim() : value;
      }
    }

    req.validatedBody = validatedBody;
    next();
  };
}
