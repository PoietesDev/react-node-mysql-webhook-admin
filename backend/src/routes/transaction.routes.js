const express = require('express');
const { requireAuth } = require('../middlewares/auth.middleware');
const idempotencyMiddleware = require('../middlewares/idempotency.middleware');
const transactionController = require('../controllers/transaction.controller');

const router = express.Router();

router.use(requireAuth);
router.get('/', transactionController.listTransactions);
router.post('/', idempotencyMiddleware, transactionController.createTransaction);

module.exports = router;