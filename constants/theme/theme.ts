import { Dimensions } from "react-native";
import { Platform } from "react-native";

const { width, height } = Dimensions.get("window");

// Platform-specific font selection
const getPlatformFonts = () => {
  if (Platform.OS === 'ios') {
    return {
      fontFamily: {
        regular: "ComicSansMS",
        medium: "ComicSansMS",
        bold: "ComicSansMS-Bold",
        itallic: "ComicSansMS-Italic",
        boldItallic: "ComicSansMS-BoldItalic"
      },
      fontFamilySecondary: {
        regular: "Inter18pt-Regular",
        medium: "Inter18pt-Medium",
        semibold: "Inter18pt-SemiBold",
        bold: "Inter18pt-Bold",
        itallic: "Inter18pt-Italic",
        light: "Inter18pt-Light",
        black: "Inter18pt-Black"
      },
    };
  } else if (Platform.OS === 'android') {
    return {
      fontFamily: {
        regular: "ComicSansMS3",
        medium: "ComicSansMS3",
        bold: "design.graffiti.comicsansmsgras",
        itallic: "comici",
        boldItallic: "comicz"
      },
      fontFamilySecondary: {
        regular: "Inter_18pt-Regular",
        medium: "Inter_18pt-Medium",
        semibold: "Inter_18pt-SemiBold",
        bold: "Inter_18pt-Bold",
        itallic: "Inter_18pt-Italic",
        light: "Inter_18pt-Light"
      }
    };
  } else {
    // Web or other platforms - use system fonts
    return {
      fontFamily: {
        regular: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        medium: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        bold: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        itallic: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        boldItallic: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      },
      fontFamilySecondary: {
        regular: "Inter, system-ui, sans-serif",
        medium: "Inter, system-ui, sans-serif",
        semibold: "Inter, system-ui, sans-serif",
        bold: "Inter, system-ui, sans-serif",
        itallic: "Inter, system-ui, sans-serif",
        light: "Inter, system-ui, sans-serif"
      }
    };
  }
};

const platformFonts = getPlatformFonts();

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  fontFamily: platformFonts.fontFamily,
  fontFamilySecondary: platformFonts.fontFamilySecondary,
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  lineHeight: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 28,
    xl: 32,
    xxl: 36,
    xxxl: 40,
  },
};

export const metrics = {
  screenWidth: width,
  screenHeight: height,
  baseRadius: 8,
  basePadding: 16,
};

// Responsive sizing for components
export const componentSizes = {
  bookCard: {
    mobile: {
      width: 160,
      height: 140,
    },
    tablet: {
      width: 200,
      height: 180,
    },
  },
  bookImage: {
    mobile: {
      width: 160,
      height: 140,
    },
    tablet: {
      width: 200,
      height: 180,
    },
  },
  childAvatar: {
    mobile: {
      width: 30,
      height: 30,
    },
    tablet: {
      width: 36,
      height: 36,
    },
  },
  bookViewAvatar: {
    mobile: {
      width: 180,
      height: 180,
    },
    tablet: {
      width: 380,
      height: 380,
    },
  },
  audioPlayerImage: {
    mobile: {
      width: 44,
      height: 44,
    },
    tablet: {
      width: 66,
      height: 66,
    },
  },
};

export const lightTheme = {
  colors: {
    // Primary colors
    primary: "#1482C6", // Light Blue
    secondary: "#E72F39", // Amber

    // Background colors
    background: "#FFFFFF",
    surface: "#F5F5F5",

    // Text colors
    text: "#121A33", // Dark Grey
    textSecondary: "#6b707f", // Medium Grey
    textTertiary: "#cecfd4", // Light Grey

    // Status colors
    success: "#39D039", // Green
    error: "#C30D00", // Red
    warning: "#FF9800", // Orange
    info: "#2196F3", // Blue

    // Border and divider colors
    border: "#E0E0E0",
    divider: "#EEEEEE",

    // Additional colors
    disabled: "#BDBDBD",
    placeholder: "#9E9E9E",
    overlay: "rgba(0, 0, 0, 0.5)",

    // Design specific colors
    blue: "#2196F3",
    lightBlue: "#03A9F4",
    indigo: "#3F51B5",
    purple: "#9C27B0",
    deepPurple: "#673AB7",
    cyan: "#00BCD4",
    teal: "#009688",
    green: "#4CAF50",
    lightGreen: "#8BC34A",
    lime: "#CDDC39",
    yellow: "#FFEB3B",
    amber: "#FFC107",
    orange: "#FF9800",
    deepOrange: "#FF5722",
    red: "#F44336",
    pink: "#E91E63",
    brown: "#795548",
    grey: "#9E9E9E",
    blueGrey: "#607D8B",
  },
  spacing,
  typography,
  metrics,
  componentSizes,
};

export const darkTheme = {
  colors: {
    // Primary colors
    primary: "#29B6F6", // Lighter Blue
    secondary: "#FFCA28", // Lighter Amber

    // Background colors
    background: "#121212",
    surface: "#1E1E1E",

    // Text colors
    text: "#FFFFFF",
    textSecondary: "#B3B3B3",
    textTertiary: "#808080",

    // Status colors
    success: "#66BB6A",
    error: "#EF5350",
    warning: "#FFA726",
    info: "#42A5F5",

    // Border and divider colors
    border: "#333333",
    divider: "#2C2C2C",

    // Additional colors
    disabled: "#666666",
    placeholder: "#757575",
    overlay: "rgba(0, 0, 0, 0.7)",

    // Design specific colors (adjusted for dark mode)
    blue: "#42A5F5",
    lightBlue: "#29B6F6",
    indigo: "#5C6BC0",
    purple: "#AB47BC",
    deepPurple: "#7E57C2",
    cyan: "#26C6DA",
    teal: "#26A69A",
    green: "#66BB6A",
    lightGreen: "#9CCC65",
    lime: "#DCE775",
    yellow: "#FFEE58",
    amber: "#FFCA28",
    orange: "#FFA726",
    deepOrange: "#FF7043",
    red: "#EF5350",
    pink: "#EC407A",
    brown: "#8D6E63",
    grey: "#BDBDBD",
    blueGrey: "#78909C",
  },
  spacing,
  typography,
  metrics,
  componentSizes,
};

export type Theme = typeof lightTheme;
