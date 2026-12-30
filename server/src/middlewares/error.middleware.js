import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";
const unavailable = [503, "Database unavailable"];
const dbErrors = {
  ENOTFOUND: unavailable,
  EAI_AGAIN: unavailable,
  ECONNREFUSED: unavailable,
  ETIMEDOUT: unavailable,
  ECONNRESET: unavailable,
  23505: [409, "Record already exists"],
  23503: [409, "Related record missing or in use"],
  23514: [422, "Invalid record"],
  "22P02": [400, "Invalid format"],
  57014: [503, "Database timeout"],
  40001: [409, "Concurrent change, please retry"],
};
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let [status, message] = dbErrors[err.cause?.code ?? err.code] ?? [
    500,
    "Internal server error",
  ];
  let errors;
  if (err instanceof ZodError) {
    status = 400;
    errors = err.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    message = [errors[0].field, errors[0].message].filter(Boolean).join(": ");
  } else if (err instanceof ApiError) {
    status = err.statusCode;
    message = err.message;
  } else if (err.type === "entity.parse.failed")
    [status, message] = [400, "Invalid JSON"];
  else if (err.status === 413) [status, message] = [413, "Body too large"];
  else if (err.status === 415)
    [status, message] = [415, "Unsupported encoding"];
  else if (err instanceof URIError) [status, message] = [400, "Invalid URI"];
  if (status >= 500)
    console.error({ requestId: req.id, status, kind: err.name });
  res
    .status(status)
    .json({ success: false, message, errors, requestId: req.id });
}
