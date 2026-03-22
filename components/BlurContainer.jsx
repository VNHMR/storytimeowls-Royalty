import { StyleSheet, Text, View } from "react-native";
import React, { useState } from "react";
import { BlurView } from "@react-native-community/blur";

const BlurContainer = ({ children, onLayout }) => {
  return (
    <View style={styles.img_container}>
      <BlurView
        style={styles.blur_bg}
        blurType="light"
        blurAmount={6}
        onLayout={onLayout}
      >
        {children}
      </BlurView>
    </View>
  );
};

export default BlurContainer;

const styles = StyleSheet.create({
  img_container: {
    width: "100%",
    maxHeight: 246,
    borderRadius: 20,
    marginRight: 15,
    marginLeft: 15,
    marginTop: 24,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  blur_bg: {
    backgroundColor: "rgba(11, 15, 18, 0.45)",
    width: "100%",
    height: "100%",
  },
});
