import { BadRequestError } from "../errors/BadRequestError.js";

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const isJsonSyntaxError = err instanceof SyntaxError && err.status === 400 && "body" in err;
  const error = isJsonSyntaxError ? new BadRequestError("Invalid JSON") : err;

  if (error.isOperational) {
    return res
      .status(error.statusCode)
      .json({ status: error.statusCode, message: error.message, ...(error.errors && { errors: error.errors }) });
  }

  console.error(`[${req.method}] ${req.originalUrl} >>`, error);

  return res.status(500).json({ status: 500, message: "Internal server error" });
};
