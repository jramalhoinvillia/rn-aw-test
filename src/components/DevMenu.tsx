import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
  Alert,
} from 'react-native';
import {
  Text,
  Switch,
  Divider,
  IconButton,
  useTheme,
  List,
  Badge,
} from 'react-native-paper';
import {useDevMenuStore} from '../store/devMenuStore';
import {usePokemonStore} from '../store/pokemonStore';
import {useThemeStore} from '../store/themeStore';

export const DevMenu: React.FC = () => {
  const theme = useTheme();
  const {
    isVisible,
    hideMenu,
    performanceMetrics,
    networkRequests,
    showPerformanceOverlay,
    showNetworkLogger,
    showStateInspector,
    enableDebugLogs,
    togglePerformanceOverlay,
    toggleNetworkLogger,
    toggleStateInspector,
    toggleDebugLogs,
    clearPerformanceMetrics,
    clearNetworkRequests,
    clearAllData,
  } = useDevMenuStore();

  const pokemonStore = usePokemonStore();
  const {theme: currentTheme, toggleTheme} = useThemeStore();

  const [activeTab, setActiveTab] = useState<
    'main' | 'performance' | 'network' | 'state' | 'device'
  >('main');

  if (!isVisible) {
    return null;
  }

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached Pokemon data. Continue?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            pokemonStore.loadPokemonList(true);
            Alert.alert('Success', 'Cache cleared successfully');
          },
        },
      ],
    );
  };

  const handleClearStorage = () => {
    Alert.alert(
      'Clear All Storage',
      'This will clear ALL app data including favorites. This cannot be undone. Continue?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            clearAllData();
            Alert.alert(
              'Success',
              'All storage cleared. Please restart the app.',
            );
          },
        },
      ],
    );
  };

  const renderMainTab = () => (
    <ScrollView style={styles.tabContent}>
      <List.Section>
        <List.Subheader>Quick Actions</List.Subheader>
        <List.Item
          title="Toggle Theme"
          description={`Current: ${currentTheme}`}
          left={props => <List.Icon {...props} icon="palette" />}
          onPress={toggleTheme}
        />
        <List.Item
          title="Clear Pokemon Cache"
          description="Reload all Pokemon data"
          left={props => <List.Icon {...props} icon="refresh" />}
          onPress={handleClearCache}
        />
        <List.Item
          title="Clear All Storage"
          description="Remove all app data"
          left={props => <List.Icon {...props} icon="delete-forever" />}
          onPress={handleClearStorage}
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader>Debug Tools</List.Subheader>
        <List.Item
          title="Performance Overlay"
          description="Show FPS and memory usage"
          left={props => <List.Icon {...props} icon="speedometer" />}
          right={() => (
            <Switch
              value={showPerformanceOverlay}
              onValueChange={togglePerformanceOverlay}
            />
          )}
        />
        <List.Item
          title="Network Logger"
          description="Log all network requests"
          left={props => <List.Icon {...props} icon="web" />}
          right={() => (
            <View style={styles.switchWithBadge}>
              {networkRequests.length > 0 && (
                <Badge style={styles.badge}>{networkRequests.length}</Badge>
              )}
              <Switch
                value={showNetworkLogger}
                onValueChange={toggleNetworkLogger}
              />
            </View>
          )}
        />
        <List.Item
          title="State Inspector"
          description="View app state in real-time"
          left={props => <List.Icon {...props} icon="code-json" />}
          right={() => (
            <Switch
              value={showStateInspector}
              onValueChange={toggleStateInspector}
            />
          )}
        />
        <List.Item
          title="Debug Console Logs"
          description="Enable detailed logging"
          left={props => <List.Icon {...props} icon="console" />}
          right={() => (
            <Switch value={enableDebugLogs} onValueChange={toggleDebugLogs} />
          )}
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader>App Information</List.Subheader>
        <List.Item
          title="Environment"
          description={__DEV__ ? 'Development' : 'Production'}
          left={props => <List.Icon {...props} icon="information" />}
        />
        <List.Item
          title="Platform"
          description={`${Platform.OS} ${Platform.Version}`}
          left={props => <List.Icon {...props} icon="cellphone" />}
        />
      </List.Section>
    </ScrollView>
  );

  const renderPerformanceTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.sectionHeader}>
        <Text variant="titleMedium">Performance Metrics</Text>
        <IconButton
          icon="delete"
          size={20}
          onPress={clearPerformanceMetrics}
        />
      </View>
      {performanceMetrics.length === 0 ? (
        <View style={styles.emptyState}>
          <Text variant="bodyMedium">No performance metrics recorded</Text>
        </View>
      ) : (
        performanceMetrics
          .slice()
          .reverse()
          .map((metric, index) => (
            <View key={index} style={styles.metricItem}>
              <View style={styles.metricHeader}>
                <Text variant="titleSmall">{metric.type}</Text>
                <Text
                  variant="bodySmall"
                  style={{
                    color:
                      metric.duration < 100
                        ? theme.colors.primary
                        : metric.duration < 500
                          ? theme.colors.secondary
                          : theme.colors.error,
                  }}>
                  {metric.duration}ms
                </Text>
              </View>
              <Text variant="bodySmall" style={styles.metricTime}>
                {new Date(metric.timestamp).toLocaleTimeString()}
              </Text>
              {metric.details && (
                <Text variant="bodySmall" style={styles.metricDetails}>
                  {JSON.stringify(metric.details)}
                </Text>
              )}
            </View>
          ))
      )}
    </ScrollView>
  );

  const renderNetworkTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.sectionHeader}>
        <Text variant="titleMedium">Network Requests</Text>
        <IconButton icon="delete" size={20} onPress={clearNetworkRequests} />
      </View>
      {networkRequests.length === 0 ? (
        <View style={styles.emptyState}>
          <Text variant="bodyMedium">No network requests logged</Text>
        </View>
      ) : (
        networkRequests
          .slice()
          .reverse()
          .map((request, index) => (
            <View key={index} style={styles.requestItem}>
              <View style={styles.requestHeader}>
                <Text variant="titleSmall">{request.method}</Text>
                {request.status && (
                  <Badge
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          request.status < 300
                            ? theme.colors.primary
                            : request.status < 400
                              ? theme.colors.secondary
                              : theme.colors.error,
                      },
                    ]}>
                    {request.status}
                  </Badge>
                )}
              </View>
              <Text variant="bodySmall" numberOfLines={2}>
                {request.url}
              </Text>
              <View style={styles.requestMeta}>
                <Text variant="bodySmall" style={styles.metricTime}>
                  {new Date(request.timestamp).toLocaleTimeString()}
                </Text>
                {request.duration && (
                  <Text variant="bodySmall" style={styles.metricTime}>
                    {request.duration}ms
                  </Text>
                )}
              </View>
              {request.error && (
                <Text variant="bodySmall" style={styles.errorText}>
                  Error: {request.error}
                </Text>
              )}
            </View>
          ))
      )}
    </ScrollView>
  );

  const renderStateTab = () => (
    <ScrollView style={styles.tabContent}>
      <Text variant="titleMedium" style={styles.sectionTitle}>
        App State
      </Text>
      <View style={styles.stateSection}>
        <Text variant="titleSmall">Pokemon Store</Text>
        <Text variant="bodySmall" style={styles.stateText}>
          Total Pokemon: {pokemonStore.pokemons.length}
        </Text>
        <Text variant="bodySmall" style={styles.stateText}>
          Favorites: {pokemonStore.favorites.length}
        </Text>
        <Text variant="bodySmall" style={styles.stateText}>
          Selected Type: {pokemonStore.selectedType || 'None'}
        </Text>
        <Text variant="bodySmall" style={styles.stateText}>
          Loading: {pokemonStore.isLoading ? 'Yes' : 'No'}
        </Text>
        <Text variant="bodySmall" style={styles.stateText}>
          Has More: {pokemonStore.hasMore ? 'Yes' : 'No'}
        </Text>
      </View>

      <Divider style={styles.divider} />

      <View style={styles.stateSection}>
        <Text variant="titleSmall">Theme Store</Text>
        <Text variant="bodySmall" style={styles.stateText}>
          Current Theme: {currentTheme}
        </Text>
      </View>
    </ScrollView>
  );

  const renderDeviceTab = () => (
    <ScrollView style={styles.tabContent}>
      <Text variant="titleMedium" style={styles.sectionTitle}>
        Device Information
      </Text>
      <View style={styles.stateSection}>
        <Text variant="bodySmall" style={styles.stateText}>
          Platform: {Platform.OS}
        </Text>
        <Text variant="bodySmall" style={styles.stateText}>
          OS Version: {Platform.Version}
        </Text>
        <Text variant="bodySmall" style={styles.stateText}>
          Is Development: {__DEV__ ? 'Yes' : 'No'}
        </Text>
      </View>
    </ScrollView>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'performance':
        return renderPerformanceTab();
      case 'network':
        return renderNetworkTab();
      case 'state':
        return renderStateTab();
      case 'device':
        return renderDeviceTab();
      default:
        return renderMainTab();
    }
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      onRequestClose={hideMenu}
      presentationStyle="pageSheet">
      <View
        style={[styles.container, {backgroundColor: theme.colors.background}]}>
        {/* Header */}
        <View
          style={[
            styles.header,
            {backgroundColor: theme.colors.primaryContainer},
          ]}>
          <Text variant="headlineSmall" style={styles.headerTitle}>
            Developer Menu
          </Text>
          <IconButton icon="close" size={24} onPress={hideMenu} />
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'main' && {
                borderBottomColor: theme.colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => setActiveTab('main')}>
            <Text
              variant="labelLarge"
              style={{
                color:
                  activeTab === 'main'
                    ? theme.colors.primary
                    : theme.colors.onSurface,
              }}>
              Main
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'performance' && {
                borderBottomColor: theme.colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => setActiveTab('performance')}>
            <Text
              variant="labelLarge"
              style={{
                color:
                  activeTab === 'performance'
                    ? theme.colors.primary
                    : theme.colors.onSurface,
              }}>
              Performance
            </Text>
            {performanceMetrics.length > 0 && (
              <Badge style={styles.tabBadge}>{performanceMetrics.length}</Badge>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'network' && {
                borderBottomColor: theme.colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => setActiveTab('network')}>
            <Text
              variant="labelLarge"
              style={{
                color:
                  activeTab === 'network'
                    ? theme.colors.primary
                    : theme.colors.onSurface,
              }}>
              Network
            </Text>
            {networkRequests.length > 0 && (
              <Badge style={styles.tabBadge}>{networkRequests.length}</Badge>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'state' && {
                borderBottomColor: theme.colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => setActiveTab('state')}>
            <Text
              variant="labelLarge"
              style={{
                color:
                  activeTab === 'state'
                    ? theme.colors.primary
                    : theme.colors.onSurface,
              }}>
              State
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'device' && {
                borderBottomColor: theme.colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => setActiveTab('device')}>
            <Text
              variant="labelLarge"
              style={{
                color:
                  activeTab === 'device'
                    ? theme.colors.primary
                    : theme.colors.onSurface,
              }}>
              Device
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {renderTabContent()}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingTop: Platform.OS === 'ios' ? 48 : 8,
  },
  headerTitle: {
    fontWeight: 'bold',
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  tabContent: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  sectionTitle: {
    padding: 16,
    paddingBottom: 8,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  metricItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  metricTime: {
    opacity: 0.6,
    marginTop: 4,
  },
  metricDetails: {
    marginTop: 4,
    opacity: 0.8,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  requestItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  requestMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  statusBadge: {
    alignSelf: 'flex-start',
  },
  errorText: {
    color: '#d32f2f',
    marginTop: 4,
  },
  stateSection: {
    padding: 16,
  },
  stateText: {
    marginTop: 8,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  divider: {
    marginVertical: 16,
  },
  switchWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    marginRight: 8,
  },
});
