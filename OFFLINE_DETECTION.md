# Offline Detection & Network Status

## Overview

This project implements a comprehensive offline detection system with user-friendly indicators and banner notifications. The system leverages `@react-native-community/netinfo` to provide real-time network status monitoring and visual feedback.

## Features

### 1. Network Status Hook (`useNetworkStatus`)

A custom React hook that monitors network connectivity in real-time.

**Features:**
- Real-time connection status monitoring
- Internet reachability detection
- Automatic updates on network changes
- TypeScript support with null-safe types

**Usage:**
```typescript
import { useNetworkStatus } from './src/hooks';

const MyComponent = () => {
  const { isConnected, isInternetReachable, isOnline } = useNetworkStatus();
  
  if (!isOnline) {
    return <Text>Please check your internet connection</Text>;
  }
  
  return <Text>Connected and ready!</Text>;
};
```

**Return Values:**
- `isConnected`: Boolean or null - Whether device is connected to a network
- `isInternetReachable`: Boolean or null - Whether internet is actually reachable
- `isOnline`: Boolean - Combined status (true only when both connected and reachable)

### 2. Offline Banner Component

A persistent banner that appears when the app goes offline.

**Features:**
- Animated slide-in/slide-out transitions
- Platform-specific positioning (top on iOS, bottom on Android)
- Dismissible with user action
- Theme-aware styling
- Automatic show/hide based on connection status

**Implementation:**
```typescript
import { OfflineBanner } from './src/components';

// In App.tsx or root component
const App = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppNavigator />
        <OfflineBanner />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};
```

**Visual Behavior:**
- **iOS**: Banner slides from top (below status bar)
- **Android**: Banner slides from bottom
- **Animation**: Spring animation for smooth entrance
- **Color**: Error container color from theme

### 3. Offline Indicator Component

A compact status indicator for inline display.

**Features:**
- Minimal UI footprint
- Color-coded status chips (red for offline, green for online)
- Optional visibility control
- Theme-aware styling
- WiFi icon representation

**Props:**
```typescript
interface OfflineIndicatorProps {
  showWhenOnline?: boolean;  // Show indicator even when online (default: false)
  style?: any;               // Custom container styles
}
```

**Usage:**
```typescript
import { OfflineIndicator } from './src/components';

// Simple usage - only shows when offline
<OfflineIndicator />

// Show always with custom styling
<OfflineIndicator 
  showWhenOnline={true}
  style={{ position: 'absolute', top: 10, right: 10 }}
/>
```

## Architecture

### Network Status Detection

The system uses `@react-native-community/netinfo` which provides:

1. **Event-based Updates**: Real-time network state changes
2. **Initial State Fetch**: Immediate status on component mount
3. **Cross-Platform**: Works on iOS and Android
4. **Connection Types**: Detects WiFi, cellular, ethernet, etc.
5. **Internet Reachability**: Tests actual internet connectivity, not just network connection

### State Management

Network status is managed at the component level using the `useNetworkStatus` hook:

```
useNetworkStatus Hook
    ↓
NetInfo.addEventListener
    ↓
State Updates (isConnected, isInternetReachable)
    ↓
Component Re-renders
```

### Integration Points

1. **App.tsx**: Global offline banner for app-wide notifications
2. **Individual Screens**: Inline indicators where needed
3. **API Calls**: Can check status before making requests
4. **Cache Strategy**: Can determine when to use cached vs. fresh data

## Implementation Details

### Permissions

**Android**: Requires `ACCESS_NETWORK_STATE` permission
```xml
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```
This is automatically added by the netinfo package.

**iOS**: No additional permissions required.

### Performance Considerations

1. **Event Listeners**: Automatically cleaned up on unmount
2. **State Updates**: Only trigger when network status actually changes
3. **Animations**: Use native driver for smooth 60fps animations
4. **Minimal Re-renders**: Components only update when network status changes

### Accessibility

- **OfflineBanner**: 
  - Clear text description of offline state
  - Dismissible action labeled properly
  - High contrast error colors
  
- **OfflineIndicator**:
  - Icon + text for multiple sensory cues
  - Color-coded for quick visual identification
  - Compact design doesn't obstruct other content

## Testing

### Manual Testing

1. **Enable Airplane Mode** on device/simulator
   - Banner should slide in
   - Indicator should show "Offline" in red
   
2. **Disable Airplane Mode**
   - Banner should slide out and disappear
   - Indicator should show "Online" in green (if `showWhenOnline={true}`)
   
3. **Disconnect WiFi** (while on device without cellular)
   - Should behave same as airplane mode
   
4. **Connect to WiFi without Internet**
   - Should detect no internet reachability
   - Should show offline status

### Unit Testing

Example test for the hook:

```typescript
import { renderHook } from '@testing-library/react-hooks';
import { useNetworkStatus } from '../hooks';

jest.mock('@react-native-community/netinfo');

describe('useNetworkStatus', () => {
  it('should return offline status when disconnected', async () => {
    NetInfo.fetch.mockResolvedValue({
      isConnected: false,
      isInternetReachable: false,
    });
    
    const { result } = renderHook(() => useNetworkStatus());
    
    await waitFor(() => {
      expect(result.current.isOnline).toBe(false);
    });
  });
});
```

## Roadmap Integration

This implementation addresses:

**Priority 2.2: Offline-First Architecture**
- ✅ Implement offline detection
- ✅ Add offline banner/indicator
- 🔲 Queue failed requests for retry (future)
- 🔲 Add background sync when online (future)
- 🔲 Implement cache invalidation strategies (future)

## Future Enhancements

1. **Request Queue**: Queue API requests when offline, retry when online
2. **Sync Status**: Show sync progress when coming back online
3. **Offline Storage**: Indicate what data is available offline
4. **Network Quality**: Show slow connection warnings
5. **Data Saver Mode**: Reduce data usage on cellular connections
6. **Reconnection Attempts**: Show retry countdown when reconnecting

## Dependencies

```json
{
  "@react-native-community/netinfo": "^11.5.1"
}
```

## Resources

- [NetInfo Documentation](https://github.com/react-native-netinfo/react-native-netinfo)
- [React Native Network Detection](https://reactnative.dev/docs/network)
- [Offline-First Patterns](https://offlinefirst.org/)

## Troubleshooting

### Banner Not Appearing

1. Check that `OfflineBanner` is rendered in your root component
2. Verify network status is actually changing (check with `useNetworkStatus` directly)
3. Ensure animations are enabled on your device

### Incorrect Status

1. NetInfo can have delayed updates - allow 1-2 seconds for detection
2. Some networks block reachability checks - may show connected but unreachable
3. VPN connections can affect detection accuracy

### Android Build Issues

If you encounter build issues after adding netinfo:
```bash
cd android
./gradlew clean
cd ..
npm start --reset-cache
```

## Best Practices

1. **Global Banner**: Use `OfflineBanner` once at the root level
2. **Screen Indicators**: Use `OfflineIndicator` in screens where offline status is critical
3. **API Error Handling**: Always check network status before API calls
4. **User Feedback**: Provide clear messaging about what works offline
5. **Graceful Degradation**: Ensure core features work without network
