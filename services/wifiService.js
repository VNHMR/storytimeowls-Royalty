import NetInfo from "@react-native-community/netinfo";
import { Platform } from "react-native";

/**
 * WiFi connectivity service
 * Provides methods to check WiFi connection status and listen for changes
 */
class WiFiService {
  constructor() {
    this.listeners = [];
    this.isWiFiConnected = false;
    this.isInitialized = false;
  }

  /**
   * Initialize WiFi monitoring
   */
  init() {
    if (this.isInitialized) return;
    
    this.isInitialized = true;
    
    // Get initial state
    this.checkWiFiStatus();
    
    // Listen for network state changes
    this.unsubscribe = NetInfo.addEventListener((state) => {
      this.handleNetworkStateChange(state);
    });
  }

  /**
   * Check current WiFi status
   */
  async checkWiFiStatus() {
    try {
      const state = await NetInfo.fetch();
      this.handleNetworkStateChange(state);
    } catch (error) {
      console.error("Error checking WiFi status:", error);
    }
  }

  /**
   * Handle network state changes
   */
  handleNetworkStateChange(state) {
    const wasWiFiConnected = this.isWiFiConnected;
    
    // Check if connected to WiFi specifically
    this.isWiFiConnected = this.isWiFiConnection(state);
    
    // Notify listeners if WiFi status changed
    if (wasWiFiConnected !== this.isWiFiConnected) {
      this.notifyListeners();
    }
  }

  /**
   * Determine if the current connection is WiFi
   */
  isWiFiConnection(state) {
    if (!state || !state.isConnected) {
      return false;
    }

    // Check connection type
    if (state.type === 'wifi') {
      return true;
    }

    // For cellular connections, we consider it not WiFi
    if (state.type === 'cellular') {
      return false;
    }

    // For other connection types (ethernet, etc.), we consider it not WiFi
    return false;
  }

  /**
   * Get current WiFi connection status
   */
  getWiFiStatus() {
    return {
      isConnected: this.isWiFiConnected,
      isInitialized: this.isInitialized
    };
  }

  /**
   * Add a listener for WiFi status changes
   */
  addListener(callback) {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  /**
   * Notify all listeners of WiFi status change
   */
  notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.isWiFiConnected);
      } catch (error) {
        console.error("Error in WiFi status listener:", error);
      }
    });
  }

  /**
   * Clean up resources
   */
  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
    this.listeners = [];
    this.isInitialized = false;
  }
}

// Export singleton instance
export default new WiFiService();
