/**
 * @module logger
 * @description Lightweight logger utility for CarbonIQ.
 * In production builds (import.meta.env.PROD), all logging is silenced.
 * In development, messages are forwarded to the native console.
 *
 * Usage:
 *   import logger from '../utils/logger';
 *   logger.warn('storage quota exceeded', error);
 *   logger.error('network failure', error);
 */

const IS_DEV = typeof import.meta !== 'undefined' && import.meta.env && !import.meta.env.PROD;

const noop = () => {};

const logger = {
  /** Log informational messages (dev only). */
  info:  IS_DEV ? (...args) => console.info('[CarbonIQ]', ...args)  : noop,  // eslint-disable-line no-console
  /** Log warnings (dev only). */
  warn:  IS_DEV ? (...args) => console.warn('[CarbonIQ]', ...args)  : noop,  // eslint-disable-line no-console
  /** Log errors (dev only). */
  error: IS_DEV ? (...args) => console.error('[CarbonIQ]', ...args) : noop,  // eslint-disable-line no-console
};

export default logger;
