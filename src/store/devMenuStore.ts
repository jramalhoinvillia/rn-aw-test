import {create} from 'zustand';
import {Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PerformanceMetric {
  timestamp: number;
  type: string;
  duration: number;
  details?: any;
}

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

interface DevMenuState {
  isVisible: boolean;
  isDevelopment: boolean;
  performanceMetrics: PerformanceMetric[];
  networkRequests: NetworkRequest[];
  showPerformanceOverlay: boolean;
  showNetworkLogger: boolean;
  showStateInspector: boolean;
  enableDebugLogs: boolean;
  
  // Actions
  toggleMenu: () => void;
  showMenu: () => void;
  hideMenu: () => void;
  addPerformanceMetric: (metric: Omit<PerformanceMetric, 'timestamp'>) => void;
  addNetworkRequest: (request: Omit<NetworkRequest, 'id' | 'timestamp'>) => void;
  updateNetworkRequest: (id: string, updates: Partial<NetworkRequest>) => void;
  clearPerformanceMetrics: () => void;
  clearNetworkRequests: () => void;
  togglePerformanceOverlay: () => void;
  toggleNetworkLogger: () => void;
  toggleStateInspector: () => void;
  toggleDebugLogs: () => void;
  clearAllData: () => void;
}

export const useDevMenuStore = create<DevMenuState>((set, get) => ({
  isVisible: false,
  isDevelopment: __DEV__,
  performanceMetrics: [],
  networkRequests: [],
  showPerformanceOverlay: false,
  showNetworkLogger: false,
  showStateInspector: false,
  enableDebugLogs: __DEV__,

  toggleMenu: () => set(state => ({isVisible: !state.isVisible})),
  
  showMenu: () => set({isVisible: true}),
  
  hideMenu: () => set({isVisible: false}),

  addPerformanceMetric: metric =>
    set(state => ({
      performanceMetrics: [
        ...state.performanceMetrics.slice(-99),
        {
          ...metric,
          timestamp: Date.now(),
        },
      ],
    })),

  addNetworkRequest: request => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    set(state => ({
      networkRequests: [
        ...state.networkRequests.slice(-49),
        {
          ...request,
          id,
          timestamp: Date.now(),
        },
      ],
    }));
    return id;
  },

  updateNetworkRequest: (id, updates) =>
    set(state => ({
      networkRequests: state.networkRequests.map(req =>
        req.id === id ? {...req, ...updates} : req,
      ),
    })),

  clearPerformanceMetrics: () => set({performanceMetrics: []}),

  clearNetworkRequests: () => set({networkRequests: []}),

  togglePerformanceOverlay: () =>
    set(state => ({showPerformanceOverlay: !state.showPerformanceOverlay})),

  toggleNetworkLogger: () =>
    set(state => ({showNetworkLogger: !state.showNetworkLogger})),

  toggleStateInspector: () =>
    set(state => ({showStateInspector: !state.showStateInspector})),

  toggleDebugLogs: () =>
    set(state => ({enableDebugLogs: !state.enableDebugLogs})),

  clearAllData: async () => {
    try {
      await AsyncStorage.clear();
      set({
        performanceMetrics: [],
        networkRequests: [],
      });
    } catch (error) {
      console.error('Failed to clear AsyncStorage:', error);
    }
  },
}));

// Helper hook for logging performance
export const usePerformanceLogger = () => {
  const addMetric = useDevMenuStore(state => state.addPerformanceMetric);
  const enableDebugLogs = useDevMenuStore(state => state.enableDebugLogs);

  return {
    logPerformance: (type: string, duration: number, details?: any) => {
      if (enableDebugLogs) {
        console.log(`[Performance] ${type}: ${duration}ms`, details);
      }
      addMetric({type, duration, details});
    },
  };
};

// Helper hook for network logging
export const useNetworkLogger = () => {
  const addRequest = useDevMenuStore(state => state.addNetworkRequest);
  const updateRequest = useDevMenuStore(state => state.updateNetworkRequest);
  const enableDebugLogs = useDevMenuStore(state => state.enableDebugLogs);

  return {
    logRequest: (url: string, method: string, requestData?: any) => {
      if (enableDebugLogs) {
        console.log(`[Network] ${method} ${url}`, requestData);
      }
      return addRequest({url, method, requestData});
    },
    logResponse: (
      id: string,
      status: number,
      duration: number,
      responseData?: any,
    ) => {
      if (enableDebugLogs) {
        console.log(
          `[Network] Response ${status} (${duration}ms)`,
          responseData,
        );
      }
      updateRequest(id, {status, duration, responseData});
    },
    logError: (id: string, error: string) => {
      if (enableDebugLogs) {
        console.error(`[Network] Error:`, error);
      }
      updateRequest(id, {error});
    },
  };
};
