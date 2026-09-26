const pino = require('pino');

/**
 * Structured logger.
 *
 *  - Development: pretty-printed, human-readable lines (pino-pretty)
 *  - Production:  single-line JSON per event — ready for Logtail/Datadog/
 *                 CloudWatch ingestion without extra plumbing
 *
 * Usage conventions:
 *   logger.error({ err: error, jobId }, 'Failed to analyze job')   // err key → full stack serialized
 *   logger.info({ userId }, 'User registered')
 *   logger.warn('SMTP not configured — emails will be mocked')
 *
 * Levels: trace < debug < info < warn < error < fatal
 * LOG_LEVEL env var overrides (default: info, debug in development).
 */

const isDev = process.env.NODE_ENV !== 'production';

const logger = pino({
  level: process.env.LOG_LEVEL || (isDev ? 'debug' : 'info'),
  ...(isDev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname,service',
          },
        },
      }
    : {}),
  base: { service: 'knotic-api' }, // attached to every line in production JSON
  redact: {
    // Never log credentials, even accidentally
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'password',
      'newPassword',
      'currentPassword',
      '*.password',
      '*.newPassword',
      '*.currentPassword',
    ],
    censor: '[REDACTED]',
  },
});

module.exports = logger;
