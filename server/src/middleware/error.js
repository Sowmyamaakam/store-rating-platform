export function routeNotFound(req, res) {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found` });
}

export function apiErrorHandler(error, _req, res, _next) {
  if (error.code === "23505") {
    return res.status(409).json({ message: "That email is already in use" });
  }
  if (error.code === "23503") {
    return res.status(400).json({ message: "Referenced record does not exist" });
  }

  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({
    message: status === 500 ? "An unexpected server error occurred" : error.message,
    ...(error.details ? { errors: error.details } : {}),
  });
}
