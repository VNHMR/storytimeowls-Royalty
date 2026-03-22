import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { useTheme } from '../constants/theme/ThemeContext';
import { createThemedStyle } from '../constants/theme/themeUtils';

interface ThemedButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export const ThemedButton: React.FC<ThemedButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
}) => {
  const { theme } = useTheme();
  const styles = createThemedStyle(theme);

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...(variant === 'primary' && styles.button),
      ...(variant === 'secondary' && styles.buttonSecondary),
      ...(variant === 'outline' && styles.buttonOutline),
      ...(disabled && {
        backgroundColor: theme.colors.disabled,
        borderColor: theme.colors.disabled,
      }),
      ...(fullWidth && {
        width: '100%',
      }),
    };

    const sizeStyles: Record<string, ViewStyle> = {
      small: {
        padding: theme.spacing.sm,
      },
      medium: {
        padding: theme.spacing.md,
      },
      large: {
        padding: theme.spacing.lg,
      },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
    };
  };

  const getTextStyle = () => {
    return {
      ...(variant === 'outline' ? styles.buttonTextOutline : styles.buttonText),
      ...(disabled && {
        color: theme.colors.textTertiary,
      }),
    };
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' ? theme.colors.primary : '#FFFFFF'}
          size="small"
        />
      ) : (
        <Text style={getTextStyle()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}; 