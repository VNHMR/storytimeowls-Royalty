import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { typography } from "../../../constants/theme/theme";
import { COLORS } from "../../../constants";

const PlanPurchaseModal = ({ visible, onClose, onPurchase }) => {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>×</Text>
        </TouchableOpacity>
        <Text style={styles.title}>To view all pages{"\n"}purchase a plan</Text>
        <Text style={styles.description}>
          To get the full version of this book and share recordings to your
          children please purchase a plan
        </Text>
        <TouchableOpacity style={styles.purchaseButton} onPress={onPurchase}>
          <Text style={styles.purchaseButtonText}>Purchase now</Text>
        </TouchableOpacity>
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
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  container: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    width: "50%",
    alignItems: "center",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 0,
    right: 8,
    zIndex: 10,
    padding: 8,
  },
  closeButtonText: {
    fontSize: 30,
    fontFamily: typography.fontFamilySecondary.light,
    color: COLORS.black,
  },
  title: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginBottom: 12,
    textAlign: "center",
    color: COLORS.black,
  },
  description: {
    fontSize: 14,
    marginBottom: 24,
    textAlign: "center",
    lineHeight: 20,
    fontFamily: typography.fontFamilySecondary.light,
  },
  purchaseButton: {
    backgroundColor: COLORS.progressBar,
    paddingVertical: 10,
    height: 56,
    width: "100%",
    borderRadius: 12,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  purchaseButtonText: {
    color: "white",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});

export default PlanPurchaseModal;
