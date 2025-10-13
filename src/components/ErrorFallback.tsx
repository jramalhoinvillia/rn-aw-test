/**
 * ErrorFallback Component
 * 
 * User-friendly error UI displayed when an error is caught by ErrorBoundary.
 * Provides information about the error and options to recover.
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from './Button';
import { useThemeStore } from '../store/themeStore';

interface ErrorFallbackProps {
  error: Error;
  onReset: () => void;
  showDetails?: boolean;
}

/**
 * ErrorFallback - Displays user-friendly error message with recovery options
 */
export const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  onReset,
  showDetails = __DEV__,
}) => {
  const { isDarkMode } = useThemeStore();
  const [showFullError, setShowFullError] = React.useState(false);

  const backgroundColor = isDarkMode ? '#1a1a1a' : '#ffffff';
  const textColor = isDarkMode ? '#ffffff' : '#000000';
  const errorColor = isDarkMode ? '#ff6b6b' : '#dc3545';
  const borderColor = isDarkMode ? '#3a3a3a' : '#e1e5e9';

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Error Icon */}
        <View style={[styles.iconContainer, { backgroundColor: errorColor }]}>
          <Text style={styles.iconText}>⚠️</Text>
        </View>

        {/* Error Title */}
        <Text style={[styles.title, { color: textColor }]}>
          Oops! Something went wrong
        </Text>

        {/* Error Description */}
        <Text style={[styles.description, { color: textColor }]}>
          We encountered an unexpected error. Don't worry, your data is safe.
        </Text>

        {/* Error Message */}
        <View style={[styles.errorBox, { backgroundColor: isDarkMode ? '#2a2a2a' : '#f8f9fa', borderColor }]}>
          <Text style={[styles.errorTitle, { color: errorColor }]}>
            Error Details
          </Text>
          <Text style={[styles.errorMessage, { color: textColor }]} numberOfLines={showFullError ? undefined : 3}>
            {error.message || 'An unknown error occurred'}
          </Text>
          {showDetails && (
            <Button
              title={showFullError ? 'Show Less' : 'Show More'}
              onPress={() => setShowFullError(!showFullError)}
              variant="text"
              style={styles.showMoreButton}
            />
          )}
        </View>

        {/* Stack Trace (only in development) */}
        {showDetails && showFullError && error.stack && (
          <View style={[styles.stackBox, { backgroundColor: isDarkMode ? '#2a2a2a' : '#f8f9fa', borderColor }]}>
            <Text style={[styles.stackTitle, { color: textColor }]}>
              Stack Trace
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text style={[styles.stackTrace, { color: isDarkMode ? '#a0a0a0' : '#6c757d' }]}>
                {error.stack}
              </Text>
            </ScrollView>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            title="Try Again"
            onPress={onReset}
            variant="primary"
            style={styles.button}
          />
        </View>

        {/* Help Text */}
        <Text style={[styles.helpText, { color: isDarkMode ? '#a0a0a0' : '#6c757d' }]}>
          If this problem persists, please contact support or restart the app.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  iconText: {
    fontSize: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  errorBox: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
  showMoreButton: {
    marginTop: 8,
  },
  stackBox: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    maxHeight: 200,
  },
  stackTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  stackTrace: {
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 16,
  },
  button: {
    width: '100%',
  },
  helpText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
