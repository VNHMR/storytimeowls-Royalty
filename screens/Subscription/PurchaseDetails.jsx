import {
  ActivityIndicator,
  Alert,
  DeviceEventEmitter,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableHighlight,
  useWindowDimensions,
  View,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { Image } from "react-native";
import { em, hm, W, H } from "../../constants/uivar";
import { COLORS, FONTS, icons } from "../../constants";
import ParentalControlMathChallengeModal from "../ParentalControlMathChallengeModal";
import { Pressable } from "react-native";
import common from "../../services/common";
import coreService from "../../services/coreService";
import { NativeModules } from "react-native";
import ComplianceAndCouponModalGoogle from "../ComplianceAndCouponModalGoogle";
import FamilyPINModal from "../FamilyPINModal";
import RNIAPHelper from "../../services/RNIAPHelper";
import { useNavigation } from "@react-navigation/native";
import { Button } from "react-native-elements";
import ParentalGateway from "../../components/ParentalGateway";
import CouponCode from "../../components/CouponCode";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { presentCodeRedemptionSheetIOS } from "react-native-iap";
const { InAppUtils } = NativeModules;

const items = Strings.purchaseDetails.description;

const PurchaseDetails = ({ selectedSubscription, onPrev }) => {
  const [opeStatus, setOpeStatus] = useState(0);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [logUser, setLogUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [isCouponValid, setIsCouponValid] = useState(false);
  const [hasAttemptedToApply, setHasAttemptedToApply] = useState(false);
  const [userSelectedOffer, setUserSelectedOffer] = useState(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const scrollRef = useRef(null);

  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();

  const isLandscape = width > height;

  useEffect(() => {
    const subscription_success = DeviceEventEmitter.addListener(
      "PURCHASE_SUCCESS",
      () => {
        console.log("PURCHASE_SUCCESS----------------->>>>>>>>>>>>>>>>>");
        setIsPurchasing(false);
        // Only navigate if this screen is the currently active/focused screen.
        // PURCHASE_SUCCESS is a global broadcast — other screens (e.g. NewPurchase)
        // may also be mounted and listening. Without this guard, navigating from
        // NewPurchase would trigger this listener too, causing a double navigation
        // (first to FamilySubscritpionScreen, then unexpectedly to ThankYou).
        if (navigation.isFocused()) {
          navigation.navigate("ThankYou");
        }
      },
    );
    const subscription_fail = DeviceEventEmitter.addListener(
      "PURCHASE_FAILURE",
      () => {
        setIsPurchasing(false);
        if (navigation.isFocused()) {
          navigation.navigate("Error");
        }
      },
    );
    const active_subscription = DeviceEventEmitter.addListener(
      "ACTIVE_SUBSCRIPTION",
      () => {
        setIsPurchasing(false);
        Alert.alert(
          "Active Subscription",
          "User already has a subscription, proceed with upgrade or downgrade.",
        );
      },
    );

    return () => {
      subscription_success.remove();
      subscription_fail.remove();
      active_subscription.remove();
    };
  }, [navigation]);

  async function fetchData() {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    const familyAdmin = await common.getAsyncVal("FamilyAdminData");

    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setAdminData(familyAdmin);
    await getDBSubscriptions();
  }

  async function getDBSubscriptions() {
    try {
      await coreService.GetSubscriptions().then(async (resp) => {
        const subscriptions = resp.filter(
          (plan) => plan.ProductType == "Subscription",
        );
        await common.setAsyncVal("SubscriptionDB", subscriptions);
        const products = resp.filter(
          (plan) => plan.ProductType == "GiftSubscription",
        );
        await common.setAsyncVal("ProductDB", products);

        const subsList = subscriptions.map((plan) => plan.AndroidProductID);
        const productsList = products.map((plan) => plan.AndroidProductID);

        const availableProducts = await RNIAPHelper.getProducts(productsList);
        const availableSubscriptions = await RNIAPHelper.getSubscriptions(
          subsList,
        );
        setProducts(availableProducts);
        setSubscriptions(availableSubscriptions);
        await common.setAsyncVal("SubscriptionList", availableSubscriptions);
        await common.setAsyncVal("GiftSubscriptionList", availableProducts);
      });
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function OnExitModalClosed() {
    setExitModalVisible(false);
    setOpeStatus(0);
  }

  const handlePurchase = async () => {
    const finalAmount = selectedSubscription.Cost;
    if (finalAmount != 0) {
      setIsPurchasing(true);
      if (Platform.OS === "ios") {
        try {
          InAppUtils.canMakePayments((canMakePayments) => {
            if (canMakePayments) {
              console.log("In-app purchases are enabled");
              setExitModalVisible(true);
              //setShowComplianceModal(true);
              // In-app purchases are enabled
            } else {
              console.log("In-app purchases are disabled");
              setIsPurchasing(false);
              // In-app purchases are disabled
              Alert.alert(
                "In-App Purchases Disabled",
                "Please enable in-app purchases in your device settings to proceed.",
              );
            }
          });
        } catch (err) {
          console.log("Exception ", err);
          setIsPurchasing(false);
          Alert.alert(
            "In-App Purchases Disabled",
            "Error encountered while checking In-app purchase setting, Try again or contact Support",
          );
        } finally {
          setExitModalVisible(false);
        }
      } else {
        setExitModalVisible(true);
        //  setShowComplianceModal(true);
      }
    } else {
      common.showAlertMsg(
        "Warning",
        "Please select subscription",
        "warning",
        3000,
      );
    }
  };

  const savePurchasedSubscription = async (selectedData, offerToken) => {
    setIsPurchasing(true);
    const filteredSelectedData = {
      ...selectedData,
      FamilyID: userData.FamilyID,
    };
    // console.log(
    //   "🚀 ~ savePurchasedSubscription ~ filteredSelectedData:",
    //   filteredSelectedData
    // );
    // console.log(
    //   "UserData in Create Sub: ",
    //   userData
    // );

    // TO PURCHASE NORMAL SUBSCRIPTION
    await coreService
      .createSubscriptionRecord(
        logUser.token,
        userData,
        filteredSelectedData,
        Platform.OS, // subscriptionSource
      )
      .then(async (confirmResp) => {
        // console.log(
        //   "Create Sub confirn response: ",
        //   confirmResp
        // );
        // console.log("🚀 ~ SubscriptionCart ~ logUser.token:", logUser.token);
        // console.log("🚀 ~ SubscriptionCart ~ userData:", userData);
        // console.log("🚀 ~ SubscriptionCart ~ selectedData:", selectedData);
        // console.log("confirmResp- ", confirmResp.data);
        if (
          confirmResp &&
          confirmResp.status === 200 &&
          confirmResp.data.message == "AlreadySubscribed"
        ) {
          console.log(
            "------------------------------- Family is already subscribed",
          );
          common.showAlertMsg(
            "INFO",
            "Family is already subscribed.",
            "info",
            3000,
          );
          // await updateCart(selectedData); // TODO: use this on more places for code clean
        } else if (
          confirmResp.status === 200
          // && isAcknowledgedAndroid == true && purchaseStateAndroid === 0
        ) {
          var savedData = confirmResp.data.data;

          if (savedData.FamilyID == userData.FamilyID) {
            handleSubscriptionPurchase(confirmResp.data, offerToken);
          } else {
            handleGiftPurchase(confirmResp.data);
          }
        } /// if (confirmResp.status != 200)
        else {
          // common.showAlertMsg(
          //   "ERROR: ",
          //   `Subscription Purchase Failed`,
          //   "danger",
          //   3000
          // );
          console.log("Subscription Purchase Failed");
        }
      })
      .catch((error) => {
        console.log("ERROR", error);
      });
  };

  const handleSubscriptionPurchase = async (
    subscriptionEntryData,
    selectedOfferToken,
  ) => {
    try {
      // setIsLoading(true);
      //console.log("Selected Cart Item ", JSON.stringify(selectedSubscription));
      let userSelectedSubscription = null;
      if (selectedSubscription.ProductID === 1) {
        // console.log(
        //   "selectedCartItems.ProductID === 1 ",
        //   selectedSubscription.ProductID
        // );
        userSelectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.monthly",
        );
      } else if (selectedSubscription.ProductID === 2) {
        // console.log(
        //   "selectedCartItems.ProductID === 2 ",
        //   selectedSubscription.ProductID
        // );
        userSelectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.annual",
        );
      } else {
        // console.log(
        //   "selectedCartItems.ProductID else block -",
        //   selectedSubscription.ProductID
        // );
        userSelectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.annual",
        );
      }
      // await RNIAPHelper.initIAPConnection();
      if (!selectedOfferToken) {
        //  console.log("🚀 ~ userSelectedSubscription:", userSelectedSubscription);
        if (Platform.OS === "android") {
          const selectedOffer =
            userSelectedSubscription.subscriptionOfferDetails.find(
              (offer) => offer.offerId == null, //handles null, undefined or inexistent
            );
          selectedOfferToken = selectedOffer?.offerToken;
        }
      }
      //  console.log("Offer Token ", selectedOfferToken);
      const sku = userSelectedSubscription.productId;
      // const offers = await RNIAPHelper.getSubscriptionsOffer(sku);
      const purchase = await RNIAPHelper.requestSubscription(
        sku,
        selectedOfferToken,
        subscriptionEntryData,
      );
      // console.log("*************Subscription Purchased Successfully......!!!***************         \n", purchase[0].dataAndroid);
      // setIsLoading(false);
      // if (purchase) {
      //   await common.showAlertMsg(
      //     "Success",
      //     "Subscription purchased successfully!",
      //     "success",
      //     3000
      //   );
      // }
      // Alert.alert("Subscription Purchased Successfully......!!!");
      //   await navigation.navigate("ThankYou");
      //   //  await savePurchasedSubscription(purchase, Platform.OS);
      //   // const oldCartData = await common.getAsyncVal("SubscriptionCartData");
      //   // const updatedCartData = oldCartData.filter(
      //   //   (item) => item.FamilyID !== subscriptionEntryData.data.FamilyID
      //   // );
      //   // console.log("updatedCartData-  ", updatedCartData);
      //   // await common.setAsyncVal("SubscriptionCartData", updatedCartData);
      //   // await getFamilyData(logUser.token, userData.FamilyID);
      // }
    } catch (error) {
      console.log("Error during purchase", error);
      setIsPurchasing(false);
      // await navigation.navigate("Error");
    } finally {
      // await navigation.navigate("ThankYou");
      setExitModalVisible(false);
      setShowComplianceModal(false);
    }
  };

  const handleGiftPurchase = async (subscriptionEntryData) => {
    // This function should not be called in this component as it only handles regular subscriptions
    // Kept as fallback for edge cases, but navigation is handled by PURCHASE_SUCCESS listener
    try {
      let selectedGiftSubscription = null;
      if (selectedSubscription.ProductID === 6) {
        selectedGiftSubscription = products.find(
          (x) => x.productId === "sto.products.giftsubs1year",
        );
      } else if (selectedSubscription.ProductID === 7) {
        selectedGiftSubscription = products.find(
          (x) => x.productId === "sto.products.giftsubs2year",
        );
      }

      const sku = selectedGiftSubscription?.productId;
      if (sku) {
        const purchase = await RNIAPHelper.handlePurchase(
          sku,
          subscriptionEntryData,
        );
        // Navigation will be handled by PURCHASE_SUCCESS listener
      }
    } catch (error) {
      console.log("Error during purchase", error);
      setIsPurchasing(false);
    }
  };

  function OnShowComplianceModal() {
    if (Platform.OS === "android") {
      OnExitModalClosed();
      console.log("OnShowComplianceModal");
      setShowComplianceModal(true);
    } else savePurchasedSubscription(selectedSubscription);
  }

  function OnlistModalClosed() {
    console.log("OnModalClosed");
    setShowComplianceModal(false);
  }

  const handleCheckCoupon = async () => {
    Keyboard.dismiss();
    setHasAttemptedToApply(true);
    try {
      const subsList = await common.getAsyncVal("SubscriptionList");
      if (Platform.OS === "ios") {
        try {
          const validCoupon = RNIAPHelper.checkCoupon(
            selectedSubscription,
            coupon,
          );
          if (validCoupon) {
            console.log("VALID COUPON:--", validCoupon);
            setIsCouponValid(true);
            setUserSelectedOffer(validCoupon.identifier);
          } else {
            console.log("Invalid Coupon");
            setIsCouponValid(false);
          }
        } catch (err) {
          console.log("ERROR IN COUPON FOR IOS", err.message);
          setIsCouponValid(false);
        }
      } else {
        const selectedSubs = subsList.find(
          (x) => x.productId === selectedSubscription.AndroidProductID,
        );
        const selectedOffer = selectedSubs?.subscriptionOfferDetails?.find(
          (offer) => offer.offerId === coupon.trim(),
        );
        if (selectedOffer) {
          console.log(
            "🚀 ~ handleCheckCoupon ~ selectedOffer:",
            selectedOffer.offerToken,
          );
          setIsCouponValid(true);
          setUserSelectedOffer(selectedOffer.offerToken);
        } else {
          console.log("Invalid Coupon");
          setIsCouponValid(false);
        }
      }
    } catch (error) {
      console.log("Error checking coupon:", error);
    } finally {
    }
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.inner_container}
      enableOnAndroid={true}
      extraScrollHeight={100}
      enableResetScrollToCoords={false}
      keyboardOpeningTime={0}
      // scrollEnabled={isLandscape}
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={
          isLandscape
            ? !isTablet()
              ? styles.landscape_container
              : styles.landscape_container_tablet
            : !isTablet()
            ? styles.container
            : styles.container_tablet
        }
      >
        <View
          style={
            !isLandscape
              ? !isTablet()
                ? styles.header
                : styles.header_tablet
              : !isTablet()
              ? styles.header_landscape
              : styles.header_lanscape_tablet
          }
        >
          <TouchableOpacity
            disabled={isPurchasing}
            onPress={() => {
              onPrev();
            }}
          >
            <Image source={icons.back_icon2} style={styles.back_icon} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title_head}>
              {Strings.purchaseDetails.title}
            </Text>
          </View>
        </View>
        {selectedSubscription !== null ? (
          <View>
            <View style={styles.purchase_card}>
              <View style={styles.card_header}>
                <Text style={styles.plan_name}>
                  {selectedSubscription.Validity === 365
                    ? "Annual plan"
                    : "Monthly plan"}
                </Text>
                <TouchableOpacity
                  style={styles.icon_container}
                  disabled={isPurchasing}
                  onPress={onPrev}
                >
                  <Image source={icons.edit_icon2} style={styles.icon} />
                  <Text>Change plan</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.card_body}>
                <View style={styles.description_items}>
                  {items.map((_i, indx) => (
                    <View key={indx} style={styles.description_item}>
                      <Image style={styles.badge} source={icons.check_icon} />
                      <View style={styles.description_text_container}>
                        <Text style={styles.description_head}>
                          {_i.title.toString()}
                        </Text>
                        <Text style={styles.description_text}>
                          {_i.description.toString()}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
                {/* <Text>{selectedSubscription.ProductDescription}</Text>
                <Text>20 recording/month</Text>
                <Text>Unlimited family sharing</Text> */}
                <Text style={styles.validity}>
                  Validity : {selectedSubscription.Validity} Days
                </Text>
                <View style={styles.h_line} />
                <View style={styles.price_container}>
                  <Text style={styles.price_text1}>Total</Text>
                  <Text style={styles.price_text2}>
                    ${parseFloat(selectedSubscription.Cost).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.h_dashed_line} />
            <View style={styles.apply_container}>
              <Text style={styles.label}>Apply promo code</Text>
              <View style={styles.input_container}>
                <TextInput
                  style={styles.input}
                  placeholder="Promo code"
                  onChangeText={(value) => {
                    setCoupon(value);
                  }}
                />
                <TouchableOpacity
                  style={
                    coupon.length === 0
                      ? styles.apply_btn_inactive
                      : styles.apply_btn
                  }
                  onPress={() => {
                    handleCheckCoupon();
                  }}
                  disabled={coupon.length === 0 || isPurchasing}
                >
                  <Text
                    style={
                      coupon.length === 0
                        ? styles.apply_text_inactive
                        : styles.apply_text
                    }
                  >
                    Apply
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.validationTextContainer}>
                {hasAttemptedToApply && (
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

            <TouchableHighlight
              style={[
                selectedSubscription === null || isPurchasing
                  ? styles.button
                  : styles.active_button,
              ]}
              disabled={selectedSubscription === null || isPurchasing}
              underlayColor={COLORS.lightBlue2}
              activeOpacity={0.8}
              onPress={async () => {
                await handlePurchase();
              }}
            >
              {/* <Text style={styles.buttonText}>Purchase Now</Text> */}
              <View style={styles.buttonContent}>
                {isPurchasing && (
                  <ActivityIndicator
                    size="small"
                    color="#ffffff"
                    style={styles.loadingIndicator}
                  />
                )}
                <Text style={styles.buttonText}>
                  {isPurchasing ? "Processing..." : "Purchase Now"}
                </Text>
              </View>
            </TouchableHighlight>
          </View>
        ) : (
          <View style={styles.purchase_card}>
            <Text style={styles.no_plan_name}>Please Select a Plan</Text>
          </View>
        )}
      </View>
      {exitModalVisible && adminData?.PIN.length > 0 ? (
        <ParentalGateway
          onCorrectPIN={OnShowComplianceModal}
          onPurchaseClick={savePurchasedSubscription}
          userSelectedOffer={userSelectedOffer}
          selectedData={selectedSubscription}
          ModalClosed={() => {
            OnExitModalClosed();
            setIsPurchasing(false);
          }}
          isVisible={exitModalVisible}
        />
      ) : (
        <ParentalControlMathChallengeModal
          userSelectedOffer={userSelectedOffer}
          selectedData={selectedSubscription}
          onPurchaseClick={savePurchasedSubscription}
          ModalClosed={() => {
            OnExitModalClosed();
            setIsPurchasing(false);
          }}
          isVisible={exitModalVisible}
        />
      )}
    </KeyboardAwareScrollView>
  );
};

export default PurchaseDetails;

const styles = StyleSheet.create({
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flex: 1,
  },
  landscape_container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flex: 1,
    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flex: 1,
    width: "70%",
    alignSelf: "center",
    marginTop: 70,
  },
  landscape_container_tablet: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flex: 1,
    width: "60%",
    alignSelf: "center",
  },
  child_container: {
    width: "100%",
  },
  header: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    paddingLeft: 8,
  },
  header_landscape: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  header_tablet: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  header_lanscape_tablet: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  title_head: {
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    color: "rgba(26, 26, 29, 1)",
    textAlign: "center",
    lineHeight: 32,
  },
  back_icon: {
    height: 24,
    width: 24,
    marginTop: 4,
  },
  purchase_card: {
    borderRadius: 20,
    paddingTop: 16,
    paddingLeft: 14,
    paddingBottom: 16,
    paddingRight: 14,
    backgroundColor: COLORS.white,
    // maxHeight: 236,
    marginTop: 32,
  },
  card_header: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  plan_name: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text,
  },
  no_plan_name: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.cardBorder,
    textAlign: "center",
  },
  icon_container: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  icon: {
    height: 16,
    width: 16,
  },
  card_body: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginTop: 12,
  },
  validity: {
    fontSize: 14,
    marginTop: 10,
    color: COLORS.black,
    fontFamily: typography.fontFamilySecondary.bold,
  },
  h_line: {
    height: 1,
    backgroundColor: "rgba(206, 206, 206, 0.9)",
    width: "100%",
    marginTop: 8,
  },
  price_container: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  price_text1: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
  },
  price_text2: {
    fontSize: 20,
    fontFamily: typography.fontFamilySecondary.bold,
    color: COLORS.text,
  },
  h_dashed_line: {
    borderBottomWidth: 1,
    borderBottomColor: "gray",
    borderStyle: "dashed",
    marginVertical: 10,
    marginTop: 24,
    width: "100%",
  },
  badge: {
    height: 14,
    width: 14,
    marginTop: 3,
  },
  description_items: {
    marginTop: 12,
    display: "flex",
    rowGap: 7,
  },
  description_item: {
    color: COLORS.white,
    display: "flex",
    flexDirection: "row",
    columnGap: 10,
  },
  description_text_container: {
    flex: 1,
    flexShrink: 1,
  },
  description_head: {
    color: COLORS.black,
    lineHeight: 20,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.bold,
  },
  description_text: {
    color: COLORS.black,
    lineHeight: 20,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  apply_container: {
    marginTop: 10,
  },
  label: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text,
  },
  input_container: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 8,
  },
  input: {
    flex: 1,
    height: 56,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 10,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.text,
  },
  apply_btn_inactive: {
    height: 56,
    backgroundColor: COLORS.inactiveBtn,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  apply_text_inactive: {
    color: COLORS.inactiveText,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  apply_btn: {
    height: 56,
    backgroundColor: COLORS.text,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  apply_text: {
    color: COLORS.white,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  validationTextContainer: {
    marginTop: 5,
    marginLeft: 10 * em,
  },
  validationText: {
    fontSize: 12 * em,
    ...FONTS.body4,
  },
  validationText: {
    fontSize: 12 * em,
    ...FONTS.body4,
  },
  total_price_container: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
  },
  tnc_container: {
    marginTop: 40,
    fontSize: 14,
    color: "#000",
    alignItems: "center",
  },
  tnc: {
    flexDirection: "row",
  },
  tnc_text: {
    textDecorationLine: "underline",
    color: "#000000",
  },
  button: {
    justifyContent: "center",
    backgroundColor: "rgba(195, 230, 255, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 32,
    marginBottom: 12,
  },
  active_button: {
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 8,
    alignItems: "center",
    marginTop: 32,
    paddingVertical: 8,
    height: 56,
    marginBottom: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 16,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingIndicator: {
    maginRight: 8,
  },
});
