import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Image } from "react-native-elements";
import { ScrollView } from "react-native-gesture-handler";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import { useNavigation } from "@react-navigation/native";
import Clipboard from "@react-native-clipboard/clipboard";

const SentGiftCode = ({ route }) => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { giftMailRecord } = route.params.giftMailRecord ? route.params : [];
  const { guestOnly } = route.params;
  const { comingFrom } = route.params;
  const isLandscape = width > height;
  const [copied, setCopied] = useState(false);

  function onBack() {
    if (comingFrom == "GiftSubscription") {
      navigation.navigate("GiftSubscription");
    }
    else {
      navigation.navigate("Bookshelves");
    }
  }

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.giftThankyou_bg}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <SafeAreaView style={styles.safe_area}>
          <ScrollView
            contentContainerStyle={[
              !isLandscape
                ? !isTablet()
                  ? styles.inner_container
                  : styles.inner_container_tablet
                : !isTablet()
                  ? styles.inner_container_landscape
                  : styles.inner_container_landscape_tablet,
            ]}
            //   scrollEnabled={isLandscape}
            showsVerticalScrollIndicator={false}
          >
            <View style={guestOnly ? styles.icon_head : styles.icon_headFC}>
              <View style={styles.icon_container}>
                <Image source={icons.success_icon} style={styles.icon} />
              </View>

              <Text style={styles.text1}>
                {Strings.editShareGift.title1}
              </Text>

              <Text style={styles.text}>
                {Strings.editShareGift.title2}
              </Text>
            </View>
            <View>
              {guestOnly && giftMailRecord ?
                <View style={styles.info_container}>
                  <Text style={styles.info_head_title}>Recipient info</Text>
                  <View style={styles.info_desc}>
                    <View style={styles.info}>
                      <Text style={styles.info_title}>Name: </Text>
                      <Text style={styles.info_content}>
                        {giftMailRecord?.ReceiverName}
                      </Text>
                    </View>
                    <View style={styles.info}>
                      <Text style={styles.info_title}>Email: </Text>
                      <Text style={styles.info_content}>
                        {giftMailRecord?.ReceiverEmail}
                      </Text>
                    </View>
                    <View style={styles.info}>
                      <Text style={styles.info_title}>Gift Code: </Text>
                      <Text style={styles.info_content}>
                        {giftMailRecord?.GiftSubscriptionCode}
                      </Text>
                    </View>
                    <Pressable
                      style={styles.copy_content}
                      onPress={() => {
                        if (giftMailRecord?.GiftSubscriptionCode) {
                          //const copyText = `Name: ${giftMailRecord?.ReceiverName}\nEmail: ${giftMailRecord?.ReceiverEmail}\nGift Code: ${giftMailRecord?.GiftSubscriptionCode}`;
                          const copyText = `${giftMailRecord?.GiftSubscriptionCode}`;
                          Clipboard.setString(copyText);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 1500);
                        }
                      }}
                    >
                      <Image source={icons.copy_icon} style={styles.copy_icon} />
                      <Text style={styles.info_content}>Copy info</Text>
                    </Pressable>
                  </View>
                </View> : <></>}
              {copied && (
                <Text
                  style={{
                    fontFamily: typography.fontFamilySecondary.regular,
                    color: "#fff",
                    fontSize: 14,
                    marginTop: 6,
                    marginLeft: 2,
                  }}
                >
                  Copied!
                </Text>
              )}
            </View>
            <View>
              <TouchableOpacity
                style={styles.btn}
                activeOpacity={0.9}
                onPress={() => {
                  onBack();
                }}
              >
                <Text style={styles.buttonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>

      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default SentGiftCode;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  scroll_inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  container: {
    flexGrow: 1,
    width: "100%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
  },
  landscape_container: {
    flexGrow: 1,
    width: "60%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
  },
  icon_head: {
    display: "flex",
    alignItems: "center"
  },
  icon_headFC: {
    display: "flex",
    alignItems: "center",
    marginTop: 100
  },
  inner_container: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    justifyContent: "space-between",
    flexGrow: 1,
  },
  inner_container_tablet: {
    width: "70%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    gap: 50,
    alignSelf: "center",
    justifyContent: "center",
    flexGrow: 1,
  },
  inner_container_landscape: {
    width: "60%",
    gap: 15,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "50%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    flexGrow: 1,
    justifyContent: "space-between",
    alignSelf: "center",
  },
  icon_container: {
    height: 88,
    width: 88,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  text1: {
    fontSize: 32,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
    marginTop: 24,
  },
  text: {
    fontSize: 32,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
    // marginTop: 24,
  },
  text2: {
    fontSize: 32,
    fontWeight: "700",
    color: COLORS.white,
  },
  text3: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.white,
    marginTop: 10,
    textAlign: "center",
    lineHeight: 24,
  },
  icon: {
    height: 48,
    width: 48,
  },
  info_container: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingTop: 20,
    paddingRight: 16,
    paddingBottom: 20,
    paddingLeft: 16,
  },
  info_head_title: {
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text,
    fontSize: 18,
  },
  info_desc: {
    gap: 9,
    marginTop: 12,
  },
  info: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },

  copy_content: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 3,
  },
  info_title: {
    fontFamily: typography.fontFamilySecondary.bold,
    color: COLORS.text,
  },
  info_content: {
    fontFamily: typography.fontFamilySecondary.regular,
  },
  copy_icon: {
    height: 20,
    width: 20,
  },
  btn: {
    marginVertical: 8,
    backgroundColor: "rgba(56, 171, 254, 1)",

    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",

    marginBottom: 24,
    borderRadius: 12,
  },
  btn_outline: {
    marginVertical: 8,
    borderColor: "rgba(56, 171, 254, 1)",
    borderWidth: 1,

    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});
