const ApiError = require('../utils/ApiError');

const notFound = (req, res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl.split('?')[0]}`));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;
  let errors = err.errors;

  if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body'; }
  else if (err.type === 'entity.too.large') { status = 413; message = 'Request body is too large'; }
  else if (err.name === 'CastError') { status = 400; message = 'Invalid identifier supplied'; }
  else if (err.name === 'ValidationError') {
    status = 422; message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) { status = 409; message = 'A record with these details already exists'; }

  if (status >= 500) {
    if (process.env.NODE_ENV !== 'test') console.error(err);
    message = 'Something went wrong on our side. Please try again later.';
    errors = undefined;
  }

  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
};

module.exports = { notFound, errorHandler };
