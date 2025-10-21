import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, Platform } from 'react-native';
import { Banner, useTheme } from 'react-native-paper';
import { useNetworkStatus } from '../hooks';

/**
 * OfflineBanner - Displays a banner when the app is offline
 *
 * Features:
 * - Animated slide-in/slide-out transition
 * - Platform-specific positioning (top for iOS, bottom for Android)
 * - Dismissible with retry action
 * - Theme-aware styling
 */
export const OfflineBanner: React.FC = () => {
  const { isOnline } = useNetworkStatus();
  const theme = useTheme();
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const [visible, setVisible] = React.useState(false);

  useEffect(() => {
    if (isOnline === false) {
      setVisible(true);
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else if (isOnline === true && visible) {
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setVisible(false);
      });
    }
  }, [isOnline, slideAnim, visible]);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        Platform.OS === 'ios' ? styles.topPosition : styles.bottomPosition,
        {
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Banner
        visible={visible}
        icon="wifi-off"
        actions={[
          {
            label: 'Dismiss',
            onPress: () => setVisible(false),
          },
        ]}
        style={[
          styles.banner,
          { backgroundColor: theme.colors.errorContainer },
        ]}
        contentStyle={styles.bannerContent}
      >
        No internet connection. Some features may be unavailable.
      </Banner>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9999,
    elevation: 10,
  },
  topPosition: {
    top: Platform.OS === 'ios' ? 44 : 0,
  },
  bottomPosition: {
    bottom: 0,
  },
  banner: {
    margin: 0,
  },
  bannerContent: {
    paddingVertical: 8,
  },
});
