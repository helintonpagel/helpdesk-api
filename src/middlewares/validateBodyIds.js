import { BadRequestError } from "../errors/BadRequestError.js";

export function validateBodyIds(allowedFields) {
  return (req, res, next) => {
    const errors = [];

    for (const field of allowedFields) {
      const value = req.validatedBody?.[field];
      if (value === undefined || value === null) {
        continue;
      }

      if (typeof value === "boolean" || (typeof value === "string" && value.trim() === "")) {
        errors.push({ field, message: `Field ${field} must be a positive integer.` });
        continue;
      }

      const numericId = Number(value);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        errors.push({ field, message: `Field ${field} must be a positive integer.` });
      } else {
        req.validatedBody[field] = numericId;
      }
    }

    if (errors.length > 0) {
      throw new BadRequestError("Validation failed.", errors);
    }

    next();
  };
}
