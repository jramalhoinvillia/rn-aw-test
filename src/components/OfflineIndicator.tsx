import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, useTheme } from 'react-native-paper';
import { useNetworkStatus } from '../hooks';

interface OfflineIndicatorProps {
  /**
   * Whether to show when online (default: false)
   */
  showWhenOnline?: boolean;
  /**
   * Custom style for the container
   */
  style?: any;
}

/**
 * OfflineIndicator - Compact indicator showing connection status
 *
 * Features:
 * - Minimal UI footprint
 * - Color-coded status (red for offline, green for online)
 * - Optional display when online
 * - Theme-aware styling
 */
export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  showWhenOnline = false,
  style,
}) => {
  const { isOnline } = useNetworkStatus();
  const theme = useTheme();

  if (isOnline === null) {
    return null;
  }

  if (isOnline && !showWhenOnline) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <Chip
        icon={isOnline ? 'wifi' : 'wifi-off'}
        style={[
          styles.chip,
          {
            backgroundColor: isOnline
              ? theme.colors.secondaryContainer
              : theme.colors.errorContainer,
          },
        ]}
        textStyle={[
          styles.chipText,
          {
            color: isOnline
              ? theme.colors.onSecondaryContainer
              : theme.colors.onErrorContainer,
          },
        ]}
        compact
      >
        {isOnline ? 'Online' : 'Offline'}
      </Chip>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    marginVertical: 4,
  },
  chipText: {
    fontSize: 12,
  },
});
