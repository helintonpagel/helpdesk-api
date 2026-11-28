import { AppError } from "./AppError.js";

export class NotFoundError extends AppError {
  constructor(message = "Resource not found", errors = []) {
    super(message, 404, errors);
  }
}
