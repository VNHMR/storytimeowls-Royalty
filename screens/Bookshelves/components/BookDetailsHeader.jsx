import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { COLORS, icons } from "../../../constants";
import Strings from "../../../services/strings";
import { typography } from "../../../constants/theme/theme";
import EvilIcons from "react-native-vector-icons/EvilIcons";

const BookDetailsHeader = ({ onBack, onHome, title }) => {
  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity style={styles.leftIcon} onPress={onBack}>
        <View style={styles.iconCircle}>
          <Image source={icons.black_back_arrow} style={styles.icon} />
        </View>
      </TouchableOpacity>
      <View style={styles.centerContainer} pointerEvents="none">
        <Text style={styles.headerText}>
          {title || Strings.bookShelves.head}
        </Text>
      </View>
      <View style={styles.rightIcons}>
        <TouchableOpacity
          onPress={onHome}
          style={styles.iconButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <View style={styles.iconCircle}>
            <Image source={icons.home2} style={styles.icon} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    position: "relative",
  },
  leftIcon: {
    zIndex: 2,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  headerText: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    letterSpacing: 1,
    textAlign: "center",
    flexShrink: 1,
    flexWrap: "wrap",
    maxWidth: "100%",
  },
  rightIcons: {
    flexDirection: "row",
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
    backgroundColor: "rgba(235, 247, 255, 1)",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default BookDetailsHeader;
