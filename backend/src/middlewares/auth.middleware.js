const { verifyAccessToken } = require('../utils/jwt');
const { sendError } = require('../utils/response');

function requireAuth(req, res, next) {
  const authHeader = req.get('authorization') || req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return sendError(res, {
      statusCode: 401,
      message: 'Unauthorized: Bearer access token is required.'
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role
    };
    return next();
  } catch (_err) {
    return sendError(res, {
      statusCode: 401,
      message: 'Unauthorized: access token invalid or expired.'
    });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, {
        statusCode: 403,
        message: 'Forbidden: insufficient role permission.'
      });
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole
};