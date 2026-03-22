import { StyleSheet } from 'react-native';
import { Theme } from './theme';

export const createThemedStyle = (theme: Theme) => {
  return StyleSheet.create({
    // Layout
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    center: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    
    // Typography
    text: {
      color: theme.colors.text,
      fontSize: theme.typography.fontSize.md,
      fontFamily: theme.typography.fontFamily.regular,
      lineHeight: theme.typography.lineHeight.md,
    },
    textSecondary: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      fontFamily: theme.typography.fontFamily.regular,
      lineHeight: theme.typography.lineHeight.sm,
    },
    textTertiary: {
      color: theme.colors.textTertiary,
      fontSize: theme.typography.fontSize.xs,
      fontFamily: theme.typography.fontFamily.regular,
      lineHeight: theme.typography.lineHeight.xs,
    },
    heading1: {
      color: theme.colors.text,
      fontSize: theme.typography.fontSize.xxxl,
      fontFamily: theme.typography.fontFamily.bold,
      lineHeight: theme.typography.lineHeight.xxxl,
    },
    heading2: {
      color: theme.colors.text,
      fontSize: theme.typography.fontSize.xxl,
      fontFamily: theme.typography.fontFamily.bold,
      lineHeight: theme.typography.lineHeight.xxl,
    },
    heading3: {
      color: theme.colors.text,
      fontSize: theme.typography.fontSize.xl,
      fontFamily: theme.typography.fontFamily.medium,
      lineHeight: theme.typography.lineHeight.xl,
    },
    
    // Cards
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.metrics.baseRadius,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    cardElevated: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.metrics.baseRadius,
      padding: theme.spacing.md,
      shadowColor: theme.colors.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    
    // Buttons
    button: {
      backgroundColor: theme.colors.primary,
      padding: theme.spacing.md,
      borderRadius: theme.metrics.baseRadius,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonSecondary: {
      backgroundColor: theme.colors.secondary,
      padding: theme.spacing.md,
      borderRadius: theme.metrics.baseRadius,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonOutline: {
      backgroundColor: 'transparent',
      padding: theme.spacing.md,
      borderRadius: theme.metrics.baseRadius,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    buttonText: {
      color: '#FFFFFF',
      fontSize: theme.typography.fontSize.md,
      fontFamily: theme.typography.fontFamily.medium,
      lineHeight: theme.typography.lineHeight.md,
    },
    buttonTextOutline: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.md,
      fontFamily: theme.typography.fontFamily.medium,
      lineHeight: theme.typography.lineHeight.md,
    },
    
    // Inputs
    input: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.metrics.baseRadius,
      padding: theme.spacing.md,
      color: theme.colors.text,
      fontSize: theme.typography.fontSize.md,
      fontFamily: theme.typography.fontFamily.regular,
    },
    inputLabel: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      fontFamily: theme.typography.fontFamily.medium,
      marginBottom: theme.spacing.xs,
    },
    
    // Dividers
    divider: {
      height: 1,
      backgroundColor: theme.colors.divider,
      marginVertical: theme.spacing.md,
    },
    
    // Status indicators
    statusSuccess: {
      color: theme.colors.success,
    },
    statusError: {
      color: theme.colors.error,
    },
    statusWarning: {
      color: theme.colors.warning,
    },
    statusInfo: {
      color: theme.colors.info,
    },
  });
};

export const getSpacing = (theme: Theme, size: keyof typeof theme.spacing) => {
  return theme.spacing[size];
};

export const getFontSize = (theme: Theme, size: keyof typeof theme.typography.fontSize) => {
  return theme.typography.fontSize[size];
};

export const getColor = (theme: Theme, color: keyof typeof theme.colors) => {
  return theme.colors[color];
}; 