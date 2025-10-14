# Accessibility Guide

## Overview

This React Native application is designed with accessibility in mind, following WCAG 2.1 AA guidelines. This guide provides information about the accessibility features implemented and best practices for maintaining and extending accessibility support.

## Accessibility Features

### 1. Screen Reader Support

All interactive elements have proper accessibility labels, hints, and roles for screen readers (VoiceOver on iOS and TalkBack on Android).

**Components with Screen Reader Support:**
- **Buttons**: Clear labels describing their function
- **Pokemon Cards**: Descriptive labels including Pokemon name, number, types, and stats
- **Search Input**: Search role with appropriate labels and value announcements
- **Type Filters**: Selectable buttons with selection state announced
- **Suggestions**: List items with position information

**Example:**
```typescript
<Pressable
  accessibilityRole="button"
  accessibilityLabel="Search Pikachu"
  accessibilityHint="Quick search for Pikachu"
  onPress={handlePress}
>
  <Text>⚡ Pikachu</Text>
</Pressable>
```

### 2. Touch Target Sizes

All interactive elements meet the minimum touch target size of 44x44 points as recommended by WCAG and platform guidelines.

- Buttons have minimum height of 44 points
- Touch targets smaller than 44 points have appropriate `hitSlop` values
- Use the `createMinimumTouchTarget` utility for consistent hit slop calculations

**Example:**
```typescript
import { createMinimumTouchTarget } from '../utils';

<Pressable
  hitSlop={createMinimumTouchTarget(20)} // For a 20pt element
  onPress={handlePress}
>
  <Text>✕</Text>
</Pressable>
```

### 3. Keyboard Navigation

- All interactive elements are keyboard accessible
- Tab order follows logical reading order
- Focus indicators are visible
- Text inputs support standard keyboard shortcuts

### 4. Color Contrast

- All text meets WCAG AA contrast requirements (4.5:1 for normal text, 3:1 for large text)
- Interactive elements have sufficient color contrast in all states
- Dark and light themes both maintain proper contrast ratios

### 5. Reduce Motion Support

The app detects and respects the system's "Reduce Motion" setting:

```typescript
import { useReduceMotion } from '../hooks';

const MyComponent = () => {
  const isReduceMotionEnabled = useReduceMotion();
  
  const animationConfig = {
    duration: isReduceMotionEnabled ? 0 : 300,
    useNativeDriver: true,
  };
  
  // Use animationConfig for animations
};
```

### 6. Text Scaling

- All text respects user's preferred text size
- Layouts adapt to accommodate larger text sizes
- No information is lost when text is scaled up to 200%

### 7. Accessibility Announcements

Important state changes are announced to screen reader users:

```typescript
import { useAccessibilityAnnouncement } from '../hooks';

const MyComponent = () => {
  const { announce } = useAccessibilityAnnouncement();
  
  const handleSuccess = () => {
    announce('Pokemon loaded successfully');
  };
};
```

## Accessibility Utilities

### Available Utilities

Located in `src/utils/accessibility.ts`:

- `createButtonA11yProps`: Generate accessibility props for buttons
- `createHeaderA11yProps`: Generate props for headers
- `createImageA11yProps`: Generate props for images (including decorative images)
- `createSearchA11yProps`: Generate props for search inputs
- `createSelectableA11yProps`: Generate props for selectable items
- `createListItemA11yProps`: Generate props for list items with position info
- `createPokemonCardA11yLabel`: Generate comprehensive label for Pokemon cards
- `createTypeFilterA11yLabel`: Generate label for type filter chips
- `createMinimumTouchTarget`: Calculate hit slop for touch targets

### Usage Examples

#### Button with Accessibility

```typescript
import { createButtonA11yProps } from '../utils';

<Pressable
  {...createButtonA11yProps('Save', 'Saves your changes', disabled)}
  onPress={handleSave}
>
  <Text>Save</Text>
</Pressable>
```

#### Decorative Image

```typescript
import { createImageA11yProps } from '../utils';

<Image
  source={backgroundImage}
  {...createImageA11yProps('Background decoration', true)}
/>
```

#### List Item with Position

```typescript
import { createListItemA11yProps } from '../utils';

<Pressable
  {...createListItemA11yProps('Pikachu', 1, 150, 'View details')}
  onPress={handlePress}
>
  <Text>Pikachu</Text>
</Pressable>
```

## Accessibility Hooks

### Available Hooks

Located in `src/hooks/useAccessibility.ts`:

- `useScreenReader`: Detect if screen reader is enabled
- `useReduceMotion`: Detect if reduce motion is enabled
- `useAccessibilityAnnouncement`: Make announcements to screen readers
- `useAccessibilityFocus`: Programmatically set focus
- `useAccessibilityState`: Manage state with announcements
- `useAccessibleLoading`: Handle loading states with announcements
- `useAccessibleError`: Handle error states with announcements
- `useBoldText`: Detect if bold text is enabled (iOS)
- `useGrayscale`: Detect if grayscale is enabled (iOS)
- `useAccessibilityInfo`: Get all accessibility settings

### Usage Examples

#### Screen Reader Detection

