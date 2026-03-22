import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { COLORS, icons, images } from "../../constants";
import { em, hm } from "../../constants/uivar";
import { typography } from "../../constants/theme/theme";
import { Image } from "react-native-elements";

export default function SuccessModal({ isVisible, onClose, onDone }) {
  if (!isVisible) {
    return null;
  }

  return (
    <View style={styles.modalOverlay} pointerEvents="box-none">
      <View style={styles.modalContainer}>
        <View style={styles.contentContainer}>
          {/* Success Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Image source={icons.tick2} style={styles.checkmark} />
            </View>
          </View>

          {/* Title */}
          <Text style={styles.titleText}>Success!</Text>

          {/* Description */}
          <Text style={styles.descriptionText}>
            Your recording successfully saved.
          </Text>

          {/* Done Button */}
          <TouchableOpacity
            style={styles.doneButton}
            onPress={onDone}
            activeOpacity={0.8}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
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
    // backgroundColor: "rgba(0, 0, 0, 0.5)",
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
    padding: 30 * em,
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
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 30,
    paddingHorizontal: 10,
    marginTop: 5,
  },
  doneButton: {
    backgroundColor: COLORS.progressBar,
    height: 48,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  doneButtonText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.white,
    textAlign: "center",
  },
});
