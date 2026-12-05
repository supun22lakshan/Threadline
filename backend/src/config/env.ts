import dotenv from 'dotenv';

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optionalEnv(key: string, fallback: string): string {
  return process.env[key]?.trim() || fallback;
}

const nodeEnv = optionalEnv('NODE_ENV', 'development');
const isProduction = nodeEnv === 'production';
const clientUrls = optionalEnv('CLIENT_URL', 'http://localhost:4200')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

const jwtSecret = requireEnv('JWT_SECRET');
if (isProduction && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must contain at least 32 characters in production');
}

const payhereMode = optionalEnv('PAYHERE_MODE', 'sandbox');
if (payhereMode !== 'sandbox' && payhereMode !== 'live') {
  throw new Error('PAYHERE_MODE must be either sandbox or live');
}

if (isProduction && clientUrls.some((url) => url.startsWith('http://localhost'))) {
  throw new Error('CLIENT_URL must contain deployed frontend origin(s) in production');
}

export const env = {
  port: Number.parseInt(optionalEnv('PORT', '5000'), 10),
  nodeEnv,
  mongodbUri: requireEnv('MONGODB_URI'),
  clientUrls,
  jwtSecret,
  // Kept as optional configuration while the payment integration is disabled.
  // The payment routes are not mounted until a real merchant setup is completed.
  payhere: {
    mode: payhereMode,
    merchantId: optionalEnv('PAYHERE_MERCHANT_ID', ''),
    merchantSecret: optionalEnv('PAYHERE_MERCHANT_SECRET', ''),
    currency: optionalEnv('PAYHERE_CURRENCY', 'LKR'),
    checkoutUrl: payhereMode === 'live'
      ? 'https://www.payhere.lk/pay/checkout'
      : 'https://sandbox.payhere.lk/pay/checkout',
    returnUrl: optionalEnv('PAYHERE_RETURN_URL', ''),
    cancelUrl: optionalEnv('PAYHERE_CANCEL_URL', ''),
    notifyUrl: optionalEnv('PAYHERE_NOTIFY_URL', ''),
  },
} as const;
