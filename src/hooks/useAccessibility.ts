/**
 * React hooks for accessibility features
 */

import { useEffect, useCallback, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/**
 * Hook to detect if screen reader is enabled
 */
export const useScreenReader = () => {
  const [isScreenReaderEnabled, setIsScreenReaderEnabled] = useState(false);

  useEffect(() => {
    // Check initial state
    AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      setIsScreenReaderEnabled(enabled);
    });

    // Listen for changes
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setIsScreenReaderEnabled
    );

    return () => {
      subscription?.remove();
    };
  }, []);

  return isScreenReaderEnabled;
};

/**
 * Hook to detect if reduce motion is enabled
 */
export const useReduceMotion = () => {
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      // Check initial state
      AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
        setIsReduceMotionEnabled(enabled);
      });

      // Listen for changes
      const subscription = AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setIsReduceMotionEnabled
      );

      return () => {
        subscription?.remove();
      };
    }
  }, []);

  return isReduceMotionEnabled;
};

/**
 * Hook to announce message to screen reader
 */
export const useAccessibilityAnnouncement = () => {
  const announce = useCallback((message: string, options?: { queue?: boolean }) => {
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    } else if (Platform.OS === 'android') {
      // Android doesn't support queue parameter
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, []);

  const announcePolite = useCallback((message: string) => {
    announce(message, { queue: true });
  }, [announce]);

  const announceAssertive = useCallback((message: string) => {
    announce(message, { queue: false });
  }, [announce]);

  return {
    announce,
    announcePolite,
    announceAssertive,
  };
};

/**
 * Hook to focus on an element programmatically
 */
export const useAccessibilityFocus = () => {
  const setAccessibilityFocus = useCallback((reactTag: number) => {
    if (reactTag) {
      AccessibilityInfo.setAccessibilityFocus(reactTag);
    }
  }, []);

  return { setAccessibilityFocus };
};

/**
 * Hook to manage accessibility state with announcements
 */
export const useAccessibilityState = <T>(
  initialState: T,
  announceOnChange: (state: T) => string | null
) => {
  const [state, setState] = useState<T>(initialState);
  const { announce } = useAccessibilityAnnouncement();
  const isScreenReaderEnabled = useScreenReader();

  const setStateWithAnnouncement = useCallback((newState: T) => {
    setState(newState);
    
    if (isScreenReaderEnabled) {
      const announcement = announceOnChange(newState);
      if (announcement) {
        announce(announcement);
      }
    }
  }, [isScreenReaderEnabled, announce, announceOnChange]);

  return [state, setStateWithAnnouncement] as const;
};

/**
 * Hook for managing loading states with accessibility announcements
 */
export const useAccessibleLoading = (
  context: string = 'content'
) => {
  const [isLoading, setIsLoading] = useState(false);
  const { announce } = useAccessibilityAnnouncement();
  const isScreenReaderEnabled = useScreenReader();

  const startLoading = useCallback(() => {
    setIsLoading(true);
    if (isScreenReaderEnabled) {
      announce(`Loading ${context}`);
    }
  }, [context, isScreenReaderEnabled, announce]);

  const stopLoading = useCallback((success: boolean = true, message?: string) => {
    setIsLoading(false);
    if (isScreenReaderEnabled) {
      const announcement = message || (success ? `${context} loaded` : `Failed to load ${context}`);
      announce(announcement);
    }
  }, [context, isScreenReaderEnabled, announce]);

  return {
    isLoading,
    startLoading,
    stopLoading,
  };
};

/**
 * Hook for managing error states with accessibility announcements
 */
export const useAccessibleError = () => {
  const [error, setError] = useState<string | null>(null);
  const { announce } = useAccessibilityAnnouncement();
  const isScreenReaderEnabled = useScreenReader();

  const setErrorWithAnnouncement = useCallback((errorMessage: string | null) => {
    setError(errorMessage);
    if (errorMessage && isScreenReaderEnabled) {
      announce(`Error: ${errorMessage}`);
    }
  }, [isScreenReaderEnabled, announce]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    setError: setErrorWithAnnouncement,
    clearError,
  };
};

/**
 * Hook to detect if bold text is enabled (iOS)
 */
export const useBoldText = () => {
  const [isBoldTextEnabled, setIsBoldTextEnabled] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      // Check initial state
      AccessibilityInfo.isBoldTextEnabled().then((enabled) => {
        setIsBoldTextEnabled(enabled);
      });

      // Listen for changes
      const subscription = AccessibilityInfo.addEventListener(
        'boldTextChanged',
        setIsBoldTextEnabled
      );

      return () => {
        subscription?.remove();
      };
    }
  }, []);

  return isBoldTextEnabled;
};

/**
 * Hook to detect if grayscale is enabled (iOS)
 */
export const useGrayscale = () => {
  const [isGrayscaleEnabled, setIsGrayscaleEnabled] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      // Check initial state
      AccessibilityInfo.isGrayscaleEnabled().then((enabled) => {
        setIsGrayscaleEnabled(enabled);
      });

      // Listen for changes
      const subscription = AccessibilityInfo.addEventListener(
        'grayscaleChanged',
        setIsGrayscaleEnabled
      );

      return () => {
        subscription?.remove();
      };
    }
  }, []);

  return isGrayscaleEnabled;
};

/**
 * Combined accessibility info hook
 */
export const useAccessibilityInfo = () => {
  const isScreenReaderEnabled = useScreenReader();
  const isReduceMotionEnabled = useReduceMotion();
  const isBoldTextEnabled = useBoldText();
  const isGrayscaleEnabled = useGrayscale();

  return {
    isScreenReaderEnabled,
    isReduceMotionEnabled,
    isBoldTextEnabled,
    isGrayscaleEnabled,
    hasAnyAccessibilityEnabled: 
      isScreenReaderEnabled || 
      isReduceMotionEnabled || 
      isBoldTextEnabled || 
      isGrayscaleEnabled,
  };
};
