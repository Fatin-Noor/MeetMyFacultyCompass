export function notFound(req, res) { res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` }); }
export function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(error); const status = error.status || (error.name === 'CastError' ? 400 : error.code === 11000 ? 409 : 500);
  res.status(status).json({ success: false, message: error.message || 'Internal server error.' });
}
