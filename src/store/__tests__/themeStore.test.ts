import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useThemeStore } from '../themeStore';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

describe('themeStore', () => {
  beforeEach(async () => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Reset AsyncStorage
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    
    // Reset store state
    const { result } = renderHook(() => useThemeStore());
    act(() => {
      result.current.setTheme(false);
      useThemeStore.setState({ systemTheme: true });
    });
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useThemeStore());
      
      expect(result.current.isDarkMode).toBe(false);
      expect(result.current.systemTheme).toBe(true);
    });
  });

  describe('toggleTheme', () => {
    it('should toggle theme from light to dark', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.isDarkMode).toBe(true);
      expect(result.current.systemTheme).toBe(false);
    });

    it('should toggle theme from dark to light', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // First set to dark mode
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.isDarkMode).toBe(true);
      
      // Then toggle back to light
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.isDarkMode).toBe(false);
      expect(result.current.systemTheme).toBe(false);
    });

    it('should disable systemTheme when toggled', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Ensure systemTheme is initially true
      expect(result.current.systemTheme).toBe(true);
      
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.systemTheme).toBe(false);
    });

    it('should toggle multiple times correctly', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Toggle 1: light -> dark
      act(() => {
        result.current.toggleTheme();
      });
      expect(result.current.isDarkMode).toBe(true);
      
      // Toggle 2: dark -> light
      act(() => {
        result.current.toggleTheme();
      });
      expect(result.current.isDarkMode).toBe(false);
      
      // Toggle 3: light -> dark
      act(() => {
        result.current.toggleTheme();
      });
      expect(result.current.isDarkMode).toBe(true);
    });
  });

  describe('setSystemTheme', () => {
    it('should set theme to dark when systemTheme is enabled', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Ensure systemTheme is enabled
      expect(result.current.systemTheme).toBe(true);
      
      act(() => {
        result.current.setSystemTheme(true);
      });
      
      expect(result.current.isDarkMode).toBe(true);
    });

    it('should set theme to light when systemTheme is enabled', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Ensure systemTheme is enabled
      expect(result.current.systemTheme).toBe(true);
      
      act(() => {
        result.current.setSystemTheme(false);
      });
      
      expect(result.current.isDarkMode).toBe(false);
    });

    it('should not change theme when systemTheme is disabled', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Disable systemTheme by toggling manually
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.systemTheme).toBe(false);
      const currentTheme = result.current.isDarkMode;
      
      // Try to set system theme
      act(() => {
        result.current.setSystemTheme(!currentTheme);
      });
      
      // Theme should remain unchanged
      expect(result.current.isDarkMode).toBe(currentTheme);
    });

    it('should respect systemTheme flag when setting theme', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Manually set theme (disables systemTheme)
      act(() => {
        result.current.setTheme(true);
      });
      
      expect(result.current.systemTheme).toBe(false);
      expect(result.current.isDarkMode).toBe(true);
      
      // System theme change should not affect manually set theme
      act(() => {
        result.current.setSystemTheme(false);
      });
      
      expect(result.current.isDarkMode).toBe(true);
    });
  });

  describe('setTheme', () => {
    it('should set theme to dark and disable systemTheme', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme(true);
      });
      
      expect(result.current.isDarkMode).toBe(true);
      expect(result.current.systemTheme).toBe(false);
    });

    it('should set theme to light and disable systemTheme', () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme(false);
      });
      
      expect(result.current.isDarkMode).toBe(false);
      expect(result.current.systemTheme).toBe(false);
    });

    it('should override systemTheme setting', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Initially systemTheme is true
      expect(result.current.systemTheme).toBe(true);
      
      act(() => {
        result.current.setTheme(true);
      });
      
      expect(result.current.systemTheme).toBe(false);
    });
  });

  describe('Persistence', () => {
    it('should persist theme state to AsyncStorage', async () => {
      const { result } = renderHook(() => useThemeStore());
      
      act(() => {
        result.current.setTheme(true);
      });
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalled();
      });
    });

    it('should load persisted theme from AsyncStorage', async () => {
      // Mock persisted data
      const persistedData = JSON.stringify({
        state: { isDarkMode: true, systemTheme: false },
        version: 0,
      });
      
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(persistedData);
      
      // Create new hook instance to trigger load
      const { result } = renderHook(() => useThemeStore());
      
      await waitFor(() => {
        expect(result.current.isDarkMode).toBe(true);
        expect(result.current.systemTheme).toBe(false);
      });
    });
  });

  describe('Integration Scenarios', () => {
    it('should handle complete theme workflow', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Start with system theme
      expect(result.current.systemTheme).toBe(true);
      
      // System sets dark theme
      act(() => {
        result.current.setSystemTheme(true);
      });
      expect(result.current.isDarkMode).toBe(true);
      
      // User manually toggles
      act(() => {
        result.current.toggleTheme();
      });
      expect(result.current.isDarkMode).toBe(false);
      expect(result.current.systemTheme).toBe(false);
      
      // System theme change should be ignored now
      act(() => {
        result.current.setSystemTheme(true);
      });
      expect(result.current.isDarkMode).toBe(false);
    });

    it('should handle rapid theme changes', () => {
      const { result } = renderHook(() => useThemeStore());
      
      // Rapid toggles
      act(() => {
        result.current.toggleTheme();
        result.current.toggleTheme();
        result.current.toggleTheme();
      });
      
      expect(result.current.isDarkMode).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle invalid AsyncStorage data gracefully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue('invalid json');
      
      const { result } = renderHook(() => useThemeStore());
      
      // Should fall back to default state
      expect(result.current.isDarkMode).toBe(false);
      expect(result.current.systemTheme).toBe(true);
    });

    it('should handle AsyncStorage errors gracefully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Storage error'));
      
      const { result } = renderHook(() => useThemeStore());
      
      // Should still work with default state
      act(() => {
        result.current.toggleTheme();
      });
      
      expect(result.current.isDarkMode).toBe(true);
    });
  });
});
