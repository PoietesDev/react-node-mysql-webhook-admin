import { API_ENDPOINTS } from './endpoints';
import { apiRequest, generateIdempotencyKey } from './http';
import type {
  Transaction,
  WebhookCallbackPayload,
  WebhookCallbackResult
} from '../types';

const WEBHOOK_API_KEY =
  import.meta.env.VITE_WEBHOOK_API_KEY || 'pk_live_demo_webhook_key';

const WEBHOOK_HMAC_SECRET =
  import.meta.env.VITE_WEBHOOK_HMAC_SECRET || 'whsec_super_secret_hmac_signing_key';

export async function computeHmacSha256Hex(
  secret: string,
  message: string
): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function simulatePaymentWebhook(
  payload: WebhookCallbackPayload,
  options?: {
    apiKey?: string;
    hmacSecret?: string;
    idempotencyKey?: string;
  }
): Promise<WebhookCallbackResult> {
  const apiKey = options?.apiKey?.trim() || WEBHOOK_API_KEY;
  const secret = options?.hmacSecret?.trim() || WEBHOOK_HMAC_SECRET;
  const idempotencyKey = options?.idempotencyKey?.trim() || generateIdempotencyKey('wh');

  const rawBody = JSON.stringify({
    referenceCode: payload.referenceCode.trim(),
    status: payload.status
  });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = await computeHmacSha256Hex(secret, `${timestamp}.${rawBody}`);

  const res = await apiRequest<Transaction>(API_ENDPOINTS.webhooks.paymentCallback, {
    method: 'POST',
    auth: false,
    headers: {
      'X-Api-Key': apiKey,
      'X-Timestamp': timestamp,
      'X-Signature': signature,
      'Idempotency-Key': idempotencyKey
    },
    body: rawBody
  });

  if (!res.data) {
    throw new Error('Webhook callback response is empty.');
  }

  return {
    data: res.data,
    replayed: res.replayed,
    timestamp,
    signature,
    idempotencyKey
  };
}