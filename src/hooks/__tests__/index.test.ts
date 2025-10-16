/**
 * Comprehensive test suite for custom hooks
 * Tests all hooks in src/hooks/index.ts
 */

import { renderHook, act, waitFor } from '@testing-library/react-native';
import { Keyboard, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useKeyboard,
  useAppState,
  useDebounce,
  usePrevious,
  useAsyncOperation,
  useCountdown,
  useAsyncStorage,
} from '../index';

// Mock React Native modules
jest.mock('react-native', () => ({
  Keyboard: {
    addListener: jest.fn(),
  },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(),
  },
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

describe('Custom Hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  /**
   * useKeyboard Tests
   */
  describe('useKeyboard', () => {
    it('should initialize with keyboard hidden', () => {
      const { result } = renderHook(() => useKeyboard());

      expect(result.current.isKeyboardVisible).toBe(false);
      expect(result.current.keyboardHeight).toBe(0);
    });

    it('should show keyboard when keyboardDidShow event is triggered', () => {
      const mockRemove = jest.fn();
      let keyboardDidShowHandler: ((event: any) => void) | null = null;

      (Keyboard.addListener as jest.Mock).mockImplementation(
        (event, handler) => {
          if (event === 'keyboardDidShow') {
            keyboardDidShowHandler = handler;
          }
          return { remove: mockRemove };
        },
      );

      const { result } = renderHook(() => useKeyboard());

      // Trigger keyboard show event
      act(() => {
        keyboardDidShowHandler?.({
          endCoordinates: {
            height: 350,
          },
        });
      });

      expect(result.current.isKeyboardVisible).toBe(true);
      expect(result.current.keyboardHeight).toBe(350);
    });

    it('should hide keyboard when keyboardDidHide event is triggered', () => {
      const mockRemove = jest.fn();
      let keyboardDidShowHandler: ((event: any) => void) | null = null;
      let keyboardDidHideHandler: (() => void) | null = null;

      (Keyboard.addListener as jest.Mock).mockImplementation(
        (event, handler) => {
          if (event === 'keyboardDidShow') {
            keyboardDidShowHandler = handler;
          } else if (event === 'keyboardDidHide') {
            keyboardDidHideHandler = handler;
          }
          return { remove: mockRemove };
        },
      );

      const { result } = renderHook(() => useKeyboard());

      // Show keyboard first
      act(() => {
        keyboardDidShowHandler?.({
          endCoordinates: {
            height: 350,
          },
        });
      });

      expect(result.current.isKeyboardVisible).toBe(true);

      // Hide keyboard
      act(() => {
        keyboardDidHideHandler?.();
      });

      expect(result.current.isKeyboardVisible).toBe(false);
      expect(result.current.keyboardHeight).toBe(0);
    });

    it('should cleanup listeners on unmount', () => {
      const mockRemove = jest.fn();

      (Keyboard.addListener as jest.Mock).mockReturnValue({
        remove: mockRemove,
      });

      const { unmount } = renderHook(() => useKeyboard());

      unmount();

      expect(mockRemove).toHaveBeenCalledTimes(2); // Two listeners (show and hide)
    });
  });

  /**
   * useAppState Tests
   */
  describe('useAppState', () => {
    it('should initialize with current app state', () => {
      const { result } = renderHook(() => useAppState());

      expect(result.current).toBe('active');
    });

    it('should update app state when it changes', () => {
      const mockRemove = jest.fn();
      let appStateChangeHandler: ((nextAppState: any) => void) | null = null;

      (AppState.addEventListener as jest.Mock).mockImplementation(
        (event, handler) => {
          appStateChangeHandler = handler;
          return { remove: mockRemove };
        },
      );

      const { result } = renderHook(() => useAppState());

      // Change to background
      act(() => {
        appStateChangeHandler?.('background');
      });

      expect(result.current).toBe('background');

      // Change to inactive
      act(() => {
        appStateChangeHandler?.('inactive');
      });

      expect(result.current).toBe('inactive');

      // Change back to active
      act(() => {
        appStateChangeHandler?.('active');
      });

      expect(result.current).toBe('active');
    });

    it('should cleanup listener on unmount', () => {
      const mockRemove = jest.fn();

      (AppState.addEventListener as jest.Mock).mockReturnValue({
        remove: mockRemove,
      });

      const { unmount } = renderHook(() => useAppState());

      unmount();

      expect(mockRemove).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * useDebounce Tests
   */
  describe('useDebounce', () => {
    it('should return initial value immediately', () => {
      const { result } = renderHook(() => useDebounce('initial', 500));

      expect(result.current).toBe('initial');
    });

    it('should debounce value changes', () => {
      const { result, rerender } = renderHook(
        ({ value, delay }) => useDebounce(value, delay),
        {
          initialProps: { value: 'initial', delay: 500 },
        },
      );

      expect(result.current).toBe('initial');

      // Change value
      rerender({ value: 'updated', delay: 500 });

      // Value should not update immediately
      expect(result.current).toBe('initial');

      // Fast-forward time by 499ms (before delay completes)
      act(() => {
        jest.advanceTimersByTime(499);
      });

      expect(result.current).toBe('initial');

      // Fast-forward remaining time
      act(() => {
        jest.advanceTimersByTime(1);
      });

      expect(result.current).toBe('updated');
    });

    it('should reset timer on rapid value changes', () => {
      const { result, rerender } = renderHook(
        ({ value, delay }) => useDebounce(value, delay),
        {
          initialProps: { value: 'value1', delay: 500 },
        },
      );

      rerender({ value: 'value2', delay: 500 });

      act(() => {
        jest.advanceTimersByTime(300);
      });

      // Change again before timer completes
      rerender({ value: 'value3', delay: 500 });

      act(() => {
        jest.advanceTimersByTime(300);
      });

      // Should still be initial value
      expect(result.current).toBe('value1');

      // Complete the new timer
      act(() => {
        jest.advanceTimersByTime(200);
      });

      expect(result.current).toBe('value3');
    });

    it('should work with different data types', () => {
      // Test with number
      const { result: numberResult } = renderHook(() => useDebounce(42, 100));
      expect(numberResult.current).toBe(42);

      // Test with object
      const testObject = { key: 'value' };
      const { result: objectResult } = renderHook(() =>
        useDebounce(testObject, 100),
      );
      expect(objectResult.current).toBe(testObject);

      // Test with array
      const testArray = [1, 2, 3];
      const { result: arrayResult } = renderHook(() =>
        useDebounce(testArray, 100),
      );
      expect(arrayResult.current).toBe(testArray);
    });
  });

  /**
   * usePrevious Tests
   */
  describe('usePrevious', () => {
    it('should return undefined on first render', () => {
      const { result } = renderHook(() => usePrevious('current'));

      expect(result.current).toBeUndefined();
    });

    it('should return previous value after value changes', () => {
      const { result, rerender } = renderHook(
        ({ value }) => usePrevious(value),
        {
          initialProps: { value: 'first' },
        },
      );

      expect(result.current).toBeUndefined();

      // Change value
      rerender({ value: 'second' });

      expect(result.current).toBe('first');

      // Change again
      rerender({ value: 'third' });

      expect(result.current).toBe('second');
    });

    it('should work with different data types', () => {
      const { result, rerender } = renderHook(
        ({ value }) => usePrevious(value),
        {
          initialProps: { value: 1 as number | string | object },
        },
      );

      rerender({ value: 2 });
      expect(result.current).toBe(1);

      rerender({ value: 'string' });
      expect(result.current).toBe(2);

      const obj = { test: true };
      rerender({ value: obj });
      expect(result.current).toBe('string');
    });
  });

  /**
   * useAsyncOperation Tests
   */
  describe('useAsyncOperation', () => {
    it('should initialize with null data and no loading', () => {
      const { result } = renderHook(() => useAsyncOperation());

      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeNull();
      expect(result.current.loading).toBe(false);
    });

    it('should handle successful async operation', async () => {
      const { result } = renderHook(() => useAsyncOperation<string>());

      const mockAsyncFn = jest.fn().mockResolvedValue('success');

      let executePromise: Promise<string>;

      act(() => {
        executePromise = result.current.execute(mockAsyncFn);
      });

      // Should be loading
      expect(result.current.loading).toBe(true);
      expect(result.current.error).toBeNull();

      // Wait for promise to resolve
      await act(async () => {
        await executePromise!;
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.data).toBe('success');
      expect(result.current.error).toBeNull();
      expect(mockAsyncFn).toHaveBeenCalledTimes(1);
    });

    it('should handle async operation errors', async () => {
      const { result } = renderHook(() => useAsyncOperation<string>());

      const testError = new Error('Test error');
      const mockAsyncFn = jest.fn().mockRejectedValue(testError);

      let executePromise: Promise<string>;

      act(() => {
        executePromise = result.current.execute(mockAsyncFn);
      });

      expect(result.current.loading).toBe(true);

      // Wait for promise to reject
      await act(async () => {
        try {
          await executePromise!;
        } catch (error) {
          // Expected to throw
        }
      });

      expect(result.current.loading).toBe(false);
      expect(result.current.data).toBeNull();
      expect(result.current.error).toBe(testError);
    });

    it('should clear previous error on new execution', async () => {
      const { result } = renderHook(() => useAsyncOperation<string>());

      // First execution fails
      const errorFn = jest.fn().mockRejectedValue(new Error('Error'));

      await act(async () => {
        try {
          await result.current.execute(errorFn);
        } catch (e) {
          // Expected
        }
      });

      expect(result.current.error).toBeTruthy();

      // Second execution succeeds
      const successFn = jest.fn().mockResolvedValue('success');

      await act(async () => {
        await result.current.execute(successFn);
      });

      expect(result.current.error).toBeNull();
      expect(result.current.data).toBe('success');
    });

    it('should reset state', async () => {
      const { result } = renderHook(() => useAsyncOperation<string>());

      const mockAsyncFn = jest.fn().mockResolvedValue('data');

      await act(async () => {
        await result.current.execute(mockAsyncFn);
      });

      expect(result.current.data).toBe('data');

      act(() => {
        result.current.reset();
      });

      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeNull();
      expect(result.current.loading).toBe(false);
    });
  });

  /**
   * useCountdown Tests
   */
  describe('useCountdown', () => {
    it('should initialize with initial time and inactive state', () => {
      const { result } = renderHook(() => useCountdown(60));

      expect(result.current.time).toBe(60);
      expect(result.current.isActive).toBe(false);
    });

    it('should start countdown when start is called', () => {
      const { result } = renderHook(() => useCountdown(5));

      act(() => {
        result.current.start();
      });

      expect(result.current.isActive).toBe(true);

      // Advance 1 second
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(result.current.time).toBe(4);

      // Advance 2 more seconds
      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(result.current.time).toBe(2);
    });

    it('should pause countdown when pause is called', () => {
      const { result } = renderHook(() => useCountdown(10));

      act(() => {
        result.current.start();
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(result.current.time).toBe(7);

      act(() => {
        result.current.pause();
      });

      expect(result.current.isActive).toBe(false);

      // Time should not advance when paused
      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(result.current.time).toBe(7);
    });

    it('should reset countdown to initial time', () => {
      const { result } = renderHook(() => useCountdown(15));

      act(() => {
        result.current.start();
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(result.current.time).toBe(10);

      act(() => {
        result.current.reset();
      });

      expect(result.current.time).toBe(15);
      expect(result.current.isActive).toBe(false);
    });

    it('should stop when countdown reaches zero', () => {
      const { result } = renderHook(() => useCountdown(3));

      act(() => {
        result.current.start();
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(result.current.time).toBe(0);
      expect(result.current.isActive).toBe(false);

      // Should not go negative
      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(result.current.time).toBe(0);
    });

    it('should resume countdown after pause', () => {
      const { result } = renderHook(() => useCountdown(10));

      act(() => {
        result.current.start();
      });

      act(() => {
        jest.advanceTimersByTime(3000);
      });

      expect(result.current.time).toBe(7);

      act(() => {
        result.current.pause();
      });

      act(() => {
        result.current.start();
      });

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(result.current.time).toBe(5);
    });
  });

  /**
   * useAsyncStorage Tests
   */
  describe('useAsyncStorage', () => {
    beforeEach(() => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
      (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);
    });

    it('should initialize with initial value', async () => {
      const { result } = renderHook(() =>
        useAsyncStorage('testKey', 'initialValue'),
      );

      expect(result.current.loading).toBe(true);

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.value).toBe('initialValue');
    });

    it('should load stored value from AsyncStorage', async () => {
      const storedValue = 'storedValue';
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(storedValue),
      );

      const { result } = renderHook(() =>
        useAsyncStorage('testKey', 'initialValue'),
      );

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.value).toBe(storedValue);
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('testKey');
    });

    it('should set value and store in AsyncStorage', async () => {
      const { result } = renderHook(() =>
        useAsyncStorage('testKey', 'initial'),
      );

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await result.current.setValue('newValue');
      });

      expect(result.current.value).toBe('newValue');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'testKey',
        JSON.stringify('newValue'),
      );
    });

    it('should set value using function updater', async () => {
      const { result } = renderHook(() => useAsyncStorage('testKey', 5));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await result.current.setValue((prev: number) => prev + 10);
      });

      expect(result.current.value).toBe(15);
    });

    it('should remove value from AsyncStorage', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify('storedValue'),
      );

      const { result } = renderHook(() =>
        useAsyncStorage('testKey', 'initial'),
      );

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.value).toBe('storedValue');

      await act(async () => {
        await result.current.removeValue();
      });

      expect(result.current.value).toBe('initial');
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('testKey');
    });

    it('should handle AsyncStorage errors gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(
        new Error('Storage error'),
      );

      const { result } = renderHook(() =>
        useAsyncStorage('testKey', 'initial'),
      );

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.value).toBe('initial');
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should work with complex data types', async () => {
      const complexObject = {
        id: 1,
        name: 'Test',
        nested: {
          value: true,
        },
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(complexObject),
      );

      const { result } = renderHook(() => useAsyncStorage('testKey', {}));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.value).toEqual(complexObject);
    });

    it('should handle null values from AsyncStorage', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const { result } = renderHook(() =>
        useAsyncStorage('testKey', 'default'),
      );

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.value).toBe('default');
    });
  });
});
