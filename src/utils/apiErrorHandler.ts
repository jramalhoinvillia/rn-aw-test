/**
 * API Error Handler Utility
 * 
 * Provides utilities for handling API errors, including retry logic,
 * network error detection, and user-friendly error messages.
 */

import { logError, logWarning } from './errorLogger';

export interface RetryOptions {
  maxRetries?: number;
  retryDelay?: number;
  exponentialBackoff?: boolean;
  shouldRetry?: (error: Error, attempt: number) => boolean;
}

export interface ApiErrorDetails {
  status?: number;
  statusText?: string;
  url?: string;
  method?: string;
  isNetworkError?: boolean;
  isTimeout?: boolean;
}

/**
 * Custom API Error class with additional context
 */
export class ApiError extends Error {
  public status?: number;
  public statusText?: string;
  public url?: string;
  public method?: string;
  public isNetworkError: boolean;
  public isTimeout: boolean;

  constructor(message: string, details?: ApiErrorDetails) {
    super(message);
    this.name = 'ApiError';
    this.status = details?.status;
    this.statusText = details?.statusText;
    this.url = details?.url;
    this.method = details?.method;
    this.isNetworkError = details?.isNetworkError ?? false;
    this.isTimeout = details?.isTimeout ?? false;
  }
}

/**
 * Default retry condition - retry on network errors and 5xx status codes
 */
const defaultShouldRetry = (error: Error, attempt: number): boolean => {
  if (attempt >= 3) return false;

  if (error instanceof ApiError) {
    // Retry on network errors
    if (error.isNetworkError || error.isTimeout) return true;
    
    // Retry on server errors (5xx)
    if (error.status && error.status >= 500) return true;
    
    // Don't retry on client errors (4xx)
    return false;
  }

  // Retry on generic errors
  return true;
};

/**
 * Calculate delay with optional exponential backoff
 */
const calculateDelay = (
  attempt: number,
  baseDelay: number,
  exponentialBackoff: boolean
): number => {
  if (exponentialBackoff) {
    return baseDelay * Math.pow(2, attempt - 1);
  }
  return baseDelay;
};

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Retry an async operation with configurable options
 * 
 * @param fn - The async function to retry
 * @param options - Retry configuration options
 * @returns Promise resolving to the function result
 * 
 * @example
 * ```typescript
 * const data = await retryAsync(
 *   () => fetch('https://api.example.com/data'),
 *   { maxRetries: 3, retryDelay: 1000, exponentialBackoff: true }
 * );
 * ```
 */
export async function retryAsync<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    exponentialBackoff = true,
    shouldRetry = defaultShouldRetry,
  } = options;

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Check if we should retry
      if (attempt < maxRetries && shouldRetry(lastError, attempt)) {
        const delay = calculateDelay(attempt, retryDelay, exponentialBackoff);
        
        logWarning(`Retry attempt ${attempt} after ${delay}ms`, {
          error: lastError.message,
          attempt,
          maxRetries,
        });

        await sleep(delay);
        continue;
      }

      // Don't retry, throw the error
      break;
    }
  }

  // All retries exhausted, log and throw
  logError(lastError!, { maxRetries, context: 'retryAsync' });
  throw lastError;
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.isNetworkError;
  }

  const errorMessage = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  
  return (
    errorMessage.includes('network') ||
    errorMessage.includes('fetch') ||
    errorMessage.includes('connection') ||
    errorMessage.includes('offline')
  );
}

/**
 * Check if error is a timeout error
 */
export function isTimeoutError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.isTimeout;
  }

  const errorMessage = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  
  return errorMessage.includes('timeout') || errorMessage.includes('timed out');
}

/**
 * Get user-friendly error message from API error
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return 'Network connection error. Please check your internet connection and try again.';
    }
    
    if (error.isTimeout) {
      return 'The request took too long. Please try again.';
    }
    
    if (error.status === 404) {
      return 'The requested resource was not found.';
    }
    
    if (error.status === 429) {
      return 'Too many requests. Please wait a moment and try again.';
    }
    
    if (error.status && error.status >= 500) {
      return 'Server error. Please try again later.';
    }
    
    return error.message;
  }

  if (error instanceof Error) {
    if (isNetworkError(error)) {
      return 'Network connection error. Please check your internet connection and try again.';
    }
    
    if (isTimeoutError(error)) {
      return 'The request took too long. Please try again.';
    }
    
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
}

/**
 * Wrap fetch with better error handling
 * 
 * @param url - URL to fetch
 * @param options - Fetch options
 * @returns Promise resolving to Response
 * 
 * @example
 * ```typescript
 * const response = await fetchWithErrorHandling('https://api.example.com/data');
 * const data = await response.json();
 * ```
 */
export async function fetchWithErrorHandling(
  url: string,
  options?: RequestInit
): Promise<Response> {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new ApiError(`HTTP error! status: ${response.status}`, {
        status: response.status,
        statusText: response.statusText,
        url,
        method: options?.method || 'GET',
        isNetworkError: false,
        isTimeout: false,
      });
    }

    return response;
  } catch (error) {
    // Network or fetch error
    if (error instanceof TypeError) {
      throw new ApiError('Network request failed', {
        url,
        method: options?.method || 'GET',
        isNetworkError: true,
        isTimeout: false,
      });
    }

    // Re-throw ApiError as-is
    if (error instanceof ApiError) {
      throw error;
    }

    // Wrap other errors
    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error occurred',
      {
        url,
        method: options?.method || 'GET',
        isNetworkError: false,
        isTimeout: false,
      }
    );
  }
}
