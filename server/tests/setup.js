/**
 * Global test setup.
 *
 * Runs BEFORE any test file is loaded, so every env var is locked down
 * before app.js / controllers are imported:
 *
 *  - No real database  → tests set MONGO_URI to mongodb-memory-server
 *  - No real emails    → no Resend/SMTP config → mailer falls back to console mock
 *  - No real scheduler → ENABLE_SCHEDULER=false
 *  - No .env loading   → index.js (which loads dotenv) is never imported;
 *                        everything comes from this file + dynamic imports
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-do-not-use-in-production';
process.env.JWT_EXPIRES_IN = '1h';

// Email: force the console-mock path of the provider chain
process.env.RESEND_API_KEY = '';
process.env.SMTP_HOST = '';
process.env.SMTP_USER = '';
process.env.SMTP_PASS = '';

// Scheduler: never run cron jobs during tests
process.env.ENABLE_SCHEDULER = 'false';

// Rate limits: effectively disabled so tests can hammer endpoints
process.env.GLOBAL_RATE_LIMIT_MAX = '100000';
process.env.AUTH_RATE_LIMIT_MAX = '100000';
process.env.AI_RATE_LIMIT_MAX = '100000';

// Quiet down expected mock-email noise in test output
const originalLog = console.log;
console.log = (...args) => {
  const first = String(args[0] ?? '');
  if (first.includes('[MOCK EMAIL SENT]') || first.includes('MongoDB Connected')) return;
  originalLog(...args);
};
