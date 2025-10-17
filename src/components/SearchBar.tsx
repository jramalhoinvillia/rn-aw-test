import React, { useState, useRef, memo, useMemo, useCallback } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  Text,
  FlatList,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { SearchBarProps } from '../types';

/**
 * SearchBar Component
 *
 * Optimized search bar with quick actions and loading states.
 * Uses React.memo to prevent unnecessary re-renders.
 */
const SearchBar: React.FC<SearchBarProps> = memo(
  ({
    value,
    onChangeText,
    onSearch,
    onClear,
    placeholder = 'Search Pokémon...',
    loading = false,
  }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<TextInput>(null);

    // Memoize style objects
    const backgroundColor = useMemo(
      () => ({ backgroundColor: isDarkMode ? '#2a2a2a' : '#f8f9fa' }),
      [isDarkMode],
    );

    const inputBackgroundColor = useMemo(
      () => ({ backgroundColor: isDarkMode ? '#404040' : '#ffffff' }),
      [isDarkMode],
    );

    const textColor = useMemo(
      () => ({ color: isDarkMode ? '#ffffff' : '#000000' }),
      [isDarkMode],
    );

    const placeholderColor = useMemo(
      () => (isDarkMode ? '#888888' : '#666666'),
      [isDarkMode],
    );

    const borderColor = useMemo(
      () => (isFocused ? '#007AFF' : isDarkMode ? '#555555' : '#e1e5e9'),
      [isFocused, isDarkMode],
    );

    // Stable callbacks
    const handleClear = useCallback(() => {
      onClear();
      inputRef.current?.blur();
    }, [onClear]);

    const handleSearch = useCallback(() => {
      onSearch();
      inputRef.current?.blur();
    }, [onSearch]);

    const handleFocus = useCallback(() => setIsFocused(true), []);
    const handleBlur = useCallback(() => setIsFocused(false), []);

    const handlePikachuPress = useCallback(
      () => onChangeText('pikachu'),
      [onChangeText],
    );
    const handleCharizardPress = useCallback(
      () => onChangeText('charizard'),
      [onChangeText],
    );
    const handleBlastoisePress = useCallback(
      () => onChangeText('blastoise'),
      [onChangeText],
    );

    return (
      <View style={[styles.container, backgroundColor]}>
        <View
          style={[
            styles.searchContainer,
            inputBackgroundColor,
            { borderColor },
          ]}
        >
          {/* Search Icon */}
          <View style={styles.searchIcon}>
            <Text style={[styles.iconText, { color: placeholderColor }]}>
              🔍
            </Text>
          </View>

          {/* Text Input */}
          <TextInput
            ref={inputRef}
            style={[styles.input, textColor]}
            placeholder={placeholder}
            placeholderTextColor={placeholderColor}
            value={value}
            onChangeText={onChangeText}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="never"
          />

          {/* Loading Indicator */}
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#007AFF" />
            </View>
          )}

          {/* Clear Button */}
          {value.length > 0 && !loading && (
            <Pressable
              style={styles.clearButton}
              onPress={handleClear}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.clearIcon, { color: placeholderColor }]}>
                ✕
              </Text>
            </Pressable>
          )}

          {/* Search Button */}
          {value.length > 0 && (
            <Pressable
              style={styles.searchButton}
              onPress={handleSearch}
              disabled={loading}
            >
              <Text style={styles.searchButtonText}>Search</Text>
            </Pressable>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Pressable
            style={[styles.quickActionButton, inputBackgroundColor]}
            onPress={handlePikachuPress}
          >
            <Text style={[styles.quickActionText, textColor]}>⚡ Pikachu</Text>
          </Pressable>

          <Pressable
            style={[styles.quickActionButton, inputBackgroundColor]}
            onPress={handleCharizardPress}
          >
            <Text style={[styles.quickActionText, textColor]}>
              🔥 Charizard
            </Text>
          </Pressable>

          <Pressable
            style={[styles.quickActionButton, inputBackgroundColor]}
            onPress={handleBlastoisePress}
          >
            <Text style={[styles.quickActionText, textColor]}>
              💧 Blastoise
            </Text>
          </Pressable>
        </View>
      </View>
    );
  },
);

SearchBar.displayName = 'SearchBar';

interface SearchSuggestionsProps {
  suggestions: string[];
  onSelectSuggestion: (suggestion: string) => void;
  isDarkMode: boolean;
}

/**
 * SearchSuggestions Component
 *
 * Displays search suggestions with optimized rendering.
 */
export const SearchSuggestions: React.FC<SearchSuggestionsProps> = memo(
  ({ suggestions, onSelectSuggestion, isDarkMode }) => {
    if (suggestions.length === 0) return null;

    const backgroundColor = useMemo(
      () => ({ backgroundColor: isDarkMode ? '#2a2a2a' : '#ffffff' }),
      [isDarkMode],
    );

    const textColor = useMemo(
      () => ({ color: isDarkMode ? '#ffffff' : '#000000' }),
      [isDarkMode],
    );

    const renderSuggestion = useCallback(
      ({ item }: { item: string }) => {
        const borderBottomColor = isDarkMode ? '#404040' : '#f0f0f0';
        return (
          <Pressable
            style={[styles.suggestionItem, { borderBottomColor }]}
            onPress={() => onSelectSuggestion(item)}
          >
            <Text style={[styles.suggestionText, textColor]}>{item}</Text>
            <Text style={styles.suggestionArrow}>→</Text>
          </Pressable>
        );
      },
      [isDarkMode, onSelectSuggestion, textColor],
    );

    const keyExtractor = useCallback(
      (item: string, index: number) => `${item}-${index}`,
      [],
    );

    return (
      <View style={[styles.suggestionsContainer, backgroundColor]}>
        <FlatList
          data={suggestions}
          keyExtractor={keyExtractor}
          renderItem={renderSuggestion}
          style={styles.suggestionsList}
          scrollEnabled={false}
        />
      </View>
    );
  },
);

SearchSuggestions.displayName = 'SearchSuggestions';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 12,
  },
  iconText: {
    fontSize: 18,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 4,
  },
  loadingContainer: {
    marginLeft: 8,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  clearIcon: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  searchButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
    backgroundColor: '#007AFF',
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  quickActionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  suggestionsContainer: {
    marginHorizontal: 16,
    marginTop: -8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  suggestionText: {
    fontSize: 16,
    flex: 1,
  },
  suggestionArrow: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 8,
  },
});

export default SearchBar;
