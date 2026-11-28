import { AppError } from "./AppError.js";

export class ConflictError extends AppError {
  constructor(message = "Resource conflict", errors = []) {
    super(message, 409, errors);
  }
}
