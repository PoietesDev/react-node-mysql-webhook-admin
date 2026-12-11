function sendSuccess(res, { statusCode = 200, message = 'OK', data = null, extra = {} } = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== null ? { data } : {}),
    ...extra
  });
}

function sendError(res, { statusCode = 500, message = 'Internal server error.', details = null } = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {})
  });
}

module.exports = {
  sendSuccess,
  sendError
};