import wifiService from '../services/wifiService';

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(),
  addEventListener: jest.fn(),
}));

describe('WiFiService', () => {
  beforeEach(() => {
    // Reset the service state
    wifiService.destroy();
    jest.clearAllMocks();
  });

  afterEach(() => {
    wifiService.destroy();
  });

  test('should initialize correctly', () => {
    wifiService.init();
    expect(wifiService.isInitialized).toBe(true);
  });

  test('should detect WiFi connection correctly', () => {
    const mockState = {
      isConnected: true,
      type: 'wifi',
    };

    const isWiFi = wifiService.isWiFiConnection(mockState);
    expect(isWiFi).toBe(true);
  });

  test('should detect non-WiFi connection correctly', () => {
    const mockState = {
      isConnected: true,
      type: 'cellular',
    };

    const isWiFi = wifiService.isWiFiConnection(mockState);
    expect(isWiFi).toBe(false);
  });

  test('should detect disconnected state correctly', () => {
    const mockState = {
      isConnected: false,
      type: 'none',
    };

    const isWiFi = wifiService.isWiFiConnection(mockState);
    expect(isWiFi).toBe(false);
  });

  test('should notify listeners when WiFi status changes', () => {
    const mockListener = jest.fn();
    wifiService.addListener(mockListener);

    // Simulate WiFi connection
    wifiService.handleNetworkStateChange({
      isConnected: true,
      type: 'wifi',
    });

    expect(mockListener).toHaveBeenCalledWith(true);
  });

  test('should clean up resources on destroy', () => {
    const mockListener = jest.fn();
    wifiService.addListener(mockListener);
    wifiService.init();

    wifiService.destroy();

    expect(wifiService.isInitialized).toBe(false);
    expect(wifiService.listeners).toHaveLength(0);
  });
});
