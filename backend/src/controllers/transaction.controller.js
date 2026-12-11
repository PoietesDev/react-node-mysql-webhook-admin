const { Transaction } = require('../models');
const { sendSuccess, sendError } = require('../utils/response');

async function listTransactions(req, res, next) {
  try {
    const whereClause = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const rows = await Transaction.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });
    return sendSuccess(res, {
      message: 'Transactions retrieved.',
      data: rows
    });
  } catch (err) {
    return next(err);
  }
}

async function createTransaction(req, res, next) {
  try {
    const { referenceCode, amount, currency, notes } = req.body;
    const numericAmount = Number(amount);

    if (!referenceCode || !String(referenceCode).trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'referenceCode is required and amount must be greater than 0.'
      });
    }

    const created = await Transaction.create({
      userId: req.user.id,
      referenceCode: String(referenceCode).trim(),
      amount: numericAmount,
      currency: currency ? String(currency).trim().toUpperCase() : 'IDR',
      status: 'PENDING',
      notes: notes ? String(notes).trim() : null
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Transaction created with PENDING status.',
      data: created
    });
  } catch (err) {
    return next(err);
  }
}

async function paymentWebhookCallback(req, res, next) {
  try {
    const { referenceCode, status } = req.body;
    const normalizedStatus = String(status || '').toUpperCase();

    if (!referenceCode || !['PAID', 'FAILED'].includes(normalizedStatus)) {
      return sendError(res, {
        statusCode: 400,
        message: 'referenceCode and valid status (PAID or FAILED) are required.'
      });
    }

    const trx = await Transaction.findOne({
      where: { referenceCode: String(referenceCode).trim() }
    });

    if (!trx) {
      return sendError(res, {
        statusCode: 404,
        message: 'Transaction not found for referenceCode.'
      });
    }

    trx.status = normalizedStatus;
    await trx.save();

    return sendSuccess(res, {
      message: `Transaction updated to ${normalizedStatus}.`,
      data: trx
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listTransactions,
  createTransaction,
  paymentWebhookCallback
};