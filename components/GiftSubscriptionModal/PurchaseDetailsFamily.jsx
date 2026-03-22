import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Alert,
  Platform,
  StyleSheet,
  Text,
  Image,
  TouchableHighlight,
  useWindowDimensions,
  TouchableOpacity,
  NativeModules,
  DeviceEventEmitter,
  ActivityIndicator,
} from "react-native";
import { em } from "../../constants/uivar";
import { COLORS, FONTS, icons } from "../../constants";
import ParentalControlMathChallengeModal from "../../screens/ParentalControlMathChallengeModal";
import common from "../../services/common";
import coreService from "../../services/coreService";
import RNIAPHelper from "../../services/RNIAPHelper";
import { useNavigation } from "@react-navigation/native";
import ParentalGateway from "../../components/ParentalGateway";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
const { InAppUtils } = NativeModules;

const items = Strings.buyGiftScreen.purchaseDetails.description;

const PurchaseDetailsFamily = ({
  selectedSubscription,
  selectedFamilyId,
  onPrev,
  onClose,
  comingFrom,
}) => {
  const [opeStatus, setOpeStatus] = useState(0);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [adminData, setAdminData] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAbandoned, setIsAbandoned] = useState(false);
  const [defaultFamily, setDefaultFamily] = useState(null);
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [isCouponValid, setIsCouponValid] = useState(false);
  const [hasAttemptedToApply, setHasAttemptedToApply] = useState(false);
  const [userSelectedOffer, setUserSelectedOffer] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [savedSubscriptionEntryData, setSavedSubscriptionEntryData] =
    useState(null);
  const scrollRef = useRef(null);
  const giftPurchaseDataRef = useRef(null); // Store gift purchase data for navigation

  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();

  const isLandscape = width > height;

  useEffect(() => {
    console.log(
      "****************************** PurchaseDetailsFamily selectedFamilyId  - ",
      selectedFamilyId,
    );
    console.log(
      "****************************** $%%%%%%%%%%%%% selectedSubscription  - ",
      selectedSubscription,
    );
    fetchData();
  }, []);

  useEffect(() => {
    const subscription_success = DeviceEventEmitter.addListener(
      "PURCHASE_SUCCESS",
      () => {
        console.log(
          "PURCHASE_SUCCESS in PurchaseDetailsFamily----------------->>>>>>>>>>>>>>>>>",
        );
        setIsPurchasing(false);
        onClose();

        // Check if we have gift purchase data stored in ref
        const giftData = giftPurchaseDataRef.current;
        console.log(
          "PurchaseDetailsFamily - giftPurchaseDataRef.current:",
          giftData,
        );
        console.log(
          "PurchaseDetailsFamily - selectedFamilyId:",
          selectedFamilyId,
        );

        if (giftData) {
          if (selectedFamilyId) {
            // This navigation is for FC from GS and BS both......
            console.log(
              "------------------PurchaseDetailsFamily: Navigating to SentGiftCode for FC from GS and BS both",
            );
            navigation.navigate("SentGiftCode", { comingFrom: comingFrom });
            giftPurchaseDataRef.current = null; // Clear after navigation
          } else {
            // This navigation is for new purchase and send already purchased gift from GS.
            console.log(
              "------------------PurchaseDetailsFamily: Navigating to SendGiftSubs for new Gift purchase",
            );
            navigation.navigate("SendGiftSubs", {
              subscriptionEntryData: giftData,
              ParentScreen: "FamilyList",
              comingFrom: comingFrom,
            });
            giftPurchaseDataRef.current = null; // Clear after navigation
          }
        } else {
          console.log(
            "PurchaseDetailsFamily: No gift data found, navigation handled elsewhere",
          );
        }
      },
    );
    const subscription_fail = DeviceEventEmitter.addListener(
      "PURCHASE_FAILURE",
      () => {
        setIsPurchasing(false);
        giftPurchaseDataRef.current = null; // Clear on failure
        onClose();
        navigation.navigate("Error");
      },
    );

    return () => {
      subscription_success.remove();
      subscription_fail.remove();
    };
  }, []);

  async function fetchData() {
    const [loggedUser, loggedUserData, defaultFamilyData] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
      common.getAsyncVal("DefaultFamilyData"),
    ]);
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setDefaultFamily(defaultFamilyData);

    const res = await coreService.getFamily(
      loggedUser.token,
      loggedUserData.FamilyID,
    );
    const familyAdmin = res.data[0];
    console.log(
      "-------------------------------- FamilyAdminData IN PurchaseDetailsFamily ------------------------   ",
      familyAdmin,
    );
    setAdminData(familyAdmin);
    await common.setAsyncVal("FamilyAdminData", familyAdmin);

    if (loggedUserData.UserTypeID == "1" || loggedUserData.UserTypeID == "2") {
      setIsAdmin(true);
    } else {
      if (familyAdmin.Email == defaultFamilyData.Email) {
        setIsAbandoned(true);
      }
    }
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
    console.log(
      "-------------------- savePurchasedSubscription --------------------",
      selectedData,
    );
    const filteredSelectedData = {
      ...selectedData,
      FamilyID: selectedFamilyId ? selectedFamilyId : null, // FamilyID is not required for unregistered guest invitation
    };
    const gs_Param = selectedFamilyId ? null : "Guest-GiftSubscription"; // gs_Param is not required for connected family gift subscription.
    // console.log(
    //   "-------------------- filteredSelectedData --------------------",
    //   filteredSelectedData
    // );
    await coreService
      .createSubscriptionRecord(
        logUser.token,
        userData,
        filteredSelectedData,
        Platform.OS, // subscriptionSource
        gs_Param,
      )
      .then(async (confirmResp) => {
        console.log("confirmResp- ", confirmResp.data);
        if (
          confirmResp &&
          confirmResp.status === 200 &&
          confirmResp.data.message == "AlreadySubscribed"
        ) {
          console.log(
            "------------------------------- Family is already subscribed",
          );
          setIsPurchasing(false);
          common.showAlertMsg(
            "INFO",
            "Family is already subscribed.",
            "info",
            3000,
          );
        } else if (
          confirmResp.status === 200
          // && isAcknowledgedAndroid == true && purchaseStateAndroid === 0
        ) {
          handleGiftPurchase(confirmResp.data);
        } else {
          setIsPurchasing(false);
          common.showAlertMsg(
            "ERROR: ",
            `Subscription Purchase Failed, Please try after sometime.`,
            "danger",
            3000,
          );
          console.log("Subscription Purchase Failed");
        }
      })
      .catch((error) => {
        console.log("ERROR", error);
        setIsPurchasing(false);
      });
  };

  const handleGiftPurchase = async (subscriptionEntryData) => {
    try {
      let selectedGiftSubscription = null;
      if (selectedSubscription.ProductID === 6) {
        console.log(
          "selectedCartItems.ProductID === 6",
          selectedSubscription.ProductID,
        );
        selectedGiftSubscription = products.find(
          (x) => x.productId === "sto.products.giftsubs1year",
        );
      } else if (selectedSubscription.ProductID === 7) {
        console.log(
          "selectedCartItems.ProductID === 7",
          selectedSubscription.ProductID,
        );
        selectedGiftSubscription = products.find(
          (x) => x.productId === "sto.products.giftsubs2year",
        );
      }

      const sku = selectedGiftSubscription.productId;
      // Store subscription data in ref BEFORE purchase so it's available when PURCHASE_SUCCESS fires
      const subscriptionData =
        subscriptionEntryData?.data || subscriptionEntryData;
      giftPurchaseDataRef.current = subscriptionData;
      setSavedSubscriptionEntryData(subscriptionData);
      console.log(
        "PurchaseDetailsFamily - Stored subscription data in ref before purchase:",
        subscriptionData,
      );

      const purchase = await RNIAPHelper.handlePurchase(
        sku,
        subscriptionEntryData,
      );
      // Navigation will be handled by PURCHASE_SUCCESS listener
      // Don't navigate here as the purchase success event will handle it
      if (purchase) {
        console.log(
          "PurchaseDetailsFamily - Purchase initiated successfully, waiting for PURCHASE_SUCCESS event",
        );
        await getFamilyData(logUser.token, subscriptionEntryData.data.FamilyID);
      }
    } catch (error) {
      console.log("Error during purchase", error);
      setIsPurchasing(false);
      navigation.navigate("Error");
    }
  };

  const getFamilyData = async (Token, FamilyID, newPurchase) => {
    try {
      await coreService.getFamily(Token, FamilyID).then(async (res) => {
        const selectedFamilyData = res.data[0];
        console.log("Family Data :" + JSON.stringify(selectedFamilyData));
        if (userData.FamilyID == FamilyID) {
          await common.setAsyncVal("FamilyAdminData", selectedFamilyData);
        }
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "LOGIN - getFamilyData");
    }
  };

  function OnShowComplianceModal() {
    if (Platform.OS === "android") {
      OnExitModalClosed();
      console.log("OnShowComplianceModal");
      setShowComplianceModal(true);
    } else savePurchasedSubscription(selectedSubscription);
  }
  const handleCheckCoupon = async () => {
    setHasAttemptedToApply(true);
    try {
      const subsList = await common.getAsyncVal("SubscriptionList");

      const selectedSubs = subsList.find(
        (x) => x.productId === selectedSubscription.AndroidProductID,
      );
      const selectedOffer = selectedSubs.subscriptionOfferDetails.find(
        (offer) => offer.offerId === coupon.toLowerCase().trim(),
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
    } catch (error) {
      console.log("Error checking coupon:", error);
    } finally {
    }
  };
  return (
    <View style={styles.child_container}>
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
          <Text style={styles.title_head}>{Strings.purchaseDetails.title}</Text>
        </View>
      </View>
      {selectedSubscription !== null ? (
        <View>
          <View style={styles.purchase_card}>
            <View style={styles.card_header}>
              <Text style={styles.plan_name}>
                {selectedSubscription.Validity === 365
                  ? "Yearly plan"
                  : "Two year plan"}
              </Text>
              <TouchableOpacity
                style={styles.icon_container}
                disabled={isPurchasing}
                onPress={() => {
                  onPrev();
                }}
              >
                <Image source={icons.edit_icon2} style={styles.icon} />
                <Text>Change Plan</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.card_body}>
              <View>
                <Text style={styles.plan_title}>
                  {Strings.buyGiftScreen.selectYourGift.description_title}
                </Text>
              </View>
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
            {/* <Text style={styles.label}>Apply promo code</Text>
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
                  disabled={coupon.length === 0}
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
              </View> */}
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

      {exitModalVisible &&
      isAdmin && // If user is admin then he can't be defaultFamily's member
      adminData?.PIN.length > 0 ? (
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
          Purchase={true}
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
    </View>
  );
};

export default PurchaseDetailsFamily;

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
    height: 13.33,
    width: 13.33,
    marginTop: 3,
  },
  description_items: {
    marginTop: 8,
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
  plan_title: {
    color: COLORS.black,
    lineHeight: 20,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.bold,
    marginTop: 10,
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
    height: 40,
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
    height: 40,
    marginBottom: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingIndicator: {
    marginRight: 8,
  },
  button_row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 32,
    marginBottom: 12,
    gap: 10,
  },
  cancel_button: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    height: 40,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(56, 171, 254, 1)",
    justifyContent: "center",
  },
  cancel_button_text: {
    color: "rgba(56, 171, 254, 1)",
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 12,
  },
});
