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
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import common from "../services/common";

const ComplianceAndCouponModalGoogle = (props) => {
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
  var [selectedOfferToken, setSelectedOfferToken] = useState("");
  var [couponIsLoading, setCouponIsLoading] = useState(false);
  const [isCouponValid, setIsCouponValid] = useState(false);
  useEffect(() => {
    async function fetchData() {
      // TODO: Clean the unnecessary code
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

  // useFocusEffect(() => {
  //   async function fetchData() {
  //    setIsLoading(false);
  //   }
  //   fetchData();
  // });

  async function checkCoupon() {
    try {
      console.log("Entered Coupon- ", coupon);
      setCheckButtonPressed(true);
      const subsList = await common.getAsyncVal("SubscriptionList");

      const selectedSubs = subsList.find(
        (x) => x.productId === props.subscriptions.AndroidProductID
      );
      const selectedOffer = selectedSubs.subscriptionOfferDetails.find(
        (offer) => offer.offerId === coupon.toLowerCase().trim()
      );
      if (selectedOffer) {
        // selectedOfferToken = selectedOffer.offerToken;
        // setSelectedOfferToken(selectedOffer.offerToken);
        // console.log("selectedOffer- ", selectedOffer);
        setCouponIsLoading(false);
        setIsCouponValid(true);
        setIsLoading(true);
        // console.log("selectedOfferToken -", selectedOffer.offerToken);
        props.onPurchaseClick(props.subscriptions, selectedOffer.offerToken);
      } else {
        common.showAlertMsg("ERROR: ", "Invalid Coupon", "danger", 3000);
        setCouponIsLoading(false);
        setIsCouponValid(false);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error checking coupon:", error);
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
            Enter the coupon code if you have any or leave it blank. The
            discounted amount will be shown before making the payment if the
            coupon code is correct.
          </Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              disableFullscreenUI={true}
              placeholder="Coupon Code"
              placeholderTextColor={COLORS.lightGray4}
              onChangeText={(value) => {
                setCheckButtonPressed(false);
                setCoupon(value);
              }}
            />

            {/* <TouchableOpacity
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
            </TouchableOpacity> */}

            <View style={styles.validationTextContainer}>
              {checkButtonPressed && coupon.length > 0 && (
                <Text
                  style={[
                    styles.validationText,
                    { color: isCouponValid ? "green" : "red" },
                  ]}
                >
                  {isCouponValid
                    ? "Coupon code is valid"
                    : "Invalid coupon code"}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              style={[styles.centerElement, { width: 32, height: 32 }]}
              onPress={async () => setAgreedToTerms(!agreedToTerms)}
            >
              <Image
                source={
                  agreedToTerms ? icons.checkmark_icon : icons.circle_icon
                }
                resizeMode="contain"
                style={{
                  width: 30 * em,
                  height: 30 * em,
                  tintColor: agreedToTerms ? null : "#FFFFFF", //COLORS.white,
                }}
              />
            </TouchableOpacity>
            {/* <TouchableOpacity
              onPress={() => setAgreedToTerms(!agreedToTerms)}
              style={[styles.checkbox, agreedToTerms && styles.checkedCheckbox]}
            /> */}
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
                coupon
                  ? checkCoupon()
                  : props.onPurchaseClick(props.subscriptions);
                //  setIsLoading(true);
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

export default ComplianceAndCouponModalGoogle;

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
    height: 45,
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
