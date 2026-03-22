import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Image } from "react-native-elements";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import Strings from "../../../services/strings";

const DownloadModal = ({ visible, onContinue, onCancel }) => {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.modalOverlay}>
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onCancel}
      >
        <TouchableOpacity
          style={styles.modalContainer}
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.iconWrapper}>
            <View style={styles.iconContainer}>
              <Image source={icons.download_icon2} style={styles.icon} />
            </View>
          </View>
          <Text style={styles.title}> {Strings.downloadModal.title}</Text>
          <Text style={styles.description}>
            {Strings.downloadModal.description}
          </Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.continueButton} onPress={onContinue}>
              <Text style={styles.continueText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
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
    width: "85%",
    maxWidth: 400,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 10000,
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

export default DownloadModal;
