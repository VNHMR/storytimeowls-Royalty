import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Image } from "react-native-elements";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import Strings from "../../../services/strings";

const SuccessModal = ({ visible, onContinue, onCancel }) => {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.modalContainer}>
        <View style={styles.iconWrapper}>
          <View style={styles.iconContainer}>
            <Image source={icons.success_icon} style={styles.icon} />
          </View>
        </View>
        <Text style={styles.title}>
          {" "}
          {Strings.guestUser.successModal.title}
        </Text>
        <Text style={styles.description}>
          {Strings.guestUser.successModal.description}
        </Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>LITE version</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.continueButton} onPress={onContinue}>
            <Text style={styles.continueText}>Subscribe</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  modalContainer: {
    backgroundColor: COLORS.lightBlue4,
    borderRadius: 16,
    paddingTop: 24,
    paddingBottom: 24,
    paddingLeft: 16,
    paddingRight: 16,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
  },
  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: 16,
  },
  iconContainer: {
    backgroundColor: COLORS.white,
    height: 44,
    width: 44,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    width: 24,
    height: 24,
  },
  title: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    marginBottom: 14,
    color: "#333",
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.edit,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 16,
    gap: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  continueButton: {
    flex: 1,
    backgroundColor: COLORS.progressBar,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelText: {
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  continueText: {
    color: "#fff",
    fontFamily: typography.fontFamilySecondary.medium,
  },
});

export default SuccessModal;
