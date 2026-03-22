import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { isTablet } from "../../../utils/responsive";
import { typography } from "../../../constants/theme/theme";
import { COLORS } from "../../../constants";
import Strings from "../../../services/strings";

const FamilySetupModal = ({
  visible,
  onContinue,
  onRemindLater,
  onDontAskAgain,
}) => {
  const handleDontAskAgain = () => {
    onDontAskAgain();
  };

  const handleContinue = () => {
    onContinue();
  };

  const handleRemindLater = () => {
    onRemindLater();
  };

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay}>
      <View
        style={[styles.modalContainer, { width: isTablet() ? "60%" : "90%" }]}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Family Setup</Text>
          <Text style={styles.description}>
            {Strings.homeScreen.familySetup}
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.outlineButton}
              onPress={handleRemindLater}
            >
              <Text style={styles.outlineButtonText}>Remind me later</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.filledButton}
              onPress={handleContinue}
            >
              <Text style={styles.filledButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.dontAskAgainContainer}
            onPress={handleDontAskAgain}
          >
            <Text style={styles.dontAskAgainText}>Don't ask again</Text>
          </TouchableOpacity>
        </View>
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
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    // margin: 20,
  },
  content: {
    alignItems: "center",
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
    color: COLORS.modalTextDesc,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 12,
    marginBottom: 11,
  },
  outlineButton: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
    paddingTop: 8,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 8,
  },
  outlineButtonText: {
    color: COLORS.progressBar,
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  filledButton: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 8,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 8,
  },
  filledButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  dontAskAgainContainer: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 8,
  },
  dontAskAgainText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.progressBar,
  },
});

export default FamilySetupModal;
