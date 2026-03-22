import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from "react-native";
import { COLORS } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import common from "../../../services/common";
import coreService from "../../../services/coreService";

const FreeRecordingLimitModal = ({
  visible,
  onCancel,
  onSubscribe,
  request,
}) => {
  const [userDetails, setUserDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      fetchUserDetails();
    }
  }, [request, visible]);

  const fetchUserDetails = async () => {
    try {
      setIsLoading(true);
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetailsData = await coreService.getLoggedInUserData(
        userData.token
      );
      const userDetails = userDetailsData.data[0];
      console.log("userDetails------>", userDetails);
      setUserDetails(userDetails);
    } catch (error) {
      console.log("Error fetching user details:", error);
    } finally {
      setIsLoading(false);
    }
  };
  if (!visible) return null;

  return (
    <View style={styles.modalOverlay} pointerEvents="box-none">
      <View style={styles.modalContainer}>
        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={COLORS.progressBar} />
          </View>
        ) : (
          <>
            <Text style={styles.modalTitle}>Free recording ended!</Text>
            <Text style={styles.modalDescription}>
              {userDetails?.FamilyID === request?.FamilyID &&
              userDetails?.UserTypeID !== "3"
                ? "You have reached the free recording limit. To enjoy more recording fun, 'Subscribe Now'."
                : "The " +
                  request?.family?.FamilyName +
                  " family does not have an active subscription. You can purchase a gift and continue recording for them."}
            </Text>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.subscribeButton}
                onPress={onSubscribe}
              >
                <Text style={styles.subscribeButtonText}>Subscribe Now</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </View>
  );
};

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
    zIndex: 1000,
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
    width: "90%",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    margin: 20,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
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
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 24,
  },
  modalButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderRadius: 8,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.progressBar,
  },
  subscribeButton: {
    flex: 1,
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  subscribeButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.white,
  },
  loaderContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
  },
});

export default FreeRecordingLimitModal;
