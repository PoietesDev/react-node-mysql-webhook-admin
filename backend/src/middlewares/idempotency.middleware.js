const { IdempotencyRecord } = require('../models');
const { sha256 } = require('../utils/crypto');
const { sendError } = require('../utils/response');

async function idempotencyMiddleware(req, res, next) {
  const key = (req.get('idempotency-key') || '').trim();
  if (!key) {
    return sendError(res, {
      statusCode: 400,
      message: 'Idempotency-Key header is required.'
    });
  }

  const requestPayload = {
    method: req.method,
    path: req.originalUrl,
    body: req.body || {}
  };
  const requestHash = sha256(JSON.stringify(requestPayload));

  try {
    const existing = await IdempotencyRecord.findOne({ where: { idempotencyKey: key } });

    if (existing) {
      if (existing.requestHash !== requestHash) {
        return sendError(res, {
          statusCode: 409,
          message: 'Idempotency-Key reuse detected with different request payload.'
        });
      }

      res.set('X-Idempotent-Replay', 'true');
      return res.status(existing.statusCode).json(JSON.parse(existing.responseBody));
    }

    const originalJson = res.json.bind(res);
    res.json = (payload) => {
      if (res.statusCode >= 200 && res.statusCode < 500) {
        IdempotencyRecord.create({
          idempotencyKey: key,
          requestHash,
          statusCode: res.statusCode,
          responseBody: JSON.stringify(payload)
        }).catch(() => {});
      }
      return originalJson(payload);
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = idempotencyMiddleware;