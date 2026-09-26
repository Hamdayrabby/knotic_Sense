const nodemailer = require('nodemailer');
const axios = require('axios');

const logger = require('../Utils/logger');
/**
 * Email delivery for Knotic Sense.
 *
 * Two provider options (checked in this order):
 *
 * 1) Resend (recommended) — set in .env:
 *      RESEND_API_KEY=re_xxxxxxxxxxxx
 *      EMAIL_FROM="Knotic Sense <noreply@yourdomain.com>"
 *    - Until you verify a domain at resend.com/domains, use the shared test
 *      sender "onboarding@resend.dev" — it can ONLY deliver to the email
 *      address you signed up with.
 *
 * 2) Generic SMTP (Nodemailer) — set in .env:
 *      SMTP_HOST=smtp.gmail.com         # or smtp.sendgrid.net, sandbox.smtp.mailtrap.io...
 *      SMTP_PORT=587                    # 587 TLS, 465 SSL
 *      SMTP_SECURE=false                # true only for 465
 *      SMTP_USER=you@gmail.com
 *      SMTP_PASS=your_app_password      # Gmail: App Password, not account password
 *      SMTP_FROM="Knotic Sense <you@gmail.com>"
 *
 * 3) If neither is configured, emails are mocked to the server console.
 */

// Lazy SMTP transporter (only created when actually needed)
let transporter = null;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Send an email via Resend HTTP API.
 */
const sendViaResend = async ({ to, subject, text, html }) => {
  const response = await axios.post(
    'https://api.resend.com/emails',
    {
      from: process.env.EMAIL_FROM || 'Knotic Sense <onboarding@resend.dev>',
      to: [to],
      subject,
      text,
      html: html || text,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    }
  );
  return response.data; // { id, ... }
};

// Treat unset/empty/whitespace-only keys as "not configured"
const hasResend = () => !!String(process.env.RESEND_API_KEY || '').trim();
const hasSmtp = () =>
  !!String(process.env.SMTP_HOST || '').trim() &&
  !!String(process.env.SMTP_USER || '').trim() &&
  process.env.SMTP_USER !== 'you@gmail.com';

/**
 * Send an email. Tries Resend first (if configured), then SMTP, then mocks.
 *
 * @param {object} options
 * @param {string}   options.to       - Recipient email address
 * @param {string}   options.subject  - Email subject
 * @param {string}   options.text     - Plain-text body
 * @param {string}   [options.html]   - Optional HTML body (falls back to text)
 * @returns {Promise<object>}         - Provider-specific send info object
 */
const sendMail = async ({ to, subject, text, html }) => {
  // ── 1) Resend ──
  if (hasResend()) {
    try {
      return await sendViaResend({ to, subject, text, html });
    } catch (error) {
      const detail = error.response?.data?.message || error.response?.data?.name || error.message;
      logger.warn(`[Mailer] Resend delivery failed (${detail}). Falling back to SMTP/Mock...`);
    }
  }

  // ── 2) Mock (developer/test fallback when nothing is configured) ──
  // Deliberately plain console output — it's a human-readable dev banner,
  // not a structured log event (and tests filter on it)
  if (!hasSmtp()) {
    console.log('\n==================================================');
    console.log('[MOCK EMAIL SENT]');
    console.log(`TO:      ${to}`);
    console.log(`SUBJECT: ${subject}`);
    console.log('BODY:');
    console.log(text);
    console.log('==================================================\n');
    return { messageId: `mock-msg-${Date.now()}`, response: '250 Ok: Mock Sent' };
  }

  // ── 3) SMTP ──
  const info = await getTransporter().sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html: html || text,
  });
  return info;
};

module.exports = { sendMail };
