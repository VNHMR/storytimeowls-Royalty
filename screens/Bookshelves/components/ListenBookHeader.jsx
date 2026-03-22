import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";

const ListenBookHeader = ({ onBack, title = "Available Recordings" }) => {
  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity style={styles.leftIcon} onPress={onBack}>
        <View style={styles.iconCircle}>
          <Image source={icons.black_back_arrow} style={styles.icon} />
        </View>
      </TouchableOpacity>
      <View style={styles.centerContainer} pointerEvents="none">
        <Text style={styles.headerText}>{title}</Text>
      </View>
      <View style={styles.rightIcons} />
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
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    letterSpacing: 1,
    textAlign: "center",
  },
  rightIcons: {
    flexDirection: "row",
    gap: 4,
    zIndex: 2,
    width: 40, // To keep spacing consistent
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

export default ListenBookHeader;
