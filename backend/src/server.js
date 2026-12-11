const env = require('./config/env');
const { sequelize } = require('./models');
const app = require('./app');

let server;

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('[DB] Connected & models synchronized.');

    server = app.listen(env.port, () => {
      console.log(`[SERVER] Running at http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`[SERVER] Received ${signal}. Closing gracefully...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await sequelize.close();
    console.log('[DB] Connection closed.');
    process.exit(0);
  } catch (err) {
    console.error('[SERVER] Shutdown error:', err);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();