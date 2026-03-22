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
  ImageBackground,
  useWindowDimensions,
  // Modal,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm, W, H } from "../constants/uivar";
// import { useStripe } from "@stripe/stripe-react-native";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import config from "../config.json";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import common from "../services/common";
import { ScreenHeight } from "react-native-elements/dist/helpers";

const CouponCode = (props) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [modalVisible, setModalVisible] = useState(props.isVisible);

  const [coupon, setCoupon] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const navigation = useNavigation();

  // const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [isLoading, setIsLoading] = useState(false);
  const [myFamilyID, setMyFamilyID] = useState("");
  const [logUser, setLogUser] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  const [userData, setUserData] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkButtonPressed, setCheckButtonPressed] = useState(false);
  const [selectedOfferToken, setSelectedOfferToken] = useState("");
  const [couponIsLoading, setCouponIsLoading] = useState(false);
  const [isCouponValid, setIsCouponValid] = useState(false);

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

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
      setCheckButtonPressed(true);
      const subsList = await common.getAsyncVal("SubscriptionList");

      const selectedSubs = subsList.find(
        (x) => x.productId === props.subscriptions.AndroidProductID
      );
      const selectedOffer = selectedSubs.subscriptionOfferDetails.find(
        (offer) => offer.offerId === coupon.toLowerCase().trim()
      );
      if (selectedOffer) {
        setCouponIsLoading(false);
        setIsCouponValid(true);
        setIsLoading(true);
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
      <View style={styles.rightMenuView}>
        <ImageBackground
          source={icons.signup_background}
          resizeMode="cover"
          style={styles.bg_img}
          imageStyle={{
            transform: [{ scale: 1.5 }],
          }}
        >
          <ScrollView
            style={styles.scrollContent}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
          >
            <View style={!isLandscape ? styles.body : styles.body_landscape}>
              <View>
                <View style={styles.header}>
                  <TouchableOpacity
                    onPress={() => {
                      props.ModalClosed();
                    }}
                  >
                    <Image source={icons.back_icon2} style={styles.back_icon} />
                  </TouchableOpacity>
                  <View>
                    <Text style={styles.title_head}>Coupon Code</Text>
                  </View>
                </View>
                <View style={styles.modalView}>
                  <Text style={[styles.infoText, { textAlign: "center" }]}>
                    Enter the coupon code if you have any or leave it blank. The
                    discounted amount will be shown before making the payment if
                    the coupon code is correct.
                  </Text>
                </View>
              </View>
              <View>
                <Text style={styles.input_title}>User Coupon Code</Text>
                <View style={styles.input_container}>
                  <TextInput
                    style={styles.input}
                    disableFullscreenUI={true}
                    placeholder="Promo Code"
                    placeholderTextColor={COLORS.lightGray4}
                    onChangeText={(value) => {
                      setCheckButtonPressed(false);
                      setCoupon(value);
                    }}
                  />
                  <TouchableOpacity style={styles.apply_btn}>
                    <Text style={styles.apply_txt}>Apply</Text>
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
                      {isCouponValid
                        ? "Coupon code is valid"
                        : "Invalid coupon code"}
                    </Text>
                  )}
                </View>
              </View>
              <View>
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

                  <Text style={styles.checkboxLabel}>
                    By checking this box, I confirm that I have read and agree
                    to the terms and conditions of this purchase, including the
                    recurring charges.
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
          </ScrollView>
          <View style={styles.white_overlay} />
        </ImageBackground>
      </View>
    </Modal>
  );
};

export default CouponCode;

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  rightMenuView: {
    height: "90%",
    width: "90%",
    backgroundColor: "red",
    borderRadius: 20,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    height: 60,
    gap: 14,
  },
  back_button: {
    position: "absolute",
    left: 0,
    paddingHorizontal: 16,
    height: "100%",
    justifyContent: "center",
  },
  back_icon: {
    height: 24,
    width: 24,
    resizeMode: "contain",
  },
  title_head: {
    fontSize: 24,
    fontWeight: "700",
    color: "rgba(26, 26, 29, 1)",
    textAlign: "center",
    lineHeight: 32,
  },
  body: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: ScreenHeight * 0.75,
    justifyContent: "space-between",
  },
  body_landscape: {
    display: "flex",
    width: "60%",
    alignSelf: "center",
    flexDirection: "column",
    flexGrow: 1,
    marginBottom: 16,
    justifyContent: "space-between",
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
    padding: 16,
  },
  input_container: {
    display: "flex",
    justifyContent: "center",
    gap: 12,
    flexDirection: "row",
  },
  container: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  apply_btn: {
    height: 56,
    backgroundColor: COLORS.btn,
    borderRadius: 12,
    paddingTop: 8,
    paddingRight: 16,
    paddingBottom: 8,
    paddingLeft: 16,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  apply_txt: {
    color: "rgba(128, 128, 130, 1)",
  },
  modalView: {
    width: "100%",
    justifyContent: "center",
    marginTop: 16,
  },
  modalStyleView: {
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: {
    color: COLORS.modalTextDesc,
    marginBottom: 10 * em,
    textAlign: "center",
    fontSize: 16 * em,
    lineHeight: 22 * em,
    ...FONTS.body3,
  },
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 10,
    color: "rgba(26, 26, 29, 1)",
  },
  input: {
    height: 56,
    flex: 1,
    backgroundColor: "#ffffff",
    marginBottom: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 16,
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
    borderColor: COLORS.black,
    marginRight: 10 * em,
  },
  checkedCheckbox: {
    backgroundColor: COLORS.royalBlue,
    borderColor: COLORS.royalBlue,
  },
  checkboxLabel: {
    color: COLORS.black,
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
    marginTop: 5,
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
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
});
