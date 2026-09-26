/**
 * Branded HTML email templates for Knotic Sense.
 *
 * Design language mirrors the app: near-monochrome, hairline borders,
 * ink-colored primary button, generous whitespace. Table-based layout
 * for maximum email-client compatibility.
 */

const COLORS = {
  bg: '#f4f4f5',
  card: '#ffffff',
  border: '#e4e4e7',
  text: '#18181b',
  muted: '#71717a',
  buttonBg: '#18181b',
  buttonText: '#ffffff',
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Shared email shell — header with logo, content slot, footer.
 */
const layout = ({ heading, bodyHtml, footerNote }) => {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Knotic Sense</title>
</head>
<body style="margin:0;padding:0;background-color:${COLORS.bg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${COLORS.bg};">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:28px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <span style="display:inline-block;width:26px;height:26px;background-color:${COLORS.buttonBg};color:${COLORS.buttonText};border-radius:6px;text-align:center;line-height:26px;font-size:14px;font-weight:700;">K</span>
                  </td>
                  <td style="padding-left:10px;font-size:16px;font-weight:600;color:${COLORS.text};letter-spacing:-0.02em;">Knotic&nbsp;Sense</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color:${COLORS.card};border:1px solid ${COLORS.border};border-radius:12px;padding:36px 36px 32px;">
              <h1 style="margin:0 0 8px;font-size:19px;font-weight:600;color:${COLORS.text};letter-spacing:-0.02em;">${heading}</h1>
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="margin:0;font-size:12px;color:${COLORS.muted};line-height:18px;">
                ${footerNote ? footerNote + '<br />' : ''}
                &copy; ${year} Knotic Sense
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

/**
 * Password reset email.
 *
 * @param {object} options
 * @param {string} options.name      - Recipient's first name
 * @param {string} options.resetUrl  - Absolute URL to the reset-password page
 * @param {number} [options.expiresInMinutes=15]
 * @returns {{ subject: string, html: string, text: string }}
 */
const resetPasswordEmail = ({ name, resetUrl, expiresInMinutes = 15 }) => {
  const firstName = escapeHtml((name || 'there').split(' ')[0]);
  const safeUrl = escapeHtml(resetUrl);

  const bodyHtml = `
    <p style="margin:0 0 20px;font-size:14px;color:${COLORS.muted};line-height:22px;">
      Hi ${firstName}, we received a request to reset your password.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 24px;">
      <tr>
        <td align="center">
          <a href="${safeUrl}"
             style="display:inline-block;background-color:${COLORS.buttonBg};color:${COLORS.buttonText};text-decoration:none;font-size:14px;font-weight:500;padding:11px 24px;border-radius:8px;">
            Reset password
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 6px;font-size:13px;color:${COLORS.muted};line-height:20px;">
      Or paste this link into your browser:
    </p>
    <p style="margin:0 0 20px;font-size:12px;color:${COLORS.muted};word-break:break-all;">
      <a href="${safeUrl}" style="color:${COLORS.text};">${safeUrl}</a>
    </p>
    <div style="border-top:1px solid ${COLORS.border};padding-top:16px;">
      <p style="margin:0;font-size:13px;color:${COLORS.muted};line-height:20px;">
        This link expires in <span style="color:${COLORS.text};font-weight:500;">${expiresInMinutes} minutes</span> and can be used only once.
        If you didn't request a reset, you can safely ignore this email — your password won't change.
      </p>
    </div>`;

  const text = `Hi ${firstName},

We received a request to reset your Knotic Sense password.

Open this link to choose a new password (expires in ${expiresInMinutes} minutes):
${resetUrl}

If you didn't request this, you can safely ignore this email.

— The Knotic Sense team`;

  return {
    subject: 'Reset your Knotic Sense password',
    html: layout({
      heading: 'Reset your password',
      bodyHtml,
      footerNote: 'You are receiving this because a password reset was requested.',
    }),
    text,
  };
};

/**
 * Generic notification email (for admin messages etc.).
 *
 * @param {object} options
 * @param {string} options.subject - Email subject
 * @param {string} options.heading - Card heading (defaults to subject)
 * @param {string} options.message - Plain-text message (paragraphs separated by \n\n)
 * @returns {{ subject: string, html: string, text: string }}
 */
const notificationEmail = ({ subject, heading, message }) => {
  const paragraphs = String(message || '')
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-size:14px;color:${COLORS.muted};line-height:22px;">${escapeHtml(p).replace(/\n/g, '<br />')}</p>`
    )
    .join('');

  return {
    subject,
    html: layout({
      heading: escapeHtml(heading || subject),
      bodyHtml: paragraphs,
      footerNote: null,
    }),
    text: message,
  };
};

/**
 * Email verification email.
 *
 * @param {object} options
 * @param {string} options.name      - Recipient's name
 * @param {string} options.verifyUrl - Absolute URL to the verify-email page
 * @param {number} [options.expiresInHours=24]
 * @returns {{ subject: string, html: string, text: string }}
 */
const verificationEmail = ({ name, verifyUrl, expiresInHours = 24 }) => {
  const firstName = escapeHtml((name || 'there').split(' ')[0]);
  const safeUrl = escapeHtml(verifyUrl);

  const bodyHtml = `
    <p style="margin:0 0 20px;font-size:14px;color:${COLORS.muted};line-height:22px;">
      Hi ${firstName}, welcome to Knotic Sense. Please confirm your email address to finish setting up your account.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 24px;">
      <tr>
        <td align="center">
          <a href="${safeUrl}"
             style="display:inline-block;background-color:${COLORS.buttonBg};color:${COLORS.buttonText};text-decoration:none;font-size:14px;font-weight:500;padding:11px 24px;border-radius:8px;">
            Verify email
          </a>
        </td>
      </tr>
    </table>
    <div style="border-top:1px solid ${COLORS.border};padding-top:16px;">
      <p style="margin:0;font-size:13px;color:${COLORS.muted};line-height:20px;">
        This link expires in <span style="color:${COLORS.text};font-weight:500;">${expiresInHours} hours</span>.
        If you didn't create an account, you can safely ignore this email.
      </p>
    </div>`;

  const text = `Hi ${firstName},

Welcome to Knotic Sense! Confirm your email address to finish setting up your account:

${verifyUrl}

This link expires in ${expiresInHours} hours. If you didn't create an account, you can safely ignore this email.

— The Knotic Sense team`;

  return {
    subject: 'Verify your email — Knotic Sense',
    html: layout({
      heading: 'Confirm your email',
      bodyHtml,
      footerNote: 'You are receiving this because an account was created with this address.',
    }),
    text,
  };
};

module.exports = { resetPasswordEmail, verificationEmail, notificationEmail };
