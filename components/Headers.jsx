import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { COLORS, icons } from "../constants";
import Strings from "../services/strings";
import { typography } from "../constants/theme/theme";
import EvilIcons from "react-native-vector-icons/EvilIcons";

const Header = ({ heading, onBack, onSearch, onInfo }) => {
  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity style={styles.leftIcon} onPress={onBack}>
        <View style={styles.iconCircle}>
          <Image source={icons.black_back_arrow} style={styles.icon} />
        </View>
      </TouchableOpacity>
      <View style={styles.centerContainer} pointerEvents="none">
        <Text style={styles.headerText}>{heading}</Text>
      </View>
      <View style={styles.rightIcons}>
        {onSearch ?
        <TouchableOpacity onPress={onSearch} style={styles.iconButton}>
          <View style={styles.iconCircle}>
            <EvilIcons name="search" color="rgba(102, 103, 104, 1)" size={30} />
          </View>
        </TouchableOpacity> : <></>}
        {onInfo ? 
        <TouchableOpacity
          onPress={onInfo}
          style={styles.iconButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <View style={styles.iconCircle}>
            <Image source={icons.info_icon3} style={styles.icon} />
          </View>
        </TouchableOpacity> : <></>}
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
  headerText: {
    color: COLORS.black,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    letterSpacing: 1,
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
    backgroundColor: "rgba(235, 247, 255, 1)",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default Header;
