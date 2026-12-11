const env = require('../config/env');
const { signHmacSha256, timingSafeEqualHex } = require('../utils/crypto');
const { sendError } = require('../utils/response');

function hmacWebhookAuth(req, res, next) {
  const apiKey = req.get('x-api-key') || '';
  const timestamp = req.get('x-timestamp') || '';
  const signature = req.get('x-signature') || '';

  if (!apiKey || !timingSafeEqualHex(apiKey, env.webhook.apiKey)) {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid or missing X-Api-Key.'
    });
  }

  const tsNum = Number(timestamp);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!timestamp || Number.isNaN(tsNum) || Math.abs(nowSec - tsNum) > env.webhook.maxAgeSeconds) {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid or expired X-Timestamp.'
    });
  }

  const rawBody = req.rawBody || JSON.stringify(req.body || {});
  const expectedSig = signHmacSha256(env.webhook.hmacSecret, `${timestamp}.${rawBody}`);

  if (!signature || !timingSafeEqualHex(signature, expectedSig)) {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid X-Signature.'
    });
  }

  return next();
}

module.exports = hmacWebhookAuth;