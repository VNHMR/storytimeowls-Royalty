import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { COLORS } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import Strings from "../../../services/strings";

const PlanChangeModal = ({ visible, onClose, onConfirm, selectedPlan }) => {
  console.log("SELECTED PLAN--", selectedPlan);
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Confirm Subscription Change</Text>

          <Text style={styles.modalDescription}>{selectedPlan?.ProductID === 1 ? Strings.subscription.downgradeProduct : Strings.subscription.upgradeProduct}
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.noButton} onPress={onClose}>
              <Text style={styles.noButtonText}>No</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.yesButton} onPress={onConfirm}>
              <Text style={styles.yesButtonText}>Yes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default PlanChangeModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 16,
    width: "100%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    textAlign: "center",
    marginBottom: 16,
  },
  modalDescription: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.modalTextDesc,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },
  buttonContainer: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  noButton: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    justifyContent: "center",
    alignItems: "center",
  },
  noButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.progressBar,
  },
  yesButton: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  yesButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.white,
  },
});
