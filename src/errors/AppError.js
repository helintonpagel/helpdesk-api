export class AppError extends Error {
  constructor(message, statusCode, errors = []) {
    super(message);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true;

    if (errors.length > 0) {
      this.errors = errors;
    }

    Error.captureStackTrace(this, this.constructor);
  }
}
