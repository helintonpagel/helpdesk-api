import { AppError } from "../utils/AppError.js";

export const validateBody = (requiredFields) => {
  return (req, res, next) => {
    const validBody = {};
    for (const [field, label] of Object.entries(requiredFields)) {
      const value = req.body[field];

      if (!value || typeof value !== "string" || value.trim() === "") {
        return next(new AppError(`O campo '${label}' é obrigatório e não pode estar vazio.`, 400));
      }

      validBody[field] = value.trim();
    }
    req.validBody = validBody;
    next();
  };
};
