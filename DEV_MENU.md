# Developer Menu

A comprehensive in-app developer menu providing debugging tools, performance monitoring, network inspection, and state inspection capabilities for React Native development.

## Features

### 🚀 Quick Actions
- **Toggle Theme**: Switch between light and dark themes instantly
- **Clear Pokemon Cache**: Reload all Pokemon data from the API
- **Clear All Storage**: Remove all app data including favorites (with confirmation)

### 🛠️ Debug Tools
- **Performance Overlay**: Display FPS and memory usage metrics in real-time
- **Network Logger**: Log and inspect all network requests with timing and status
- **State Inspector**: View app state in real-time (Zustand stores)
- **Debug Console Logs**: Enable detailed logging to console

### 📊 Performance Monitoring
- **Performance Metrics**: Track and display performance measurements
  - Operation type
  - Duration in milliseconds
  - Timestamp
  - Additional details
  - Color-coded by performance (< 100ms green, < 500ms yellow, > 500ms red)

### 🌐 Network Inspector
- **Network Requests**: Monitor all API calls
  - HTTP method (GET, POST, etc.)
  - Request URL
  - Status code
  - Response time
  - Request/response data
  - Error details

### 📱 State Inspector
- **Pokemon Store State**:
  - Total Pokemon count
  - Favorites count
  - Selected type filter
  - Loading status
  - Pagination state

- **Theme Store State**:
  - Current theme (light/dark)

### 📋 Device Information
- Platform (iOS/Android)
- OS Version
- Development/Production mode
- App Version
- Build Number
- Bundle ID
- Device Type

## Usage

### Accessing the Developer Menu

In development mode, a floating "Dev" button appears in the bottom-right corner of the app. Tap it to open the developer menu.

```tsx
import { DevMenu, DevMenuButton } from './src/components';

// Add to your app
<DevMenuButton />
<DevMenu />
```

### Using the Store

```tsx
import { useDevMenuStore } from './src/store/devMenuStore';

const MyComponent = () => {
  const { showMenu, isDevelopment } = useDevMenuStore();
  
  // Programmatically open dev menu
  if (isDevelopment) {
    showMenu();
  }
};
```

### Logging Performance Metrics

```tsx
import { usePerformanceLogger } from './src/store/devMenuStore';

const MyComponent = () => {
  const { logPerformance } = usePerformanceLogger();
  
  const expensiveOperation = () => {
    const start = Date.now();
    // ... do work ...
    const duration = Date.now() - start;
    logPerformance('data_processing', duration, { itemCount: 100 });
  };
};
```

### Logging Network Requests

```tsx
import { useNetworkLogger } from './src/store/devMenuStore';

const MyComponent = () => {
  const { logRequest, logResponse, logError } = useNetworkLogger();
  
  const fetchData = async () => {
    const requestId = logRequest('https://api.example.com/data', 'GET');
    const start = Date.now();
    
    try {
      const response = await fetch('https://api.example.com/data');
      const data = await response.json();
      const duration = Date.now() - start;
      
      logResponse(requestId, response.status, duration, data);
    } catch (error) {
      logError(requestId, error.message);
    }
  };
};
```

## Navigation Tabs

### Main Tab
Central hub for quick actions and toggling debug tools.

**Features:**
- Toggle theme
- Clear caches
- Enable/disable debug tools
- View app information

### Performance Tab
Monitor application performance metrics.

**Features:**
- View all logged performance metrics
- Color-coded duration indicators
- Timestamp for each metric
- Clear metrics history

**Metric Colors:**
- 🟢 Green: < 100ms (Excellent)
- 🟡 Yellow: 100-500ms (Good)
- 🔴 Red: > 500ms (Needs optimization)

### Network Tab
Inspect network requests and responses.

**Features:**
- HTTP method and URL
- Status code badges
- Request/response timing
- Error details
- Clear request history

**Status Badge Colors:**
- 🟢 Green: 2xx (Success)
- 🟡 Yellow: 3xx (Redirect)
- 🔴 Red: 4xx/5xx (Error)

