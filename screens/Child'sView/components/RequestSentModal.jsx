import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { COLORS } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import { icons } from "../../../constants";

const RequestSentModal = ({ visible, onClose, recipientName = "User" }) => {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay}>
      <TouchableOpacity
        style={styles.overlayTouchable}
        activeOpacity={1}
        onPress={onClose}
      />
      <View style={styles.modalContainer}>
        {/* Header with close button */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Image source={icons.tick2} style={styles.checkmark} />
          </View>

          <Text style={styles.title}>Request Sent</Text>

          <Text style={styles.description}>
            A reading request has been sent to {recipientName}.
          </Text>
        </View>
      </View>
    </View>
  );
};

export default RequestSentModal;

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99999,
    elevation: 99,
  },
  overlayTouchable: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99999,
  },
  modalContainer: {
    backgroundColor: COLORS.lightBlue4,
    borderRadius: 12,
    width: "85%",
    maxWidth: 400,
    zIndex: 100000,
    elevation: 100,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: 16,
    paddingBottom: 0,
  },
  closeButton: {
    width: 24,
    height: 24,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  closeIcon: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: "bold",
  },
  content: {
    padding: 16,
    paddingTop: 0,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    marginBottom: 10,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
  },
  checkmark: {
    width: 24,
    height: 24,
  },
  title: {
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 16,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.gray,
    textAlign: "center",
    lineHeight: 24,
  },
});
