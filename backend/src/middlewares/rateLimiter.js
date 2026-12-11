const { sendError } = require('../utils/response');

function createRateLimiter({ windowMs = 60000, maxRequests = 120 } = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfterSec));
      return sendError(res, {
        statusCode: 429,
        message: 'Too many requests. Please try again later.'
      });
    }

    return next();
  };
}

module.exports = createRateLimiter;