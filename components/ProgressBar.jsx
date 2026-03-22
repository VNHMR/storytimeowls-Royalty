import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { COLORS } from "../constants";

const ProgressBar = ({ currentStep, totalSteps, goToStep }) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.barBackground}>
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isCompleted = index <= currentStep;
          const width = `${100 / totalSteps}%`;

          return (
            <TouchableOpacity
              key={index}
              style={[styles.segment, { width }]}
              // onPress={() => goToStep(index)}
              activeOpacity={0.6}
            >
              <View
                style={[
                  styles.fill,
                  {
                    backgroundColor: isCompleted
                      ? COLORS.progressBar
                      : "transparent",
                  },
                ]}
              />
              {index === currentStep && <View style={styles.circle} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  barBackground: {
    flexDirection: "row",
    height: 6,
    width: "100%",
    backgroundColor: "rgba(175, 221, 255, 1)",
    borderRadius: 10,
    // overflow: "hidden",
    position: "relative",
  },
  segment: {
    height: "100%",
    position: "relative",
  },
  fill: {
    height: "100%",
  },
  circle: {
    width: 12,
    height: 12,
    borderRadius: 8,
    backgroundColor: "rgba(56, 171, 254, 1)",
    position: "absolute",
    top: -3,
    right: -6,
  },
});

export default ProgressBar;
