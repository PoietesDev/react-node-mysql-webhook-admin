const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const createRateLimiter = require('./middlewares/rateLimiter');
const apiV1Routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(createRateLimiter({ windowMs: 60000, maxRequests: 120 }));

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    }
  })
);

app.use('/api/v1', apiV1Routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;