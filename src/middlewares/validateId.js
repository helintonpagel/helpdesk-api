import { AppError } from "../utils/AppError.js";

export const validateId = (req, res, next) => {
  const id = Number(req.params.id);

  if (isNaN(id) || id <= 0) {
    return next(new AppError("ID inválido. O ID deve ser um número positivo.", 400));
  }

  req.validId = id;
  next();
};
