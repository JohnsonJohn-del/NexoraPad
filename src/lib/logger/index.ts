type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogContext {
  [key: string]: unknown;
}

export const logger = {
  info(message: string, context?: LogContext): void {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[INFO] [${new Date().toISOString()}] ${message}`, context ?? '');
    }
  },

  warn(message: string, context?: LogContext): void {
    console.warn(`[WARN] [${new Date().toISOString()}] ${message}`, context ?? '');
  },

  error(message: string, error?: unknown, context?: LogContext): void {
    console.error(`[ERROR] [${new Date().toISOString()}] ${message}`, {
      error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
      context,
    });
  },

  debug(message: string, context?: LogContext): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] [${new Date().toISOString()}] ${message}`, context ?? '');
    }
  },
};
