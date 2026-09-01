const https = require('https');
const crypto = require('crypto');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

// Thin wrapper around Razorpay's REST API using Node's built-in https module
// only - no razorpay npm package required, so this doesn't add a new
// dependency to a project whose package.json we don't have visibility into.
// Needs RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in .env (see config/env.js).

function request(path, method, body) {
  return new Promise((resolve, reject) => {
    if (!env.razorpay.keyId || !env.razorpay.keySecret) {
      return reject(new ApiError(500, 'Razorpay keys configured nahi hain.', 'RAZORPAY_NOT_CONFIGURED'));
    }

    const auth = Buffer.from(`${env.razorpay.keyId}:${env.razorpay.keySecret}`).toString('base64');
    const payload = body ? JSON.stringify(body) : null;

    const options = {
      hostname: 'api.razorpay.com',
      path,
      method,
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new ApiError(502, parsed?.error?.description || 'Razorpay request fail hua.', 'RAZORPAY_ERROR'));
          }
        } catch (err) {
          reject(new ApiError(502, 'Razorpay response parse nahi ho paya.', 'RAZORPAY_PARSE_ERROR'));
        }
      });
    });

    req.on('error', (err) => reject(new ApiError(502, `Razorpay se connect nahi ho paya: ${err.message}`, 'RAZORPAY_UNREACHABLE')));
    if (payload) req.write(payload);
    req.end();
  });
}

// amount in paise, receipt = our internal transaction id
async function createOrder(amount, currency, receipt) {
  return request('/v1/orders', 'POST', { amount, currency, receipt });
}

// Razorpay's documented signature check: HMAC-SHA256(orderId + '|' + paymentId, keySecret)
function verifySignature(orderId, paymentId, signature) {
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret || '')
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature || ''));
  } catch {
    return false;
  }
}

module.exports = { createOrder, verifySignature };
