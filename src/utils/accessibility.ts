/**
 * Accessibility utilities for React Native components
 */

import { AccessibilityRole, AccessibilityState } from 'react-native';

/**
 * Standard accessibility roles for common UI elements
 */
export const A11Y_ROLES = {
  BUTTON: 'button' as AccessibilityRole,
  HEADER: 'header' as AccessibilityRole,
  IMAGE: 'image' as AccessibilityRole,
  TEXT: 'text' as AccessibilityRole,
  SEARCH: 'search' as AccessibilityRole,
  LINK: 'link' as AccessibilityRole,
  ADJUSTABLE: 'adjustable' as AccessibilityRole,
  IMAGE_BUTTON: 'imagebutton' as AccessibilityRole,
  TAB: 'tab' as AccessibilityRole,
  MENU: 'menu' as AccessibilityRole,
  MENU_ITEM: 'menuitem' as AccessibilityRole,
} as const;

/**
 * Creates accessibility props for a button
 */
export const createButtonA11yProps = (label: string, hint?: string, disabled?: boolean) => ({
  accessibilityRole: A11Y_ROLES.BUTTON,
  accessibilityLabel: label,
  accessibilityHint: hint,
  accessibilityState: disabled ? { disabled: true } : undefined,
  accessible: true,
});

/**
 * Creates accessibility props for a header
 */
export const createHeaderA11yProps = (label: string, level?: number) => ({
  accessibilityRole: A11Y_ROLES.HEADER,
  accessibilityLabel: label,
  accessible: true,
  ...(level && { accessibilityLevel: level }),
});

/**
 * Creates accessibility props for an image
 */
export const createImageA11yProps = (label: string, decorative: boolean = false) => {
  if (decorative) {
    return {
      accessible: false,
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants' as const,
    };
  }
  
  return {
    accessibilityRole: A11Y_ROLES.IMAGE,
    accessibilityLabel: label,
    accessible: true,
  };
};

/**
 * Creates accessibility props for a search input
 */
export const createSearchA11yProps = (placeholder: string, value: string) => ({
  accessibilityRole: A11Y_ROLES.SEARCH,
  accessibilityLabel: placeholder,
  accessibilityValue: { text: value },
  accessible: true,
});

/**
 * Creates accessibility props for a selectable item
 */
export const createSelectableA11yProps = (
  label: string,
  selected: boolean,
  hint?: string
) => ({
  accessibilityRole: A11Y_ROLES.BUTTON,
  accessibilityLabel: label,
  accessibilityHint: hint,
  accessibilityState: { selected } as AccessibilityState,
  accessible: true,
});

/**
 * Creates accessibility props for a list item
 */
export const createListItemA11yProps = (
  label: string,
  position: number,
  total: number,
  hint?: string
) => ({
  accessibilityRole: A11Y_ROLES.BUTTON,
  accessibilityLabel: `${label}, item ${position} of ${total}`,
  accessibilityHint: hint || 'Double tap to view details',
  accessible: true,
});

/**
 * Formats Pokemon stats for screen readers
 */
export const formatPokemonStatsForA11y = (
  hp: number,
  attack: number,
  defense: number
): string => {
  return `Stats: HP ${hp}, Attack ${attack}, Defense ${defense}`;
};

/**
 * Formats Pokemon types for screen readers
 */
export const formatPokemonTypesForA11y = (types: string[]): string => {
  if (types.length === 0) return 'No types';
  if (types.length === 1) return `Type: ${types[0]}`;
  return `Types: ${types.join(' and ')}`;
};

/**
 * Creates accessible announcement for loading states
 */
export const createLoadingA11yAnnouncement = (
  isLoading: boolean,
  context: string
): string => {
  return isLoading ? `Loading ${context}...` : `${context} loaded`;
};

/**
 * Creates accessible announcement for error states
 */
export const createErrorA11yAnnouncement = (error: string): string => {
  return `Error: ${error}`;
};

/**
 * Determines if an element should be focusable
 */
export const shouldBeFocusable = (
  disabled: boolean = false,
  hidden: boolean = false
): boolean => {
  return !disabled && !hidden;
};

/**
 * Creates accessibility label for Pokemon card
 */
export const createPokemonCardA11yLabel = (
  name: string,
  id: number,
  types: string[],
  hp: number,
  attack: number,
  defense: number
): string => {
  const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
  const typeText = formatPokemonTypesForA11y(types);
  const statsText = formatPokemonStatsForA11y(hp, attack, defense);
  
  return `${formattedName}, number ${id}. ${typeText}. ${statsText}`;
};

/**
 * Creates accessibility hint for interactive Pokemon card
 */
export const createPokemonCardA11yHint = (): string => {
  return 'Double tap to view Pokemon details';
};

/**
 * Creates accessibility label for type filter chip
 */
export const createTypeFilterA11yLabel = (
  typeName: string,
  selected: boolean
): string => {
  const status = selected ? 'selected' : 'not selected';
  return `${typeName} type filter, ${status}`;
};

/**
 * Creates accessibility hint for type filter chip
 */
export const createTypeFilterA11yHint = (selected: boolean): string => {
  return selected 
    ? 'Double tap to deselect and show all types' 
    : 'Double tap to filter by this type';
};

/**
 * Minimum touch target size in pixels (recommended by WCAG)
 */
export const MIN_TOUCH_TARGET_SIZE = 44;

/**
 * Creates hit slop for touch targets smaller than minimum size
 */
export const createMinimumTouchTarget = (currentSize: number) => {
  const deficit = Math.max(0, MIN_TOUCH_TARGET_SIZE - currentSize);
  const hitSlop = Math.ceil(deficit / 2);
  
  return {
    top: hitSlop,
    bottom: hitSlop,
    left: hitSlop,
    right: hitSlop,
  };
};
