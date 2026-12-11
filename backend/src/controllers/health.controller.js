const { sequelize } = require('../models');
const { sendSuccess, sendError } = require('../utils/response');

async function healthCheck(_req, res) {
  try {
    await sequelize.authenticate();
    return sendSuccess(res, {
      message: 'Service and MySQL database are healthy.',
      extra: {
        status: 'ok',
        uptimeSec: Math.floor(process.uptime())
      }
    });
  } catch (_err) {
    return sendError(res, {
      statusCode: 503,
      message: 'Database connection unavailable.'
    });
  }
}

module.exports = {
  healthCheck
};