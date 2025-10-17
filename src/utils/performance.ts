/**
 * Performance Utilities
 *
 * Collection of utilities for measuring and optimizing application performance.
 * These tools help identify bottlenecks, measure render times, and optimize
 * component behavior.
 */

interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetric> = new Map();
  private enableLogging: boolean = __DEV__;

  /**
   * Start measuring a performance metric
   */
  start(metricName: string): void {
    this.metrics.set(metricName, {
      name: metricName,
      startTime: Date.now(),
    });
  }

  /**
   * End measuring a performance metric and log the result
   */
  end(metricName: string): number | undefined {
    const metric = this.metrics.get(metricName);
    if (!metric) {
      if (this.enableLogging) {
        console.warn(`[Performance] Metric "${metricName}" was not started`);
      }
      return undefined;
    }

    const endTime = Date.now();
    const duration = endTime - metric.startTime;

    metric.endTime = endTime;
    metric.duration = duration;

    if (this.enableLogging) {
      console.log(`[Performance] ${metricName}: ${duration}ms`);
    }

    return duration;
  }

  /**
   * Get all recorded metrics
   */
  getMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics.clear();
  }

  /**
   * Enable or disable logging
   */
  setLogging(enabled: boolean): void {
    this.enableLogging = enabled;
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * HOC for measuring component render time
 */
export function withPerformanceTracking<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string,
): React.ComponentType<P> {
  const name =
    componentName || Component.displayName || Component.name || 'Component';

  return function PerformanceTrackedComponent(props: P) {
    const metricName = `${name}_render`;
    performanceMonitor.start(metricName);

    React.useEffect(() => {
      performanceMonitor.end(metricName);
    });

    return React.createElement(Component, props);
  };
}

/**
 * Hook for measuring operation performance
 */
export function usePerformanceMetric(metricName: string): {
  start: () => void;
  end: () => number | undefined;
} {
  return {
    start: () => performanceMonitor.start(metricName),
    end: () => performanceMonitor.end(metricName),
  };
}

/**
 * Debounce function for performance optimization
 * Prevents excessive function calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for performance optimization
 * Limits function execution to once per specified time period
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number,
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Memoization helper for expensive computations
 */
export function memoize<T extends (...args: any[]) => any>(
  func: T,
  resolver?: (...args: Parameters<T>) => string,
): T {
  const cache = new Map<string, ReturnType<T>>();

  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = resolver ? resolver(...args) : JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key)!;
    }

    const result = func(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

/**
 * Check if an object's properties have changed (shallow comparison)
 * Useful for optimizing React.memo and shouldComponentUpdate
 */
export function shallowEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) {
    return true;
  }

  if (
    typeof obj1 !== 'object' ||
    obj1 === null ||
    typeof obj2 !== 'object' ||
    obj2 === null
  ) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (const key of keys1) {
    if (obj1[key] !== obj2[key]) {
      return false;
    }
  }

  return true;
}

/**
 * Batch state updates to reduce re-renders
 * Useful when multiple state updates need to happen together
 */
export function batchUpdates<T>(updates: Array<() => void>): void {
  // In React 18+, updates are automatically batched
  // This function provides explicit batching for clarity
  updates.forEach(update => update());
}

/**
 * Calculate list virtualization window size
 * Helps optimize FlatList performance
 */
export function calculateOptimalWindowSize(
  itemHeight: number,
  screenHeight: number,
): number {
  // Render items for 2.5 screens worth of content
  const itemsPerScreen = Math.ceil(screenHeight / itemHeight);
  return Math.max(3, itemsPerScreen * 2.5);
}

/**
 * Format performance metrics for logging
 */
export function formatPerformanceMetrics(metrics: PerformanceMetric[]): string {
  return metrics
    .filter(m => m.duration !== undefined)
    .map(m => `${m.name}: ${m.duration}ms`)
    .join('\n');
}

/**
 * Profile async operation execution time
 */
export async function profileAsyncOperation<T>(
  name: string,
  operation: () => Promise<T>,
): Promise<T> {
  performanceMonitor.start(name);
  try {
    const result = await operation();
    performanceMonitor.end(name);
    return result;
  } catch (error) {
    performanceMonitor.end(name);
    throw error;
  }
}

/**
 * Check if component should update (for class components)
 * Can be used as a shouldComponentUpdate implementation
 */
export function shouldComponentUpdate(
  nextProps: Record<string, any>,
  currentProps: Record<string, any>,
  nextState?: Record<string, any>,
  currentState?: Record<string, any>,
): boolean {
  const propsChanged = !shallowEqual(nextProps, currentProps);
  const stateChanged =
    nextState && currentState ? !shallowEqual(nextState, currentState) : false;

  return propsChanged || stateChanged;
}

export default {
  performanceMonitor,
  withPerformanceTracking,
  usePerformanceMetric,
  debounce,
  throttle,
  memoize,
  shallowEqual,
  batchUpdates,
  calculateOptimalWindowSize,
  formatPerformanceMetrics,
  profileAsyncOperation,
  shouldComponentUpdate,
};
