import React from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import { em, hm } from "../constants/uivar";
import { typography } from "../constants/theme/theme";
import { Image } from "react-native-elements";
import { COLORS, icons } from "../constants";

export default function CancelSubscription({ isVisible, onClose, onDone }) {
  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.contentContainer}>
            {/* Title */}
            <Text style={styles.titleText}>Thinking of cancelling subscription?</Text>

            {/* Description */}
            <Text style={styles.descriptionText}>
            We're sad to see you go. If you cancel, you’ll lose access to all premium books and shared recordings at the end of your billing period.
            </Text>

            {/* Done Button */}
            <View style={styles.btn_container}>
            <TouchableOpacity
              style={styles.cancel_btn}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.doneButton}
              onPress={onDone}
              activeOpacity={0.8}
            >
              <Text style={styles.doneButtonText}>Confirm</Text>
            </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    maxWidth: 350,
    borderRadius: 12,
    backgroundColor: COLORS.lightBlue4,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  contentContainer: {
    paddingTop: 24,
    paddingBottom: 24,
    paddingLeft: 16,
    paddingRight: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    marginBottom: 20 * hm,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 30 * em,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  checkmark: {
    width: 24,
    height: 24,
  },
  titleText: {
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    textAlign: "center",
    marginBottom: 12 * hm,
  },
  descriptionText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.text,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 30,
    paddingHorizontal: 10,
    marginTop: 5,
  },
  btn_container:{
    flexDirection: "row", 
    gap: 10
  },
  doneButton: {
    backgroundColor: COLORS.newUI.redButton,
   height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    flex: 1
  },
  doneButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.white,
    textAlign: "center",
  },
  cancel_btn: {
    height: 40,
    backgroundColor: COLORS.transparent,
    borderRadius: 12,
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    justifyContent: "center",
    alignItems: "center"
},
cancelButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.progressBar,
    textAlign: "center",
  },
});
