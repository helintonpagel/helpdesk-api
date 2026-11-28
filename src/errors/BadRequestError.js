import { AppError } from "./AppError.js";

export class BadRequestError extends AppError {
  constructor(message = "Invalid request", errors = []) {
    super(message, 400, errors);
  }
}
