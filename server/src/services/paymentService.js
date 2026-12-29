import crypto from 'node:crypto';
import { env } from '../config/environment.js';
import { AppError } from '../utils/apiError.js';

export function isRazorpayConfigured() {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

export async function createRazorpayOrder({ amountInInr, receipt }) {
  if (!isRazorpayConfigured()) {
    throw new AppError(
      'Payment gateway is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.',
      503
    );
  }

  const credentials = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString(
    'base64'
  );

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(amountInInr * 100),
      currency: 'INR',
      receipt,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(`Payment gateway error: ${errText}`, 502);
  }

  return response.json();
}

export function verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, signature }) {
  if (!env.razorpayKeySecret || !razorpayOrderId || !razorpayPaymentId || !signature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(signature), 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature(rawBodyString, signature) {
  if (!env.razorpayWebhookSecret || !signature) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpayWebhookSecret)
    .update(rawBodyString)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(signature), 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function createRazorpayRefund({ razorpayPaymentId, amountInInr, notes = {} }) {
  if (!isRazorpayConfigured()) {
    throw new AppError(
      'Razorpay credentials are pending in server/.env. Gateway refunds require RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
      503
    );
  }
  if (!razorpayPaymentId) {
    throw new AppError('Razorpay payment ID is required to initiate a gateway refund.', 400);
  }

  const credentials = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString(
    'base64'
  );

  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}/refund`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(Number(amountInInr) * 100),
        notes,
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(`Razorpay refund error: ${errText}`, 502);
  }

  return response.json();
}
