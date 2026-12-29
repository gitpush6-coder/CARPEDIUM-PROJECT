import { env } from '../config/environment.js';

function normalizePhoneDigits(phone) {
  return String(phone || '').replace(/\D/g, '');
}

export function buildOwnerOrderWhatsAppMessage(order) {
  const addr = order.shippingAddress || {};
  const itemLines = (order.items || []).map((item, idx) => {
    const title = item.productSnapshot?.name || 'Product';
    const variant = [item.size, item.color].filter(Boolean).join(' / ');
    const lineTotal = Number(item.unitPrice || 0) * Number(item.quantity || 1);
    return `${idx + 1}. ${title}${variant ? ` (${variant})` : ''} × ${item.quantity} — ₹${lineTotal}`;
  });

  const addressLine = [
    addr.houseNumber,
    addr.street,
    addr.landmark,
    addr.city,
    addr.state,
    addr.pinCode ? `PIN ${addr.pinCode}` : '',
    addr.country || 'India',
  ]
    .filter(Boolean)
    .join(', ');

  return [
    'CARPE DIEM — NEW ORDER RECEIVED',
    `Order No: ${order.orderNumber}`,
    `Order ID: ${order._id}`,
    `Customer: ${addr.fullName || 'Customer'}`,
    `Phone: ${addr.phone || '—'}`,
    `Payment: ${String(order.paymentMethod || '').toUpperCase()} (${order.paymentStatus})`,
    '',
    'Items:',
    ...itemLines,
    '',
    `Total Amount: ₹${order.total}`,
    `Delivery Address: ${addressLine || '—'}`,
  ].join('\n');
}

export function isWhatsAppProviderConfigured() {
  const w = env.whatsapp || {};
  return Boolean(
    (w.cloudAccessToken && w.phoneNumberId) ||
      (w.twilioAccountSid && w.twilioAuthToken && w.twilioFrom) ||
      w.callmebotApiKey
  );
}

/**
 * Sends automatic order summary to the configured store owner WhatsApp number.
 * Fails soft (never blocks checkout) and never reports sent=true unless an actual
 * provider API HTTP request succeeded.
 */
export async function sendStoreOwnerOrderWhatsApp(order) {
  const ownerNumber = env.whatsapp?.ownerNumber || '+91 8446218623';
  const ownerDigits = normalizePhoneDigits(ownerNumber);
  const message = buildOwnerOrderWhatsAppMessage(order);
  const w = env.whatsapp || {};

  if (w.cloudAccessToken && w.phoneNumberId) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(w.phoneNumberId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${w.cloudAccessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: ownerDigits,
            type: 'text',
            text: { body: message },
          }),
        }
      );
      if (!res.ok) {
        const errBody = await res.text();
        console.error('[WhatsApp Cloud API Error]', res.status, errBody);
        return { configured: true, provider: 'meta-cloud', sent: false, recipient: ownerNumber };
      }
      const data = await res.json();
      return {
        configured: true,
        provider: 'meta-cloud',
        sent: true,
        recipient: ownerNumber,
        messageId: data?.messages?.[0]?.id || null,
      };
    } catch (err) {
      console.error('[WhatsApp Cloud API Error]', err.message);
      return { configured: true, provider: 'meta-cloud', sent: false, recipient: ownerNumber };
    }
  }

  if (w.twilioAccountSid && w.twilioAuthToken && w.twilioFrom) {
    try {
      const creds = Buffer.from(`${w.twilioAccountSid}:${w.twilioAuthToken}`).toString('base64');
      const form = new URLSearchParams({
        From: w.twilioFrom.startsWith('whatsapp:') ? w.twilioFrom : `whatsapp:${w.twilioFrom}`,
        To: `whatsapp:+${ownerDigits}`,
        Body: message,
      });
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(w.twilioAccountSid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${creds}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
        }
      );
      if (!res.ok) {
        const errBody = await res.text();
        console.error('[Twilio WhatsApp Error]', res.status, errBody);
        return { configured: true, provider: 'twilio', sent: false, recipient: ownerNumber };
      }
      const data = await res.json();
      return {
        configured: true,
        provider: 'twilio',
        sent: true,
        recipient: ownerNumber,
        messageId: data?.sid || null,
      };
    } catch (err) {
      console.error('[Twilio WhatsApp Error]', err.message);
      return { configured: true, provider: 'twilio', sent: false, recipient: ownerNumber };
    }
  }

  if (w.callmebotApiKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
        `+${ownerDigits}`
      )}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(w.callmebotApiKey)}`;
      const res = await fetch(url, { method: 'GET' });
      if (!res.ok) {
        console.error('[CallMeBot WhatsApp Error]', res.status);
        return { configured: true, provider: 'callmebot', sent: false, recipient: ownerNumber };
      }
      return { configured: true, provider: 'callmebot', sent: true, recipient: ownerNumber };
    } catch (err) {
      console.error('[CallMeBot WhatsApp Error]', err.message);
      return { configured: true, provider: 'callmebot', sent: false, recipient: ownerNumber };
    }
  }

  console.info(
    `[WhatsApp Notification Not Sent] Provider credentials missing in server/.env (target=${ownerNumber}). Prepared summary for Order ${order.orderNumber}:\n${message}`
  );
  return {
    configured: false,
    provider: null,
    sent: false,
    recipient: ownerNumber,
    reason: 'WhatsApp provider credentials are not configured in server/.env',
  };
}
