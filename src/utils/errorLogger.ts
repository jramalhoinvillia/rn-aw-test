/**
 * Error Logger Utility
 * 
 * Centralized error logging system for the application.
 * Logs errors to console in development and can be extended to integrate
 * with crash reporting services (e.g., Sentry, Crashlytics) in production.
 */

export interface ErrorContext {
  componentStack?: string;
  type?: string;
  userId?: string;
  [key: string]: unknown;
}

/**
 * Log an error with optional context
 * 
 * @param error - The error to log
 * @param context - Additional context about the error
 */
export function logError(error: Error, context?: ErrorContext): void {
  if (__DEV__) {
    console.group('🔴 Error Logged');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    if (context) {
      console.log('Context:', context);
    }
    console.groupEnd();
  } else {
    // In production, send to crash reporting service
    // Example: Sentry.captureException(error, { contexts: { custom: context } });
    console.error('Error logged:', error.message, context);
  }
}

/**
 * Log a warning message
 * 
 * @param message - The warning message
 * @param context - Additional context about the warning
 */
export function logWarning(message: string, context?: Record<string, unknown>): void {
  if (__DEV__) {
    console.group('⚠️ Warning');
    console.warn(message);
    if (context) {
      console.log('Context:', context);
    }
    console.groupEnd();
  } else {
    console.warn(message, context);
  }
}

/**
 * Log an info message
 * 
 * @param message - The info message
 * @param context - Additional context
 */
export function logInfo(message: string, context?: Record<string, unknown>): void {
  if (__DEV__) {
    console.log('ℹ️', message, context);
  }
}

/**
 * Create an error logger for a specific component or module
 * 
 * @param moduleName - Name of the module/component
 * @returns Object with logging methods scoped to the module
 */
export function createErrorLogger(moduleName: string) {
  return {
    error: (error: Error, context?: ErrorContext) => {
      logError(error, { ...context, module: moduleName });
    },
    warning: (message: string, context?: Record<string, unknown>) => {
      logWarning(message, { ...context, module: moduleName });
    },
    info: (message: string, context?: Record<string, unknown>) => {
      logInfo(message, { ...context, module: moduleName });
    },
  };
}
