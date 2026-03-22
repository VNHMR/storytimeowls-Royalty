// utils/responsive.js
import { Dimensions, PixelRatio, Platform } from "react-native";

const { width, height } = Dimensions.get("window");

// Guideline sizes are based on standard ~5" screen mobile device
const guidelineBaseWidth = 350;
const guidelineBaseHeight = 680;

const scale = (size) => (width / guidelineBaseWidth) * size;
const verticalScale = (size) => (height / guidelineBaseHeight) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const isTablet = () => {
  if (Platform.OS === "ios") {
    return Platform.isPad;
  }
  
  // For Android: Use the SMALLER dimension to detect tablets
  // Tablets have a smaller dimension typically >= 600 dp
  // Phones (even large ones like S22 Ultra) have smaller dimension ~360-430 dp
  // 
  // Get fresh dimensions in case orientation changed since module load
  const { width: currentWidth, height: currentHeight } = Dimensions.get("window");
  const smallerDimension = Math.min(currentWidth, currentHeight);
  
  // Threshold: 600 dp is the standard breakpoint for tablets
  // - S22 Ultra: min(360, 772) = 360 dp → NOT a tablet
  // - Galaxy Tab S8: min(800, 1280) = 800 dp → IS a tablet
  // - iPad-like tablets: min(600+, 800+) = 600+ dp → IS a tablet
  return smallerDimension >= 600;
};

export { scale, verticalScale, moderateScale, isTablet, width, height };
