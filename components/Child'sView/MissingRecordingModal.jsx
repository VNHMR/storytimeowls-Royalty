import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { COLORS, icons, images } from "../../constants";
import { em, hm } from "../../constants/uivar";
import { typography } from "../../constants/theme/theme";
import { Image } from "react-native-elements";

export default function MissingRecordingModal({
  isVisible,
  onClose,
  onResume,
  missingPages = [],
}) {
  if (!isVisible) {
    return null;
  }

  return (
    <View style={styles.modalOverlay} pointerEvents="box-none">
      <View style={styles.modalContainer}>
          <View style={styles.contentContainer}>
            {/* Warning Icon */}
            <View style={styles.iconContainer}>
              <View style={styles.iconCircle}>
                <Image source={icons.error_icon} style={styles.warningIcon} />
              </View>
            </View>

            {/* Title */}
            <Text style={styles.titleText}>Missing Recording</Text>

            {/* Description */}
            <View style={styles.descriptionContainer}>
              <Image source={icons.check_icon} style={styles.errorIcon} />
              <Text style={styles.descriptionText}>
                {missingPages.length > 0
                  ? `${missingPages.join(", ")} recording are missing.`
                  : "Some pages are missing recordings."}
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resumeButton}
                onPress={onResume}
                activeOpacity={0.8}
              >
                <Text style={styles.resumeButtonText}>Resume Recording</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10000,
    ...Platform.select({
      ios: {
        zIndex: 1000,
      },
      android: {
        elevation: 1000,
      },
    }),
  },
  modalContainer: {
    width: "85%",
    maxWidth: 350,
    borderRadius: 12,
    backgroundColor: COLORS.lightBlue4,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  contentContainer: {

  },
  iconContainer: {
    marginBottom: 20 * hm,
    alignSelf: "center",
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  warningIcon: {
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
  descriptionContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  errorIcon: {
    width: 16,
    height: 16,
    marginTop: 6,
  },
  descriptionText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
    textAlign: "justify",
    lineHeight: 22,
    marginBottom: 30,
    paddingHorizontal: 10,
    marginTop: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    backgroundColor: COLORS.white,
  },
  cancelButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.progressBar,
    textAlign: "center",
  },
  resumeButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.progressBar,
  },
  resumeButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.white,
    textAlign: "center",
  },
});