```typescript
import { useScreenReader } from '../hooks';

const MyComponent = () => {
  const isScreenReaderEnabled = useScreenReader();
  
  // Conditionally render screen reader optimized UI
  return isScreenReaderEnabled ? (
    <ScreenReaderOptimizedView />
  ) : (
    <StandardView />
  );
};
```

#### Loading with Announcements

```typescript
import { useAccessibleLoading } from '../hooks';

const MyComponent = () => {
  const { isLoading, startLoading, stopLoading } = useAccessibleLoading('Pokemon data');
  
  const fetchData = async () => {
    startLoading(); // Announces "Loading Pokemon data"
    try {
      await fetchPokemon();
      stopLoading(true); // Announces "Pokemon data loaded"
    } catch (error) {
      stopLoading(false); // Announces "Failed to load Pokemon data"
    }
  };
};
```

#### Error Handling with Announcements

```typescript
import { useAccessibleError } from '../hooks';

const MyComponent = () => {
  const { error, setError, clearError } = useAccessibleError();
  
  const handleError = (err: Error) => {
    setError(err.message); // Announces "Error: [message]"
  };
};
```

## Testing Accessibility

### Manual Testing

#### iOS (VoiceOver)

1. Enable VoiceOver: Settings > Accessibility > VoiceOver
2. Navigate using swipe gestures
3. Double-tap to activate elements
4. Test all interactive elements

#### Android (TalkBack)

1. Enable TalkBack: Settings > Accessibility > TalkBack
2. Navigate using swipe gestures
3. Double-tap to activate elements
4. Test all interactive elements

### Automated Testing

Add accessibility tests using React Native Testing Library:

```typescript
import { render } from '@testing-library/react-native';

test('Button has correct accessibility label', () => {
  const { getByA11yLabel } = render(
    <Button title="Search" onPress={jest.fn()} />
  );
  
  expect(getByA11yLabel('Search')).toBeTruthy();
});
```

## Best Practices

### DO:

✅ **Always provide accessibility labels** for interactive elements
✅ **Use semantic roles** (button, header, image, etc.)
✅ **Provide helpful hints** for non-obvious interactions
✅ **Announce important state changes** to screen reader users
✅ **Ensure minimum touch target sizes** (44x44 points)
✅ **Test with actual screen readers** on both iOS and Android
✅ **Respect user's accessibility preferences** (reduce motion, bold text, etc.)
✅ **Maintain proper color contrast** in all themes
✅ **Make all content keyboard accessible**
✅ **Group related elements** with `accessible={false}` on containers

### DON'T:

❌ **Don't rely solely on color** to convey information
❌ **Don't use vague labels** like "Click here" or "Button"
❌ **Don't make touch targets too small** (< 44x44 points)
❌ **Don't block screen reader navigation** with unnecessary focusable elements
❌ **Don't forget to mark decorative elements** as non-accessible
❌ **Don't use animations** without checking reduce motion setting
❌ **Don't assume all users** can see or hear content
❌ **Don't forget to test** with actual assistive technologies

## Component Checklist

When creating a new component, ensure:

- [ ] All interactive elements have `accessibilityRole`
- [ ] All interactive elements have descriptive `accessibilityLabel`
- [ ] Complex interactions have `accessibilityHint`
- [ ] Disabled states are communicated via `accessibilityState`
- [ ] Touch targets are at least 44x44 points
- [ ] Decorative elements are marked with `accessible={false}`
- [ ] Text has sufficient color contrast
- [ ] Component works with screen reader enabled
- [ ] Component respects reduce motion preference
- [ ] Component is keyboard accessible

## Resources

### WCAG Guidelines

- [WCAG 2.1 AA](https://www.w3.org/WAI/WCAG21/quickref/)
- [Mobile Accessibility Guidelines](https://www.w3.org/TR/mobile-accessibility-mapping/)

### Platform Guidelines

- [iOS Accessibility](https://developer.apple.com/accessibility/)
- [Android Accessibility](https://developer.android.com/guide/topics/ui/accessibility)
- [React Native Accessibility](https://reactnative.dev/docs/accessibility)

### Testing Tools

- [iOS Accessibility Inspector](https://developer.apple.com/library/archive/documentation/Accessibility/Conceptual/AccessibilityMacOSX/OSXAXTestingApps.html)
- [Android Accessibility Scanner](https://play.google.com/store/apps/details?id=com.google.android.apps.accessibility.auditor)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)

## Continuous Improvement

Accessibility is an ongoing process. As new features are added:

1. Review accessibility in design phase
2. Implement with accessibility in mind
3. Test with assistive technologies
4. Gather feedback from users with disabilities
5. Iterate and improve

## Support

For accessibility questions or issues, please:

1. Check this guide first
2. Review the WCAG guidelines
3. Test with actual screen readers
4. Consult platform-specific documentation
5. Open an issue with detailed information

## Acknowledgments

This accessibility implementation follows industry best practices and guidelines from:

- W3C Web Accessibility Initiative (WAI)
- Apple Human Interface Guidelines
- Google Material Design
- React Native Accessibility best practices
