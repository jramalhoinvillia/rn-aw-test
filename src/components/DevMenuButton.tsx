import React from 'react';
import {StyleSheet, Platform} from 'react-native';
import {FAB, useTheme} from 'react-native-paper';
import {useDevMenuStore} from '../store/devMenuStore';

export const DevMenuButton: React.FC = () => {
  const theme = useTheme();
  const {isDevelopment, showMenu} = useDevMenuStore();

  if (!isDevelopment) {
    return null;
  }

  return (
    <FAB
      icon="tools"
      style={[styles.fab, {backgroundColor: theme.colors.primaryContainer}]}
      onPress={showMenu}
      label="Dev"
      small
    />
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    bottom: Platform.OS === 'ios' ? 100 : 80,
    elevation: 4,
    zIndex: 999,
  },
});
