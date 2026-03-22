import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { isTablet } from "../utils/responsive";
import { typography } from "../constants/theme/theme";
import { COLORS } from "../constants";

const ConfirmationDialog = ({
  visible,
  title,
  description,
  onContinue,
  onCancel,
  continueText = "Continue",
  cancelText = "Cancel",
}) => {
  const { width } = useWindowDimensions();
  if (!visible) return null;
  const dialogWidth = isTablet() ? width * 0.5 : width * 0.8;
  return (
    <View style={styles.overlay}>
      <View style={[styles.dialogBox, { width: dialogWidth }]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={onContinue}>
            <Text style={styles.buttonText}>{continueText}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button_outline} onPress={onCancel}>
            <Text style={styles.buttonText2}>{cancelText}</Text>
          </TouchableOpacity>
        </View>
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
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  dialogBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    marginBottom: 12,
    textAlign: "center",
    color: COLORS.text2,
  },
  description: {
    fontSize: 14,
    color: COLORS.modalTextDesc,
    marginBottom: 24,
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 16,
  },
  button: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  button_outline: {
    flex: 1,
    height: 40,
    borderColor: COLORS.progressBar,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 12,
  },
  buttonText2: {
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 12,
  },
});

export default ConfirmationDialog;
