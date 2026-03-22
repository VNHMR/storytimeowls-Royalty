import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../constants";
import { typography } from "../constants/theme/theme";
import EggHatchSpriteSheet from "./SpriteSheet";

const DownloadBookCoverModal = ({ visible }) => {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <View style={styles.loaderContainer}>
          <EggHatchSpriteSheet width={200} fps={18} autoPlay loop />
        </View>
        <Text style={styles.title}>
          We are personalizing your Storytime experience
        </Text>
        <Text style={styles.description}>
          Downloading all the files and setting up the app will take no more
          than 30 seconds.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: "85%",
    minWidth: 300,
    width: "85%",
  },
  loaderContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    marginTop: 16,
    color: COLORS.black,
    fontFamily: typography.fontFamily.bold,
    fontSize: 20,
    textAlign: "center",
    marginBottom: 12,
  },
  description: {
    color: COLORS.black,
    fontFamily: typography.fontFamilySecondary.regular,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
});

export default DownloadBookCoverModal;

