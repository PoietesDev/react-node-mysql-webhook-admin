const express = require('express');
const hmacWebhookAuth = require('../middlewares/hmacAuth.middleware');
const idempotencyMiddleware = require('../middlewares/idempotency.middleware');
const transactionController = require('../controllers/transaction.controller');

const router = express.Router();

router.post(
  '/payment-callback',
  hmacWebhookAuth,
  idempotencyMiddleware,
  transactionController.paymentWebhookCallback
);

module.exports = router;