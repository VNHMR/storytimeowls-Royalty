import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from "react-native";
import { COLORS } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import { Image } from "react-native";
import { icons } from "../../../constants";
import { isTablet } from "../../../utils/responsive";


const AllInvitedModal = ({ visible, onClose }) => {
  const { width } = useWindowDimensions();
  const tablet = isTablet();
  
  return (
    <View style={styles.modalOverlay}>
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          style={[
            styles.modalContainer,
            {
              width: tablet ? Math.min(width * 0.5, 400) : "85%",
              maxWidth: tablet ? 400 : 400,
            },
          ]}
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header with close button */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Image source={icons.error_icon2} style={styles.icon} />
            </View>

            <Text style={styles.title}>All are invited</Text>

            <Text style={styles.description}>
              All the available readers had been invited.
            </Text>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

export default AllInvitedModal;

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
    width: "85%",
    maxWidth: 400,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 10000,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: 16,
  },
  icon: {
    width: 24,
    height: 24,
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
  },
  content: {
    padding: 16,
    paddingTop: 0,
    alignItems: "center",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  infoIcon: {
    fontSize: 40,
    color: COLORS.text2,
    fontWeight: "bold",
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
    fontFamily: typography.fontFamily.regular,
    color: COLORS.gray,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 0,
  },
});
