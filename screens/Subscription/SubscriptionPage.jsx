import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  useWindowDimensions,
  TouchableOpacity,
  Keyboard,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Image } from "react-native-elements";
import { COLORS, icons } from "../../constants";
import coreService from "../../services/coreService";
import { TextInput } from "react-native";
import { Pressable } from "react-native";
import common from "../../services/common";
import { useNavigation } from "@react-navigation/native";
import { ScreenHeight, ScreenWidth } from "react-native-elements/dist/helpers";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import Orientation from "react-native-orientation-locker";

const SubscriptionPage = ({
  onNext,
  onPrev,
  selectedSubscription,
  subscriptionData,
  giftCode,
  handleSetGiftCode,
  handleSetSubscriptionData,
  handleSetSelectedSubscription,
}) => {
  const scrollRef = useRef(null);
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();
  const [errorMsg, setErrorMsg] = useState("");
  const isLandscape = width > height;

  const fetchData = async () => {
    try {
      if (subscriptionData && subscriptionData.length === 0) {
        const response = await coreService.GetSubscriptions();
        if (response && response.length > 0) {
          //  console.log("Subscription Data:", response);
          const filteredResponse = response.filter(
            (item) => item.ProductType === "Subscription"
          );
          //  console.log("🚀 ~ fetchData ~ filteredResponse:", filteredResponse);
          handleSetSubscriptionData(filteredResponse);
        }
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);

  const handleOnLiteVersion = () => {
    //navigation.navigate("HomeScreen");
    // if(Strings.HomePageScreenName === "ParentHome"){
    //   Orientation.lockToLandscape();
    // }
    navigation.navigate(Strings.HomePageScreenName);
  };

  const handleContinue = async () => {
    Keyboard.dismiss();
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    if (giftCode) {
      console.log("giftCode-", giftCode);
      console.log("loggedUser-", loggedUser);
      validateGiftCode(giftCode);
    } else {
      onNext();
    }
  };

  const validateGiftCode = (giftCode) => {
    if (giftCode && giftCode.length.toString() == 10) {
      setErrorMsg("");
      fetchGiftCodeRecord(giftCode);
    } else {
      setErrorMsg("Invalid Gift Code");
    }
  };

  async function fetchGiftCodeRecord(giftCode) {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      await coreService
        .fetchGiftCodeRecord(giftCode, loggedUser.token)
        .then(async (resp) => {
          const giftCodeRecord = resp.data.data;
          if (giftCodeRecord) {
            await common.setAsyncVal("GiftCodeRecord", giftCodeRecord);
            await onNext();
          } else {
            console.log("Please Enter Valid Gift Code  ", giftCodeRecord);
            common.showAlertMsg(
              "Warning",
              Strings.giftCode.error,
              "warning",
              3000
            );
          }
        });
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.inner_container}
      enableOnAndroid={true}
      extraScrollHeight={230}
      enableResetScrollToCoords={false}
      keyboardOpeningTime={0}
      // scrollEnabled={isLandscape}
      ref={scrollRef}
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
            ? styles.landscape_container
            : styles.landscape_container_tablet
        }
      >
        <View style={styles.child_container}>
          <View
            style={
              !isLandscape
                ? !isTablet()
                  ? styles.header
                  : styles.header_tablet
                : !isTablet()
                ? styles.header_landscape
                : styles.header_landscape_tablet
            }
          >
            <TouchableOpacity
              onPress={() => {
                //navigation.navigate("HomeScreen");
                // if(Strings.HomePageScreenName === "ParentHome"){
                //   Orientation.lockToLandscape();
                // }
                navigation.navigate(Strings.HomePageScreenName);
              }}
            >
              <Image source={icons.back_icon2} style={styles.back_icon} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title_head}>
                {Strings.selectSubscription.title1}
              </Text>
              <Text style={styles.title_head}>
                {Strings.selectSubscription.title2}
              </Text>
            </View>
          </View>
          <View style={styles.content}>
            <View style={styles.img_container}>
              <Image source={icons.books} style={styles.img} />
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
            <View
              style={
                !isLandscape
                  ? styles.cards_container
                  : styles.cards_container_landscape
              }
            >
              {subscriptionData && subscriptionData.length > 0 ? (
                subscriptionData.map(
                  (item, index) =>
                    index <= 1 && (
                      <Pressable
                        style={[
                          !isLandscape ? styles.card : styles.card_landscape,
                          selectedSubscription === item
                            ? styles.active_card
                            : null,
                          selectedSubscription?.ProductID === item.ProductID &&
                            styles.active_card,
                        ]}
                        key={item.ProductID}
                        onPress={() => {
                          handleSetSelectedSubscription(item);
                          // Clear gift code when subscription is selected
                          if (giftCode && giftCode.trim().length > 0) {
                            handleSetGiftCode("");
                            setErrorMsg(""); // Clear any gift code errors
                          }
                          console.log("🚀 ~ SubscriptionPage ~ item:", item);
                        }}
                      >
                        {item.Validity === 365 && (
                          <View style={styles.banner}>
                            <Text style={styles.bannerText}>Save 50%</Text>
                          </View>
                        )}
                        <Text style={styles.card_title}>
                          {item.Validity === 30 ? "One Month" : "One Year"}
                        </Text>
                        <Text style={styles.card_price}>$ {parseFloat(item.Cost).toFixed(2)}</Text>
                        <Text style={styles.card_footer}>
                          {item.Validity === 30
                            ? "3 day free trial"
                            : "7 day free trial"}
                        </Text>
                      </Pressable>
                    )
                )
              ) : (
                <View style={styles.card}>
                  <Text>Fetching Subscription Data ...</Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.gift_container}>
            <Text style={styles.gift_title}>Enter Gift code</Text>
            <TextInput
              style={styles.gift_code}
              placeholder="Type your code"
              value={giftCode}
              onChangeText={(text) => {
                handleSetGiftCode(text);
                // Unselect subscription when typing gift code
                if (text.trim().length > 0 && selectedSubscription !== null) {
                  handleSetSelectedSubscription(null);
                }
              }}
              placeholderTextColor={COLORS.placeholderText}
            />
            <Text style={styles.gift_error}>{errorMsg}</Text>
          </View>
          <TouchableOpacity
            style={
              giftCode?.trim()
                ? styles.active_button
                : selectedSubscription !== null
                ? styles.active_button
                : styles.button
            }
            disabled={!giftCode?.trim() && selectedSubscription === null}
            activeOpacity={0.8}
            onPress={handleContinue}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
          <Pressable onPress={() => handleOnLiteVersion()}>
            <Text style={styles.footer}>Use lite version</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default SubscriptionPage;

const styles = StyleSheet.create({
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
  },
  container_tablet: {
    width: "70%",
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
    marginTop: 70,
  },
  landscape_container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
    width: "60%",
    alignSelf: "center",
  },
  landscape_container_tablet: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
    width: "60%",
    alignSelf: "center",
  },
  child_container: {
    height: "auto",
    width: "100%",
    flex: 1,
  },
  landscape_child_container: {
    height: "auto",
    width: "100%",
    flex: 1,
    alignItems: "center",
  },
  back_icon: {
    height: 24,
    width: 24,
    marginTop: 4,
  },
  header: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    paddingLeft: 10,
  },
  header_landscape: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  header_tablet: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 10,
  },
  header_landscape_tablet: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  title_head: {
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    color: "rgba(26, 26, 29, 1)",
    textAlign: "center",
    lineHeight: 32,
  },
  content: {
    marginTop: 32,
    display: "flex",
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingTop: 24,
    paddingRight: 12,
    paddingBottom: 24,
    paddingLeft: 12,
  },
  landscape_content: {
    marginTop: 32,
    display: "flex",
    width: "60%",
    alignSelf: "center",
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingTop: 24,
    paddingRight: 12,
    paddingBottom: 24,
    paddingLeft: 12,
  },
  img_container: {
    width: "100%",
    height: "auto",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  img: {
    width: 161,
    height: 160,
  },
  badge: {
    height: 13.33,
    width: 13.33,
    marginTop: 3,
  },
  description_title: {
    color: COLORS.white,
    fontWeight: 700,
    fontSize: 18,
    marginTop: 18,
  },
  description: {
    display: "flex",
    flexDirection: "column",
    rowGap: 4,
    marginTop: 8,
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
  cards_container: {
    display: "flex",
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 16,
    justifyContent: "center",
  },
  cards_container_landscape: {
    display: "flex",
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 16,
    justifyContent: "space-between",
  },
  shadowProp: {
    shadowColor: "#171717",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 2,
  },
  card: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightBlue2,
    borderRadius: 20,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    paddingLeft: 16,
    display: "flex",
    overflow: "hidden",
    alignItems: "center",
  },
  card_landscape: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightBlue2,
    borderRadius: 20,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    paddingLeft: 16,
    display: "flex",
    overflow: "hidden",
    alignItems: "center",
  },
  active_card: {
    width: (ScreenWidth - 16 * 2 - 8 - 12 * 2) / 2,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
    borderRadius: 20,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    paddingLeft: 16,
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
  },
  banner: {
    position: "absolute",
    top: 7,
    right: -19,
    backgroundColor: "rgba(221, 100, 159, 1)",
    paddingVertical: 4,
    paddingHorizontal: 14,
    transform: [{ rotate: "45deg" }],
    zIndex: 10,
  },

  bannerText: {
    color: "#fff",
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 10,
    textAlign: "center",
  },
  card_title: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.bold,
    color: COLORS.textTitle,
    textAlign: "center",
  },
  card_price: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.textTitle2,
    textAlign: "center",
    marginTop: 8,
  },
  card_footer: {
    color: COLORS.textFooter,
    marginTop: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  gift_container: {
    marginTop: 16,
  },
  landscape_gift_container: {
    marginTop: 16,
    width: "60%",
    alignSelf: "center",
  },
  gift_title: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.inputTitle,
  },
  gift_error: {
    fontSize: 14,
    fontWeight: "400",
    color: COLORS.textError,
  },
  gift_code: {
    flex: 1,
    fontSize: 16,
    height: 56,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.black,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingTop: 8,
    paddingRight: 16,
    paddingBottom: 8,
    paddingLeft: 16,
    marginTop: 4,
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
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
  },
  landscape_button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(195, 230, 255, 1)",
    borderRadius: 8,
    height: 56,
    width: "60%",
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 32,
    marginBottom: 12,
    alignSelf: "center",
  },
  landscape_active_button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 8,
    alignItems: "center",
    marginTop: 32,
    width: "60%",
    paddingVertical: 8,
    alignSelf: "center",
    height: 56,
    marginBottom: 12,
  },
  footer: {
    fontFamily: typography.fontFamilySecondary.bold,
    fontSize: 16,
    textDecorationLine: "underline",
    textAlign: "center",
    marginTop: 32,
    color: COLORS.black,
    marginBottom: 10,
  },
});

const items = Strings.selectSubscription.description;
