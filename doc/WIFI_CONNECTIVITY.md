# WiFi Connectivity Feature

This document describes the WiFi connectivity detection feature implemented in the app.

## Overview

The app now displays a message to users when they are not connected to WiFi. This feature helps ensure users are aware of their connection status and can make informed decisions about data usage.

## Components

### 1. WiFi Service (`services/wifiService.js`)

A singleton service that:
- Monitors network connectivity using `@react-native-community/netinfo`
- Specifically detects WiFi connections (not cellular or other connection types)
- Provides real-time status updates to components
- Manages listeners for WiFi status changes

**Key Methods:**
- `init()` - Initialize WiFi monitoring
- `checkWiFiStatus()` - Check current WiFi status
- `addListener(callback)` - Add listener for WiFi status changes
- `getWiFiStatus()` - Get current WiFi connection status
- `destroy()` - Clean up resources

### 2. WiFi Status Modal (`components/WiFiStatusModal.jsx`)

A modal component that:
- Automatically appears when user is not connected to WiFi
- Displays a user-friendly message explaining the WiFi requirement
- Provides "Check Again" button to retry connection check
- Allows users to "Continue Anyway" if they choose to proceed
- Uses the app's theme system for consistent styling

**Features:**
- Responsive design for both phone and tablet
- Themed styling that matches app design
- Non-blocking modal (users can dismiss and continue)
- Real-time status updates

### 3. App Integration (`App.jsx`)

The WiFi status modal is integrated into the main app component:
- Renders globally so it appears on any screen
- Positioned after the global loader but before navigation
- Automatically initializes when the app starts

## How It Works

1. **Initialization**: When the app starts, the WiFi service initializes and checks the current network status
2. **Monitoring**: The service continuously monitors network changes using NetInfo
3. **Detection**: When the connection type changes, it specifically checks if it's WiFi
4. **Notification**: If WiFi status changes, all registered listeners are notified
5. **Display**: The modal automatically shows/hides based on WiFi connection status

## User Experience

- **WiFi Connected**: No modal appears, app functions normally
- **Not WiFi (Cellular/Other)**: Modal appears with message and options
- **No Connection**: Modal appears with message and options
- **Connection Restored**: Modal automatically disappears

## Configuration

The feature is enabled by default and requires no additional configuration. The modal will appear whenever the user is not connected to WiFi.

## Testing

Unit tests are included in `__tests__/wifiService.test.js` that verify:
- Service initialization
- WiFi connection detection
- Listener notifications
- Resource cleanup

## Dependencies

- `@react-native-community/netinfo` - For network connectivity detection
- React Native core components - For UI elements
- App theme system - For consistent styling

## Future Enhancements

Potential improvements could include:
- Configurable WiFi requirement (some features might work on cellular)
- Different messages for different connection types
- Settings to disable the feature
- Analytics on WiFi usage patterns
