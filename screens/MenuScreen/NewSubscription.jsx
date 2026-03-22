import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { icons, COLORS } from "../../constants";
import coreService from "../../services/coreService";
import { typography } from "../../constants/theme/theme";
import { Image } from "react-native-elements";
import { useFocusEffect } from "@react-navigation/native";
import Strings from "../../services/strings";
import common from "../../services/common";

const NewSubscription = ({
  selectedSubscription,
  giftCode,
  setGiftCode,
  setSelectedSubscription,
  onNext,
}) => {
  const [subscriptionData, setSubscriptionData] = useState(null);
  // const [selectedSubscription, setSelectedSubscription] = useState(null);
  // const [giftCode, setGiftCode] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );
  const fetchData = async () => {
    try {
      const response = await coreService.GetSubscriptions();
      if (response && response.length > 0) {
        const filteredResponse = response.filter(
          (item) => item.ProductType === "Subscription"
        );
        setSubscriptionData(filteredResponse);
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  const fetchGiftCodeRecord = async (giftCode) => {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      const resp = await coreService.fetchGiftCodeRecord(
        giftCode,
        loggedUser.token
      );
      const giftCodeRecord = resp.data.data;
      if (giftCodeRecord) {
        await common.setAsyncVal("GiftCodeRecord", giftCodeRecord);
        await onNext();
      } else {
        common.showAlertMsg("Warning", Strings.giftCode.error, "warning", 3000);
      }
    } catch (err) {
      console.log(err);
    }
  };
  const handleContinue = async () => {
    Keyboard.dismiss();
    if (giftCode) {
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
  const items = Strings.selectSubscription.description;
  return (
    <View style={styles.desc_container}>
      <Text style={styles.title_head_2}>You're not subscribed !</Text>
      <Text style={styles.desc}>
        Purchase a plan to use all the functionalities of Storytime
      </Text>
      <View style={styles.img_container}>
        <Image source={icons.books} style={styles.img} />
      </View>
      <Text style={[styles.description_head, { marginTop: 5 }]}>
        {"What's Included:"}
      </Text>
      <View style={styles.description_items}>
        {items.map((_i, indx) => (
          <View key={indx} style={styles.description_item}>
            {/* <Image style={styles.badge} source={icons.check_icon} /> */}
            <View style={styles.description_text_container}>
              <Text style={styles.description_head}>{_i.title.toString()}</Text>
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
                    selectedSubscription === item ? styles.active_card : null,
                    selectedSubscription?.ProductID === item.ProductID &&
                      styles.active_card,
                  ]}
                  key={item.ProductID}
                  onPress={() => {
                    setSelectedSubscription(item);
                    setGiftCode("");
                  }}
                >
                  {item.Validity === 365 && (
                    <View style={styles.banner}>
                      <Text style={styles.bannerText}>2 months free</Text>
                    </View>
                  )}
                  <Text style={styles.card_title}>
                    {item.Validity === 30 ? "One Month" : "One Year"}
                  </Text>
                  <Text style={styles.card_price}>
                    $ {parseFloat(item.Cost).toFixed(2)}
                  </Text>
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
      <Text style={styles.text}>Or</Text>
      <View style={styles.gift_container}>
        <Text style={styles.gift_title}>Enter Gift code</Text>
        <TextInput
          style={styles.gift_code}
          placeholder="Type your code"
          value={giftCode}
          onChangeText={(text) => {
            setGiftCode(text);
            // Unselect subscription when typing gift code
            if (text.trim().length > 0 && selectedSubscription !== null) {
              setSelectedSubscription(null);
            }
          }}
          placeholderTextColor={COLORS.placeholderText}
        />
        <Text style={styles.gift_error}>{errorMsg}</Text>
      </View>
      <View style={styles.button_container}>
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
      </View>
    </View>
  );
};

export default NewSubscription;

const styles = StyleSheet.create({
  title_head_1: {
    color: "#000000",
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
  },
  desc_container: {
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 20,
  },
  title_head_2: {
    color: "#000000",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    textAlign: "center",
    marginTop: 8,
  },
  desc: {
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
    width: "70%",
    alignSelf: "center",
    lineHeight: 24,
    marginTop: 5,
  },
  img_container: {
    height: 82,
    width: 82,
    borderRadius: 82,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    alignSelf: "center",
  },
  img: {
    height: 76,
    width: 82,
  },
  badge: {
    height: 13.33,
    width: 13.33,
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
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.bold,
  },
  description_text: {
    color: COLORS.black,
    lineHeight: 20,
    fontSize: 14,
    textAlign: "center",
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
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    paddingLeft: 16,
    display: "flex",
    overflow: "hidden",
    alignItems: "center",
  },
  active_card: {
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
  },
  banner: {
    position: "absolute",
    top: 15,
    right: -26,
    backgroundColor: "rgba(221, 100, 159, 1)",
    paddingVertical: 4,
    paddingHorizontal: 20,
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
    textAlign: "center",
  },
  text: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 16,
    textAlign: "center",
    color: COLORS.black,
  },
  gift_container: {
    marginTop: 16,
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
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
  },
  button_container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 12,
    gap: 10,
  },
  button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(195, 230, 255, 1)",
    borderRadius: 8,
    height: 56,
    paddingTop: 8,
    paddingRight: 16,
    paddingBottom: 8,
    paddingLeft: 16,
    alignItems: "center",
  },
  active_button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 8,
    alignItems: "center",
    paddingTop: 8,
    paddingRight: 16,
    paddingBottom: 8,
    paddingLeft: 16,
    height: 56,
  },
  cancel_button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 8,
    height: 40,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(56, 171, 254, 1)",
  },
  buttonText: {
    color: "#ffffff",
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
  },
  cancel_button_text: {
    color: "rgba(56, 171, 254, 1)",
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 12,
  },
});
