import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from "react-native";
import { COLORS, icons } from "../constants";
import Strings from "../services/strings";
import { typography } from "../constants/theme/theme";
import EvilIcons from "react-native-vector-icons/EvilIcons";
import { isTablet } from "../utils/responsive";

const Header = ({
  onBack,
  onSearch,
  onInfo,
  isSearch = false,
  isInfo = false,
  isTitle = false,
  title = null,
  isSubtitle = false,
  subtitle = null,
  customRightIcon: homeIcon,
  onCustomRightIconPress: onHomeIcon,
}) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const tablet = isTablet();
  return (
    <View
      style={[
        styles.headerContainer,
        {
          width: isLandscape
            ? tablet
              ? "100%"
              : "100%"
            : tablet
            ? "100%"
            : "100%",
          alignSelf: isLandscape || tablet ? "center" : "auto",
        },
      ]}
    >
      <TouchableOpacity style={styles.leftIcon} onPress={onBack}>
        <View style={styles.iconCircle}>
          <Image source={icons.black_back_arrow} style={styles.icon} />
        </View>
      </TouchableOpacity>
      <View style={styles.centerContainer} pointerEvents="none">
        {isTitle && (
          <View style={styles.titleContainer}>
            {title && title.includes(" ") ? (
              // Multi-word title - split into 2 lines
              <>
                <Text style={styles.headerText}>
                  {title
                    .split(" ")
                    .slice(0, Math.ceil(title.split(" ").length / 2))
                    .join(" ")}
                </Text>
                <Text style={styles.headerText}>
                  {title
                    .split(" ")
                    .slice(Math.ceil(title.split(" ").length / 2))
                    .join(" ")}
                </Text>
              </>
            ) : (
              // Single word title - display normally
              <Text style={styles.headerText}>{title || ""}</Text>
            )}
          </View>
        )}
        {isSubtitle && <Text style={styles.headerText2}>{subtitle || ""}</Text>}
      </View>
      <View style={styles.rightIcons}>
        {isSearch && (
          <TouchableOpacity onPress={onSearch} style={styles.iconButton}>
            <View style={styles.iconCircle}>
              <EvilIcons
                name="search"
                color="rgba(102, 103, 104, 1)"
                size={30}
              />
            </View>
          </TouchableOpacity>
        )}
        {isInfo && (
          <TouchableOpacity
            onPress={onInfo}
            style={styles.iconButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <View style={styles.iconCircle}>
              <Image source={icons.info_icon3} style={styles.icon} />
            </View>
          </TouchableOpacity>
        )}
        {homeIcon && (
          <TouchableOpacity
            onPress={onHomeIcon}
            style={styles.iconButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <View style={styles.iconCircle}>
              <Image source={homeIcon} style={styles.icon} />
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    marginTop: 5,
  },
  leftIcon: {
    zIndex: 2,
  },
  centerContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  titleContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    color: COLORS.black,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    letterSpacing: 1,
    textAlign: "center",
  },
  headerText2: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    letterSpacing: 1,
    textAlign: "center",
    flexShrink: 1,
    flexWrap: "wrap",
    width: "75%",
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    zIndex: 2,
  },
  iconButton: {
    marginLeft: 0,
  },
  icon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 99,
    backgroundColor: "rgb(208, 236, 255)",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default Header;
