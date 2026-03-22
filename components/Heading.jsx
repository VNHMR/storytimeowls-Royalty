import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { COLORS, icons } from "../constants";
import { typography } from "../constants/theme/theme";

const Heading = ({ heading, onBack }) => {
  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity style={styles.leftIcon} onPress={onBack}>
        <View style={styles.iconCircle}>
          <Image source={icons.black_back_arrow} style={styles.icon} />
        </View>
      </TouchableOpacity>
      <View style={styles.centerContainer}>
        <Text style={styles.headerText}>{heading}</Text>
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
    marginLeft: 24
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

export default Heading;
