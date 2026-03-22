import React, { useCallback, useEffect, useState } from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  useWindowDimensions,
  Linking,
  Platform,
  Alert,
  DeviceEventEmitter,
} from "react-native";
import * as RNIap from "react-native-iap";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { icons, COLORS } from "../../constants";
import { Image } from "react-native-elements";
import { typography } from "../../constants/theme/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { isTablet } from "../../utils/responsive";
import Header from "../../components/CommonHeader";
import Ionicons from "react-native-vector-icons/Ionicons";
import common from "../../services/common";
import coreService from "../../services/coreService";
import NewSubscription from "./NewSubscription";
import NewPurchase from "./NewPurchase";
import GiftCode from "../Bookshelves/components/GiftCode";
import ChangeSubscription from "./ChangeSubscription";
import CancelledSubscription from "./CancelledSubscription";
import GuestReaderSubscription from "./GuestReaderSubscription";
import Strings from "../../services/strings";
import CancelSubscription from "../../components/CancelSubscription";
import Heading from "../../components/Heading";

const FamilySubscritpionScreen = () => {
  const [familySubscription, setFamilySubscription] = useState(null);
  const [currentUnsubscribedStep, setCurrentUnsubscribedStep] = useState(0);
  const [currentSubscribedStep, setCurrentSubscribedStep] = useState(0);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [giftCode, setGiftCode] = useState(null);
  const [exitModalVisible, setExitModalVisible] = useState(null);
  const [loggedUserDetails, setLoggedUserDetails] = useState(null);
  const [isLoadingSubscription, setIsLoadingSubscription] = useState(true);

  useEffect(() => {
    const subscription_success = DeviceEventEmitter.addListener(
      "PURCHASE_SUCCESS",
      async () => {
        console.log("PURCHASE_SUCCESS");
        await fetchData();
      },
    );
    const subscription_fail = DeviceEventEmitter.addListener(
      "PURCHASE_FAILURE",
      () => {
        setExitModalVisible(false);
        setSelectedSubscription(null);
        if (navigation.isFocused()) {
          navigation.navigate("Error");
        }
      },
    );

    return () => {
      subscription_success.remove();
      subscription_fail.remove();
    };
  }, []);

  const nextUnsubscribedStep = () => {
    setCurrentUnsubscribedStep((prev) => prev + 1);
  };

  const prevUnsubscribedStep = () => {
    setCurrentUnsubscribedStep((prev) => prev - 1);
  };

  const nextSubscribedStep = () => {
    setCurrentUnsubscribedStep((prev) => prev + 1);
  };

  const prevSubscribedStep = () => {
    setCurrentUnsubscribedStep((prev) => prev - 1);
  };

  const handleSetExitModalVisible = () => {
    setExitModalVisible(true);
  };

  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, []),
  );

  const fetchData = async () => {
    setIsLoadingSubscription(true);
    const userData = await common.getAsyncVal("LoggedUser");
    const familyAdmin = await common.getAsyncVal("FamilyAdminData");
    const loggedUserDetails = await coreService.getLoggedInUserData(
      userData.token,
    );
    const userDetails = loggedUserDetails.data[0];
    setLoggedUserDetails(userDetails);

    // Only fetch subscription data for non-guest users
    if (userDetails.UserTypeID !== "3") {
      const res = await coreService.getFamilyTokensCountOnSubs(
        userData.token,
        userDetails.FamilyID,
      );
      console.log("SUBSCRIPTION DATA----", res.data[0]);
      if (res.data[0]) {
        setFamilySubscription(res.data[0]);
        await common.setAsyncVal("FamilySubscription", res.data[0]);
      } else {
        setFamilySubscription(null); // Explicitly set to null for no subscription
      }
    }
    setIsLoadingSubscription(false);
  };

  const onBack = () => {
    navigation.goBack();
  };

  const unsubscribedSteps = [
    {
      title: "NewSubscription",
      component: (
        <NewSubscription
          selectedSubscription={selectedSubscription}
          setSelectedSubscription={setSelectedSubscription}
          giftCode={giftCode}
          setGiftCode={setGiftCode}
          onNext={nextUnsubscribedStep}
        />
      ),
    },
    giftCode?.trim() === ""
      ? {
          title: "NewPurchase",
          component: (
            <NewPurchase
              selectedSubscription={selectedSubscription}
              onPrev={prevUnsubscribedStep}
              navigationScreen={"FamilySubscritpionScreen"}
            />
          ),
        }
      : {
          title: "GiftCode",
          component: (
            <GiftCode
              onPrev={prevUnsubscribedStep}
              navigationScreen={"FamilySubscritpionScreen"}
            />
          ),
        },
  ];

  const subscribedSteps = [
    {
      title: "ChangeSubscription",
      component: (
        <ChangeSubscription
          familySubscription={familySubscription}
          setFamilySubscription={setFamilySubscription}
          handleSetExitModalVisible={handleSetExitModalVisible}
          onDataRefresh={fetchData}
        />
      ),
    },
  ];

  const cancelledSubsSteps = [
    {
      title: "CancelledSubscription",
      component: (
        <CancelledSubscription familySubscription={familySubscription} />
      ),
    },
  ];

  async function deepLinkToSubscriptions(sku) {
    try {
      const packageName = Strings.packageName;
      const url =
        Platform.OS === "android"
          ? `https://play.google.com/store/account/subscriptions?package=${packageName}`
          : "itms-apps://apps.apple.com/account/subscriptions";

      console.log("Opening subscription management URL:", url);
      await Linking.openURL(url);

      // Refresh data after opening subscription management
      await fetchData();
      setExitModalVisible(false);
    } catch (error) {
      console.error("Error opening subscription management:", error);
      await common.showAlertMsg(
        "ERROR: ",
        "Failed to open subscription management. Please try again.",
        "danger",
        3000,
      );
      setExitModalVisible(false);
    }
  }

  const unSubscribefromStore = async (familyID, sku) => {
    try {
      const connection = await RNIap.initConnection();
      if (connection) {
        await deepLinkToSubscriptions({ sku });
      } else {
        console.error("Failed to initialize IAP connection");
        await common.showAlertMsg(
          "ERROR: ",
          "Failed to connect to App Store. Please try again.",
          "danger",
          3000,
        );
        setExitModalVisible(false);
      }
    } catch (error) {
      console.error("Error in unSubscribefromStore:", error);
      await common.showAlertMsg(
        "ERROR: ",
        "Failed to open subscription management. Please try again.",
        "danger",
        3000,
      );
      setExitModalVisible(false);
    }
  };

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  const cancelSubscription = async (familyID) => {
    const famID = familyID ? familyID : familySubscription.FamilyID;
    console.log("FAMILY ID---", famID);
    Alert.alert("Unsubscribe", Strings.subscription.unsubscribeQues, [
      {
        text: "No",
        onPress: () => console.log("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => {
          if (Platform.OS == "android") {
            cancelGoogleSubscription(famID);
          } else {
            unSubscribefromStore(famID);
          }
        },
      },
    ]);
  };

  const cancelGoogleSubscription = async (familyID) => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const unSubscribeResponse = await coreService.cancelGoogleSubscription(
        userData.token,
        familyID,
      );

      if (unSubscribeResponse && unSubscribeResponse.status === 200) {
        console.log(
          "------------------------Successfully Unsubscribed-----------------------------",
        );

        // Update family admin data if it's the current user's family
        if (familyID == userData.FamilyID) {
          try {
            // Update family admin data
            const familyAdminResponse = await coreService.getFamily(
              userData.token,
              familyID,
            );
            if (familyAdminResponse.data[0]) {
              await common.setAsyncVal(
                "FamilyAdminData",
                familyAdminResponse.data[0],
              );
            }

            // Update subscription data
            const subscriptionResponse =
              await coreService.getFamilyTokensCountOnSubs(
                userData.token,
                familyID,
              );
            if (subscriptionResponse.data[0]) {
              await common.setAsyncVal(
                "FamilySubscription",
                subscriptionResponse.data[0],
              );
            }
          } catch (updateError) {
            console.error(
              "Error updating family data after cancellation:",
              updateError,
            );
          }
        }

        // Show success message
        await common.showAlertMsg(
          "Success",
          Strings.subscription.unsubscribed,
          "success",
          3000,
        );

        // Refresh data to reflect the cancellation
        await fetchData();

        // Close the modal
        setExitModalVisible(false);
      } else {
        console.error("Cancellation failed:", unSubscribeResponse);
        await common.showAlertMsg(
          "ERROR: ",
          Strings.errors.unsubscribe,
          "danger",
          3000,
        );
        setExitModalVisible(false);
      }
    } catch (error) {
      console.error("Error in cancelGoogleSubscription:", error);
      await common.showAlertMsg(
        "ERROR: ",
        "Failed to cancel subscription. Please try again.",
        "danger",
        3000,
      );
      setExitModalVisible(false);
    }
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.signup_background}
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{ transform: [{ scale: 1.5 }] }}
      >
        <SafeAreaView style={styles.safe_area}>
          <View style={styles.white_overlay} />
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Heading heading="My Subscription" onBack={onBack} />
          </View>

          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.inner_container}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={100}
            enableResetScrollToCoords={false}
            keyboardOpeningTime={0}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={
                !isLandscape
                  ? !isTablet()
                    ? styles.container
                    : styles.container_tablet
                  : !isTablet()
                  ? styles.container_landscape
                  : styles.container_landscape_tablet
              }
            >
              {/* <View style={styles.headerRow}>
              <TouchableOpacity style={styles.leftIcon} onPress={onBack}>
                <View style={styles.iconCircle}>
                  <Image source={icons.black_back_arrow} style={styles.icon} />
                </View>
              </TouchableOpacity>
              <Text
                style={styles.header_title}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                My Subscription
              </Text>
              <View style={{ width: 40 }} />
            </View> */}
              {loggedUserDetails === null ? (
                // Loading state - show loading indicator
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Loading...</Text>
                </View>
              ) : loggedUserDetails.UserTypeID === "3" ? (
                // Guest reader
                <GuestReaderSubscription navigation={navigation} />
              ) : isLoadingSubscription ? (
                // Regular user but subscription data still loading
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>
                    Loading subscription data...
                  </Text>
                </View>
              ) : familySubscription !== null &&
                familySubscription.SubscriptionStatus == "Cancelled" ? (
                // Regular user with subscription
                <>{cancelledSubsSteps[currentSubscribedStep].component}</>
              ) : familySubscription !== null &&
                familySubscription.SubscriptionStatus !== "Cancelled" ? (
                // Regular user with subscription
                <>{subscribedSteps[currentSubscribedStep].component}</>
              ) : (
                // Regular user without subscription
                <>{unsubscribedSteps[currentUnsubscribedStep].component}</>
              )}
              {exitModalVisible ? (
                <CancelSubscription
                  onDone={() => cancelSubscription(familySubscription.FamilyID)}
                  onClose={OnExitModalClosed}
                  isVisible={exitModalVisible}
                  setFamilySubscription={setFamilySubscription}
                />
              ) : null}
            </View>
          </KeyboardAwareScrollView>
        </SafeAreaView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default FamilySubscritpionScreen;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
    paddingBottom: 100,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,
    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,
    width: "70%",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,
    width: "60%",
    alignSelf: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.black,
  },
  icon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 99,
    backgroundColor: "rgba(235, 247, 255, 1)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  header_title: {
    color: "#000000",
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
  },
});
