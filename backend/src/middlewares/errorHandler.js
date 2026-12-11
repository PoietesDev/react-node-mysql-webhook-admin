const env = require('../config/env');
const { sendError } = require('../utils/response');

function notFoundHandler(_req, res) {
  return sendError(res, {
    statusCode: 404,
    message: 'Route not found.'
  });
}

function errorHandler(err, _req, res, _next) {
  if (env.nodeEnv !== 'production') {
    console.error(err);
  }

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return sendError(res, {
      statusCode: 400,
      message: err.errors?.[0]?.message || 'Database validation error.'
    });
  }

  const statusCode = Number(err.statusCode || 500);
  return sendError(res, {
    statusCode,
    message: statusCode >= 500 ? 'Internal server error.' : err.message
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};