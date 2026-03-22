import React from "react";
import { useEffect, useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  ActivityIndicator,
  TextInput,
  // Modal,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm, W, H } from "../constants/uivar";
// import { useStripe } from "@stripe/stripe-react-native";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import config from "../config.json";
import { useNavigation } from "@react-navigation/native";
import common from "../services/common";

const ComplianceAndCouponModal = (props) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [modalVisible, setModalVisible] = useState(props.isVisible);

  var [coupon, setCoupon] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const navigation = useNavigation();

  // const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [isLoading, setIsLoading] = useState(false);
  const [myFamilyID, setMyFamilyID] = useState("");
  var [logUser, setLogUser] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  var [userData, setUserData] = useState([]);
  var [isAdmin, setIsAdmin] = useState(false);
  const [checkButtonPressed, setCheckButtonPressed] = useState(false);

  var [couponIsLoading, setCouponIsLoading] = useState(false);
  const [isCouponValid, setIsCouponValid] = useState(false);
  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);
      setMyFamilyID(loggedUserData.FamilyID);
      setModalVisible(props.isVisible);
      if (props.selectedFamily) {
        setIsAdmin(loggedUserData.UserID == props.selectedFamily.FamilyAdminID);
      }
      const res = await common.getAsyncVal("RESOLUTION");
      setDeviceResolution(() => {
        return res;
      });
    }
    fetchData();
  }, []);
  async function checkCoupon() {
    try {
      const response = await fetch(
        `${config.rapidServerPath}/stripe/validateCoupon`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            couponCode: coupon,
            priceId: props.subscriptions[0].StripePriceID,
          }),
        }
      );
      const data = await response.json();
      if (data.valid) {
        setCouponIsLoading(false);
        setIsCouponValid(true);
      } else {
        setCouponIsLoading(false);
        setIsCouponValid(false);
      }
    } catch (error) {
      console.error("Error checking coupon:", error);
    }
  }

  async function buy() {
    try {
      const subResponse = await fetch(
        `${config.rapidServerPath}/stripe/createSubscriptionOnStripe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isAdmin: isAdmin,
            subject: isAdmin
              ? "Storytime Owls subscription confirmation"
              : "Congratulations on your Storytime Owl’s gift subscription",
            userID: userData.UserID,
            email: userData.Email,
            sendEmailTo: isAdmin ? userData.Email : props.selectedFamily.Email,
            senderName: isAdmin
              ? userData.FullName
              : props.selectedFamily.FirstName,
            name: userData.FullName, // For gift subscription, reader only
            familyName: props.selectedFamily.FamilyName, // For confirmation subscription, admin
            subscriptions: props.subscriptions,
            coupon: coupon,
          }),
        }
      );

      const stripeSubdata = await subResponse.json();
      console.log(
        "Stripe subscription Response: ",
        stripeSubdata.customer,
        stripeSubdata.ephemeralKey,
        stripeSubdata.clientSecret,
        stripeSubdata.amountdue
      );
      //Handle case when the due amount is 0 eg coupon with 100% disc, In this case dont present the payment sheet, change
      //subscription info and navigate to Home.
      if (stripeSubdata.amountdue == 0) {
        setIsLoading(false);
        console.log("Payment Succeeded");
        common.showAlertMsg(
          "Success",
          "Subscribed Successfully, The Family can now enjoy the benefits of Subscriptions",
          "success",
          3000
        );
        const oldCartData = await common.getAsyncVal("SubscriptionCartData");
        const updatedCartData = oldCartData.filter(
          (item) => item.FamilyID !== props.subscriptions[0].FamilyID
        );
        console.log(updatedCartData, "UPDATED CART DATA");
        await common.setAsyncVal("SubscriptionCartData", updatedCartData);
        props.ModalClosed();
        navigation.navigate("ParentHome");
        return;
      }

      const { error } = await initPaymentSheet({
        customerId: stripeSubdata.customer,
        customerEphemeralKeySecret: stripeSubdata.ephemeralKey,
        paymentIntentClientSecret: stripeSubdata.clientSecret,
        merchantDisplayName: "Story Time Owls Inc.",
        defaultBillingDetails: {
          name: userData.FullName,
          address: {
            country: "US",
          },
        },
      });
      if (error) {
        setIsLoading(false);
        Alert.alert(`Error code: ${error.code}`, error.message);
      } else {
        const { error } = await presentPaymentSheet();
        setIsLoading(false);
        if (error) {
          common.showAlertMsg("ERROR: ", error.message, "danger", 3000);
          setIsLoading(false);
          if (error.code === "Canceled") {
            common.showAlertMsg(
              "ERROR: ",
              "The Payment Has Been Cancelled",
              "danger",
              3000
            );
          }
        } else {
          console.log("Payment Succeeded");
          common.showAlertMsg(
            "Success",
            "Subscribed Successfully, The Family can now enjoy the benefits of Subscriptions",
            "success",
            3000
          );
          const oldCartData = await common.getAsyncVal("SubscriptionCartData");
          const updatedCartData = oldCartData.filter(
            (item) => item.FamilyID !== props.subscriptions[0].FamilyID
          );
          console.log(updatedCartData, "UPDATED CART DATA");
          await common.setAsyncVal("SubscriptionCartData", updatedCartData);
          props.ModalClosed();
          navigation.navigate("ParentHome");
        }
      }
    } catch (err) {
      console.log("CATCH BLOCK-  ", err);
    }
  }

  return (
    <Modal
      isVisible={modalVisible}
      onRequestClose={() => {
        setModalVisible(!modalVisible);
        props.ModalClosed();
      }}
      onSwipeComplete={() => {
        setModalVisible(!modalVisible);
        props.ModalClosed();
      }}
      swipeDirection="right"
      onBackdropPress={() => {
        setModalVisible(!modalVisible);
        props.ModalClosed();
      }}
      style={styles.modal}
    >
      <View style={styles.container}>
        <View style={styles.modalView}>
          <Text style={[styles.infoText, { textAlign: "left" }]}>
            By clicking Pay, you agree to pay{" $"}{" "}
            {props.subscriptions[0].Cost} every{" "}
            {props.subscriptions[0].Validity} days. This will be an automatic
            recurring charge.
            {props.subscriptions[0].Tokens ||
              (props.subscriptions[0].Tokens >= 200 && "Unlimited")}{" "}
            Tokens will be added to your family's account after each payment is
            received
          </Text>
          <Text style={[styles.infoText, { textAlign: "left" }]}>
            Enter the coupon code if you have any or leave it blank. The
            discounted amount will be shown before making the payment if the
            coupon code is correct.
          </Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.textInput,
                // {
                //     borderColor: (coupon.length > 0 && checkButtonPressed && isCouponValid) ? 'green' : (coupon.length > 0 && checkButtonPressed) ? 'red' : COLORS.lightGray4,
                //     color: (coupon.length > 0 && checkButtonPressed && isCouponValid) ? 'green' : (coupon.length > 0 && checkButtonPressed) ? 'red' : 'black',
                // }
              ]}
              disableFullscreenUI={true}
              placeholder="Coupon Code"
              placeholderTextColor={COLORS.lightGray4}
              onChangeText={(value) => {
                setCoupon(value);
              }}
            />

            <TouchableOpacity
              style={[
                styles.purchaseButton,
                { backgroundColor: COLORS.royalBlue },
              ]}
              onPress={() => {
                checkCoupon();
                setCouponIsLoading(true);
                setCheckButtonPressed(true); // Set the state to true when the button is pressed
              }}
              disabled={!coupon}
            >
              {couponIsLoading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.purchaseButtonText}>Check</Text>
              )}
            </TouchableOpacity>
          </View>
          <View style={styles.validationTextContainer}>
            {checkButtonPressed && coupon.length > 0 && (
              <Text
                style={[
                  styles.validationText,
                  { color: isCouponValid ? "green" : "red" },
                ]}
              >
                {isCouponValid ? "Coupon code is valid" : "Invalid coupon code"}
              </Text>
            )}
          </View>
          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              onPress={() => setAgreedToTerms(!agreedToTerms)}
              style={[styles.checkbox, agreedToTerms && styles.checkedCheckbox]}
            />
            <Text style={styles.checkboxLabel}>
              By checking this box, I confirm that I have read and agree to the
              terms and conditions of this purchase, including the recurring
              charges.
            </Text>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setModalVisible(!modalVisible);
                props.ModalClosed();
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.purchaseButton,
                { justifyContent: isLoading ? "center" : "flex-start" },
              ]}
              onPress={() => {
                buy();
                setIsLoading(true);
              }}
              disabled={!agreedToTerms}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.purchaseButtonText}>Purchase</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ComplianceAndCouponModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  modalView: {
    backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 20 * em,
    width: "80%",
    alignItems: "center",
  },
  modalStyleView: {
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: {
    color: COLORS.white,
    marginBottom: 10 * em,
    textAlign: "center",
    fontSize: 16 * em,
    lineHeight: 22 * em,
    ...FONTS.body3,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20 * em,
  },
  checkbox: {
    width: 24 * em,
    height: 24 * em,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    marginRight: 10 * em,
  },
  checkedCheckbox: {
    backgroundColor: COLORS.royalBlue,
    borderColor: COLORS.royalBlue,
  },
  checkboxLabel: {
    color: COLORS.white,
    fontSize: 16 * em,
    lineHeight: 22 * em,
    ...FONTS.body3,
  },
  textInput: {
    height: 45 * em,
    width: "55%",
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    borderRadius: 10 * em,
    borderWidth: 1,
    borderColor: COLORS.lightGray4,
    ...FONTS.body3,
  },
  validationTextContainer: {
    marginTop: 10 * em,
    marginLeft: 10 * em,
  },
  validationText: {
    fontSize: 12 * em,
    ...FONTS.body4,
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
  },
  cancelButton: {
    backgroundColor: COLORS.lightRed,
    paddingVertical: 14 * em,
    paddingHorizontal: 30 * em,
    borderRadius: 10 * em,
    width: "40%",
  },
  cancelButtonText: {
    color: COLORS.black,
    ...FONTS.body3,
    textAlign: "center",
  },
  purchaseButton: {
    backgroundColor: COLORS.grouponGreen,
    paddingVertical: 14 * em,
    paddingHorizontal: 30 * em,
    borderRadius: 10 * em,
    width: "40%",
  },
  purchaseButtonText: {
    color: COLORS.white,
    ...FONTS.body3,
    textAlign: "center",
  },
  checkButton: {
    backgroundColor: COLORS.royalBlue,
    paddingVertical: 14 * em,
    paddingHorizontal: 30 * em,
    borderRadius: 10 * em,
    marginBottom: 10 * em,
  },
  checkButtonText: {
    color: COLORS.white,
    ...FONTS.body3,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
});
