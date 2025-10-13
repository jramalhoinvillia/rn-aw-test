/**
 * useErrorHandler Hook
 * 
 * Custom hook for handling errors in functional components and API calls.
 * Provides consistent error handling across the application.
 */

import { useState, useCallback } from 'react';
import { logError } from '../utils/errorLogger';

export interface UseErrorHandlerReturn {
  error: Error | null;
  hasError: boolean;
  handleError: (error: Error, context?: Record<string, unknown>) => void;
  clearError: () => void;
  resetError: () => void;
}

/**
 * Hook for handling errors in components and async operations
 * 
 * @param onError - Optional callback when error occurs
 * @returns Error handling utilities
 * 
 * @example
 * ```tsx
 * const { error, handleError, clearError } = useErrorHandler();
 * 
 * const fetchData = async () => {
 *   try {
 *     const data = await api.getData();
 *     setData(data);
 *   } catch (err) {
 *     handleError(err as Error, { operation: 'fetchData' });
 *   }
 * };
 * ```
 */
export function useErrorHandler(
  onError?: (error: Error) => void
): UseErrorHandlerReturn {
  const [error, setError] = useState<Error | null>(null);

  const handleError = useCallback(
    (err: Error, context?: Record<string, unknown>) => {
      // Log the error
      logError(err, context);

      // Set error state
      setError(err);

      // Call custom error handler if provided
      if (onError) {
        onError(err);
      }
    },
    [onError]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    hasError: error !== null,
    handleError,
    clearError,
    resetError: clearError, // Alias for consistency with ErrorBoundary
  };
}

/**
 * Hook for wrapping async operations with error handling
 * 
 * @returns Wrapper function and error state
 * 
 * @example
 * ```tsx
 * const { execute, error, isLoading } = useAsyncErrorHandler();
 * 
 * const handleSubmit = () => {
 *   execute(async () => {
 *     await api.submitData(data);
 *   });
 * };
 * ```
 */
export function useAsyncErrorHandler() {
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const execute = useCallback(
    async <T,>(
      asyncFn: () => Promise<T>,
      options?: {
        onSuccess?: (result: T) => void;
        onError?: (error: Error) => void;
        context?: Record<string, unknown>;
      }
    ): Promise<T | undefined> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await asyncFn();
        
        if (options?.onSuccess) {
          options.onSuccess(result);
        }

        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        
        // Log error
        logError(error, options?.context);
        
        // Set error state
        setError(error);

        // Call custom error handler
        if (options?.onError) {
          options.onError(error);
        }

        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    execute,
    error,
    isLoading,
    hasError: error !== null,
    clearError,
  };
}
