import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { useTheme } from '../constants/theme/ThemeContext';
import wifiService from '../services/wifiService';
import { typography } from '../constants/theme/theme';
import { isTablet } from '../utils/responsive';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const WiFiStatusModal = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isWiFiConnected, setIsWiFiConnected] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    // Initialize WiFi service
    wifiService.init();

    // Add listener for WiFi status changes
    const unsubscribe = wifiService.addListener((connected) => {
      setIsWiFiConnected(connected);
      setIsVisible(!connected);
    });

    // Check initial status
    const checkInitialStatus = async () => {
      const status = wifiService.getWiFiStatus();
      if (status.isInitialized) {
        setIsWiFiConnected(status.isConnected);
        setIsVisible(!status.isConnected);
      }
    };

    checkInitialStatus();

    return () => {
      unsubscribe();
    };
  }, []);

  const handleRetry = () => {
    wifiService.checkWiFiStatus();
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleDismiss}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.iconContainer}>
            <Text style={[styles.wifiIcon, { color: theme.colors.error }]}>📶</Text>
          </View>
          
          <Text style={[styles.title, { color: theme.colors.text }, typography.h3]}>
            WiFi Connection Required
          </Text>
          
          <Text style={[styles.message, { color: theme.colors.textSecondary }, typography.body1]}>
            Please connect to a WiFi network to use this app. Some features may not work properly on cellular data.
          </Text>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleRetry}
              activeOpacity={0.8}
            >
              <Text style={[styles.buttonText, { color: theme.colors.onPrimary }, typography.button]}>
                Check Again
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.dismissButton, { borderColor: theme.colors.border }]}
              onPress={handleDismiss}
              activeOpacity={0.8}
            >
              <Text style={[styles.dismissButtonText, { color: theme.colors.text }, typography.button]}>
                Continue Anyway
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: isTablet() ? 400 : screenWidth * 0.9,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  iconContainer: {
    marginBottom: 16,
  },
  wifiIcon: {
    fontSize: 48,
    textAlign: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '600',
  },
  message: {
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  retryButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '600',
  },
  dismissButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissButtonText: {
    fontWeight: '500',
  },
});

export default WiFiStatusModal;
