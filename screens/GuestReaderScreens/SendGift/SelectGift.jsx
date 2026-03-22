import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  useWindowDimensions,
  TouchableOpacity,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Image } from "react-native-elements";
import { COLORS, icons } from "../../../constants";
import coreService from "../../../services/coreService";
import common from "../../../services/common";
import { ScreenHeight, ScreenWidth } from "react-native-elements/dist/helpers";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../../services/strings";
import { typography } from "../../../constants/theme/theme";
import { guestLogo } from "../../../constants/imagesUrls";
import { isTablet } from "../../../utils/responsive";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";

const SelectGift = ({
  onNext,
  selectedSubscription,
  handleSetSelectedSubscription,
  subscriptionData,
  handleSetSubscriptionData,
}) => {
  const { width, height } = useWindowDimensions();
  const route = useRoute();
  const navigation = useNavigation();
  const isLandscape = width > height;
  const flow = route.params.comingFrom;
  const [logUser, setLogUser] = useState(null);

  const fetchData = async () => {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      setLogUser(loggedUser);
      if (subscriptionData.length === 0) {
        const response = await coreService.GetSubscriptions();
        if (response && response.length > 0) {
        //  console.log("Subscription Data:", response);
          const giftSubscriptions = response.filter(
            (item) => item.ProductType === "GiftSubscription"
          );
        //  console.log("🚀 ~ fetchData ~ filteredResponse:", giftSubscriptions);
          handleSetSubscriptionData(giftSubscriptions);
        }
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);

  const handleContinue = async () => {
    if (logUser) {
      onNext();
    } else {
      const params = {
        navigateToGiftScreenPurchase: true,
        userEmail: null,
        comingFrom: flow
      };
      navigation.navigate("MultiStepper", params);
    }
  };
  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.inner_container}
      enableOnAndroid={true}
      extraScrollHeight={230}
      enableResetScrollToCoords={false}
      keyboardOpeningTime={0}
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
              style={styles.backButton}
              onPress={async() => {
                if(logUser && logUser.token){
                  navigation.navigate(Strings.HomePageScreenName)
                }else{
                  navigation.goBack();
                }
                
              }}
            >
              <Image source={icons.back_icon2} style={styles.back_icon} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title_head}>
                {Strings.buyGiftScreen.selectYourGift.title}
              </Text>
            </View>
          </View>
          <View style={styles.content}>
            <View style={styles.img_container}>
              <Image source={guestLogo} style={styles.img} />
            </View>
            <Text style={styles.description_head}>
              {Strings.buyGiftScreen.selectYourGift.description_title}
            </Text>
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
              {subscriptionData.length > 0 ? (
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
                          console.log("🚀 ~ SubscriptionPage ~ item:", item);
                        }}
                      >
                        {item.Validity === 730 && (
                          <View style={styles.banner}>
                            <Text style={styles.bannerText}>Save 50%</Text>
                          </View>
                        )}
                        <Text style={styles.card_title}>
                          {item.Validity === 365 ? "One Year" : "Two Year"}
                        </Text>
                        <Text style={styles.card_price}>$ {item.Cost}</Text>
                      </Pressable>
                    )
                )
              ) : (
                <View style={styles.card}>
                  <Text>Fetching Gift Subscription Data ...</Text>
                </View>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={
              selectedSubscription === null
                ? styles.button
                : styles.active_button
            }
            disabled={selectedSubscription === null}
            activeOpacity={0.8}
            onPress={() => {
              handleContinue();
            }}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default SelectGift;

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
  landscape_container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
    width: "70%",
    alignSelf: "center",
    marginTop: 70,
  },
  landscape_container_tablet: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
    width: "60%",
    alignSelf: "center",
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
  card: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightBlue2,
    borderRadius: 20,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 44,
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
    paddingBottom: 44,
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
    fontFamily: typography.fontFamilySecondary.regular,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingTop: 8,
    paddingRight: 16,
    paddingBottom: 8,
    paddingLeft: 16,
    marginTop: 8,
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

const items = Strings.buyGiftScreen.selectYourGift.description;
