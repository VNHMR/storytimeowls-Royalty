import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { COLORS } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import common from "../../../services/common";
import coreService from "../../../services/coreService";

const SubscriptionExpiryModal = ({
  visible,
  onCancel,
  onSubscribe,
  request,
}) => {
  const [userDetails, setUserDetails] = useState(null);
  // console.log("request------>", request);

  useEffect(() => {
    fetchUserDetails();
  }, [request]);

  const fetchUserDetails = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetailsData = await coreService.getLoggedInUserData(
      userData.token
    );
    const userDetails = userDetailsData.data[0];
    // console.log("userDetails------>", userDetails);
    setUserDetails(userDetails);
  };

  if (!visible) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <Text style={styles.modalTitle}>No Active Subscription!</Text>
        {userDetails?.FamilyID === request?.FamilyID &&
        userDetails?.UserTypeID !== "3" ? (
          <Text style={styles.modalDescription}>
            There is no active subscription. To enjoy more recording fun,
            'Subscribe now'.
          </Text>
        ) : (
          <Text style={styles.modalDescription}>
            There is no active subscription for the{" "}
            {request?.family?.FamilyName} family. You can purchase a gift and
            continue recording for them.
          </Text>
        )}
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
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    margin: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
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
    lineHeight: 25,
  },
  modalButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 16,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: COLORS.progressBar,
    height: 40,
    borderRadius: 8,

    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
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
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.white,
  },
});

export default SubscriptionExpiryModal;
