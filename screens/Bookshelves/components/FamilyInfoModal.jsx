import React from "react";
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";

const FamilyInfoModal = ({ visible, onClose }) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>×</Text>
          </TouchableOpacity>
          <View style={styles.logoWrapper}>
            <Image source={icons.mic} style={styles.logo} />
          </View>
          <Text style={styles.title}>Record Once, Share with All</Text>
          <Text style={styles.desc}>
            You can record this book once and choose to share it with multiple
            children in the same family—only if you want to.
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    backgroundColor: COLORS.lightBlue4,
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.transparent,
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtnText: {
    fontSize: 22,
    color: COLORS.modalTextDesc,
    fontWeight: "300",
    lineHeight: 28,
  },
  logoWrapper: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    marginTop: 8,
  },
  logo: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  title: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    textAlign: "center",
    marginBottom: 10,
  },
  desc: {
    fontSize: 16,
    color: COLORS.modalTextDesc,
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.medium,
    lineHeight: 24,
  },
});

export default FamilyInfoModal;
