import { AppError } from "../utils/AppError.js";

export const validateEmail = (req, res, next) => {
  const email = req.validBody?.email;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (email && !emailRegex.test(email)) {
    return next(new AppError("O campo 'email' deve ser um endereço de e-mail válido.", 400));
  }

  next();
};
