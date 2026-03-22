import React from 'react';
import { Platform, Text } from 'react-native';

const CustomIonicons = ({ name, size = 20, color = '#000', style, ...props }) => {
  console.log(`CustomIonicons: Trying to render icon ${name} on ${Platform.OS}`);

  // 🔹 Map of unified Ionicon names → old v4 names for iOS
  const nameMap = {
    'chevron-forward': 'ios-arrow-forward',
    'chevron-back': 'ios-arrow-back',
    'chevron-down-outline': 'ios-arrow-down',
    'arrow-back': 'ios-arrow-back',
    'arrow-forward': 'ios-arrow-forward',
    'home': 'ios-home',
    'settings': 'ios-settings',
    'person': 'ios-person',
    'add': 'ios-add',
    'close': 'ios-close',
    'menu': 'ios-menu',
    'heart': 'ios-heart',
    'search': 'ios-search',
    'information-circle': 'ios-information-circle',
    'person-outline': 'person',
    'card-outline': 'card',
    'settings-outline': 'settings',
    'log-out-outline': 'log-out',
    'lock-closed-outline': 'ios-lock',
    'mail-outline': 'ios-mail',
    'share-outline': 'ios-share',
    'document-text-outline': 'ios-document', // or ios-document
    'shield-checkmark-outline': 'ios-checkmark-circle-outline', // or ios-shield
    'person-remove-outline': 'ios-remove-circle-outline', // or ios-person
    'add-outline': 'ios-add-circle-outline',
    'calendar-outline': 'ios-calendar',
    // ➕ add more as needed for your app
  };

  // For iOS (Ionicons v4), translate unified names to ios-* equivalents
  const resolvedName = Platform.OS === 'ios' ? (nameMap[name] || name) : name;

  try {
    if (Platform.OS === 'ios') {
      const IoniconsIOS = require('react-native-ionicons').default;
      console.log('CustomIonicons: Using react-native-ionicons for iOS');
      return (
        <IoniconsIOS
          name={resolvedName}
          size={size}
          color={color}
          style={style}
          {...props}
        />
      );
    } else {
      const IoniconsAndroid = require('react-native-vector-icons/Ionicons').default;
      console.log('CustomIonicons: Using react-native-vector-icons for Android');
      return (
        <IoniconsAndroid
          name={resolvedName}
          size={size}
          color={color}
          style={style}
          {...props}
        />
      );
    }
  } catch (error) {
    console.log('CustomIonicons: Primary method failed:', error);
    // 🔸 Fallback to react-native-vector-icons
    try {
      const IoniconsFallback = require('react-native-vector-icons/Ionicons').default;
      console.log('CustomIonicons: Using fallback react-native-vector-icons');
      return (
        <IoniconsFallback
          name={resolvedName}
          size={size}
          color={color}
          style={style}
          {...props}
        />
      );
    } catch (fallbackError) {
      console.log('CustomIonicons: All methods failed:', fallbackError);
      // ❌ Last resort fallback
      return <Text style={[{ fontSize: size, color }, style]}>?</Text>;
    }
  }
};

export default CustomIonicons;
