import { API_ENDPOINTS } from './endpoints';
import { apiRequest, generateIdempotencyKey } from './http';
import type {
  CreateTransactionPayload,
  Transaction,
  TransactionResult
} from '../types';

export async function fetchTransactions(): Promise<Transaction[]> {
  const res = await apiRequest<Transaction[]>(API_ENDPOINTS.transactions.list, {
    method: 'GET',
    auth: true
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function createIdempotentTransaction(
  payload: CreateTransactionPayload,
  idempotencyKey = generateIdempotencyKey('trx')
): Promise<TransactionResult> {
  const res = await apiRequest<Transaction>(API_ENDPOINTS.transactions.create, {
    method: 'POST',
    auth: true,
    headers: {
      'Idempotency-Key': idempotencyKey
    },
    body: JSON.stringify(payload)
  });

  if (!res.data) {
    throw new Error('Transaction response is empty.');
  }

  return {
    data: res.data,
    replayed: res.replayed
  };
}