### State Tab
Real-time state inspection of Zustand stores.

**Features:**
- Pokemon store state
- Theme store state
- Formatted JSON display
- Live updates

### Device Tab
Device and app information.

**Features:**
- Platform details
- OS version
- App version and build
- Bundle identifier
- Device type

## Implementation Details

### Store Architecture

```typescript
interface DevMenuState {
  isVisible: boolean;
  isDevelopment: boolean;
  performanceMetrics: PerformanceMetric[];
  networkRequests: NetworkRequest[];
  showPerformanceOverlay: boolean;
  showNetworkLogger: boolean;
  showStateInspector: boolean;
  enableDebugLogs: boolean;
}
```

### Performance Metric Structure

```typescript
interface PerformanceMetric {
  timestamp: number;
  type: string;
  duration: number;
  details?: any;
}
```

### Network Request Structure

```typescript
interface NetworkRequest {
  id: string;
  timestamp: number;
  url: string;
  method: string;
  status?: number;
  duration?: number;
  requestData?: any;
  responseData?: any;
  error?: string;
}
```

## Best Practices

### 1. Performance Logging
- Log expensive operations (> 16ms)
- Include context in details
- Use descriptive type names
- Monitor trends over time

```tsx
logPerformance('pokemon_list_render', duration, {
  itemCount: pokemons.length,
  filterActive: !!selectedType,
});
```

### 2. Network Logging
- Log all API calls
- Include request metadata
- Track response times
- Monitor error rates

```tsx
const requestId = logRequest(url, 'POST', { query });
// ... make request ...
logResponse(requestId, status, duration, data);
```

### 3. State Inspection
- Monitor state changes
- Verify store updates
- Debug reactivity issues
- Track data flow

### 4. Debug Logs
- Enable only during debugging
- Disable in production builds
- Use for detailed diagnostics
- Keep logs informative

## Security Considerations

### Production Builds
The developer menu is automatically disabled in production builds:

```typescript
isDevelopment: __DEV__
```

### Data Sensitivity
- Network logs may contain sensitive data
- Clear logs when sharing screenshots
- Use "Clear All Data" before demos
- Review logged data regularly

## Troubleshooting

### Menu Not Appearing
- Ensure `__DEV__` is true
- Check if DevMenuButton is rendered
- Verify component import

```tsx
import { DevMenuButton } from './src/components';
// DevMenuButton should be in app root
```

### Metrics Not Logging
- Verify debug logs are enabled
- Check console for errors
- Ensure hooks are used correctly

```tsx
const { logPerformance } = usePerformanceLogger();
```

### State Not Updating
- Check if state inspector is enabled
- Verify Zustand store updates
- Review component re-renders

## Future Enhancements

Potential additions for future versions:

### Advanced Features
- [ ] Performance profiler with flame graphs
- [ ] Redux DevTools integration
- [ ] React DevTools integration
- [ ] Memory leak detection
- [ ] Bundle size analysis
- [ ] Screenshot capture
- [ ] Screen recording
- [ ] Log export functionality
- [ ] Custom metric dashboards
- [ ] Real-time performance graphs

### Network Features
- [ ] Request replay
- [ ] Response mocking
- [ ] Network throttling simulation
- [ ] Request filtering
- [ ] GraphQL query inspector
- [ ] WebSocket monitoring

### State Features
- [ ] Time-travel debugging
- [ ] State diff viewer
- [ ] Action replay
- [ ] State snapshots
- [ ] State export/import

## Related Documentation

- [Performance Optimization Guide](./PERFORMANCE.md)
- [State Management](../src/store/README.md)
- [Testing Guide](./TESTING.md)
- [Contributing Guidelines](./CONTRIBUTING.md)

## Credits

Built with:
- React Native Paper for UI components
- Zustand for state management
- React Native Device Info for device data
- AsyncStorage for persistence

---

**Note**: This developer menu is designed for development and debugging purposes only. It is automatically disabled in production builds to ensure security and performance.
