import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  useWindowDimensions,
} from "react-native";
import { COLORS, icons } from "../constants";
import { typography } from "../constants/theme/theme";
import { isTablet } from "../utils/responsive";

const DeleteDialog = ({
  visible,
  title,
  description,
  onCancel,
  onDelete,
  cancelText = "Cancel",
  deleteText = "Delete",
}) => {
  const { width } = useWindowDimensions();
  if (!visible) return null;

  const dialogWidth = isTablet() ? width * 0.5 : width * 0.86;

  return (
    <View style={styles.overlay}>
      <View style={[styles.dialogBox, { width: dialogWidth }]}>
        <View style={styles.iconCircle}>
          <Image source={icons.delete_icon1} style={styles.deleteIcon} resizeMode="contain" />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.buttonOutline} onPress={onCancel}>
            <Text style={styles.buttonTextOutline}>{cancelText}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonDanger} onPress={onDelete}>
            <Text style={styles.buttonText}>{deleteText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default DeleteDialog;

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
    padding: 20,
    alignItems: "center",
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFE9E9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  deleteIcon: {
    width: 28,
    height: 28,
    tintColor: "#FF4747",
  },
  title: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    marginTop: 4,
    marginBottom: 8,
    textAlign: "center",
    color: COLORS.black,
  },
  description: {
    fontSize: 14,
    color: COLORS.modalTextDesc,
    marginBottom: 20,
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.regular,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 16,
    width: "100%",
  },
  buttonOutline: {
    flex: 1,
    height: 44,
    borderColor: COLORS.progressBar,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  buttonDanger: {
    flex: 1,
    height: 44,
    backgroundColor: "#FF4747",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  buttonTextOutline: {
    color: COLORS.progressBar,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
  },
});


