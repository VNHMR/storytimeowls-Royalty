import React, { useEffect, useState } from "react";
import { Image } from "react-native-elements";
import { icons, COLORS } from "../../constants";
import {
  StyleSheet,
  TouchableHighlight,
  Text,
  View,
  TouchableOpacity,
  Pressable,
  useWindowDimensions,
  ScrollView,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ImageBackground } from "react-native";
import { BlurView } from "@react-native-community/blur";
import Strings from "../../services/strings";
import {
  greenBird,
  guestLogo,
  userTypeFamily,
  userTypeGuest,
} from "../../constants/imagesUrls";
import { typography } from "../../constants/theme/theme";
import common from "../../services/common";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import { TextInput } from "react-native-gesture-handler";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { widthPercentageToDP } from "react-native-responsive-screen";
import { isTablet } from "../../utils/responsive";
import coreService from "../../services/coreService";

const Buygift = ({ navigation }) => {
  const [code, setCode] = useState("");
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const handleTextChange = (value) => {
    setCode(value);
  };

  const handleBuyGift = () => {
    const params = {
      goToGiftPurchaseDetails: false,
      comingFrom:"ReaderFlow"
    };
    navigation.navigate("MultiStepperGift", params);
  };

  const handleContinue = async () => {
    try {
      Keyboard.dismiss();
      const response = await coreService.fetchInviteCodeRecord(code);
      console.log("🚀 ~ handleContinue ~ response:", response.data.data);
      const data = response.data.data;
      if (data.ReceiverEmail) {
        await common.showCustomMsg(
          "Success",
          `${Strings.notification_msg.inviteGiftCode.success}`,
          "success",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
        const params = {
          userEmail: data.ReceiverEmail,
          inviteCode: data.InviteCode,
        };
        navigation.navigate("VerifyEmail", params);
      }
    } catch (error) {
      await common.showCustomMsg(
        "Warning",
        `${Strings.notification_msg.inviteGiftCode.error}`,
        "warning",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
    }
  };

  const handleForgotCode = () => {
    navigation.navigate("ForgetGuestReaderCode");
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.background}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={
            !isLandscape
              ? !isTablet()
                ? styles.inner_container
                : styles.inner_container_tablet
              : !isTablet()
              ? styles.inner_container_landscape
              : styles.inner_container_landscape_tablet
          }
          enableOnAndroid={true}
          extraScrollHeight={150}
          enableResetScrollToCoords={false}
          keyboardOpeningTime={0}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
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
                  navigation.goBack();
              }}
            >
            <Image source={icons.back_icon} style={styles.back_icon} />
            </TouchableOpacity>
            <View>
              <Text style={styles.title_head}>
                {Strings.buyGiftScreen.title}
              </Text>
            </View>
          </View>
          <View style={styles.img_container}>
            <BlurView style={styles.blur_bg} blurType="light" blurAmount={3} />

            <View style={styles.container_family}>
              <View style={styles.text_img_container}>
                <Text style={styles.card_text}>
                  {Strings.buyGiftScreen.sendGift.title}
                </Text>
                {guestLogo ? (
                  <Image
                    source={guestLogo}
                    style={styles.image_family}
                    resizeMode="contain"
                  />
                ) : (
                  <ActivityIndicator
                    size={"small"}
                    color={COLORS.progressBar}
                  />
                )}
              </View>
              <TouchableOpacity
                style={
                  !isLandscape ? styles.btn_family : styles.btn_family_landscape
                }
                activeOpacity={0.8}
                onPress={() => handleBuyGift()}
              >
                <Text style={styles.buttonText}>Buy Gift</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.img_container}>
            <BlurView style={styles.blur_bg} blurType="light" blurAmount={3} />

            <View style={styles.container_family}>
              <View style={styles.text_img_container}>
                <Text style={styles.card_text}>
                  {Strings.buyGiftScreen.receiveGift.title}
                </Text>
                {greenBird ? (
                  <Image
                    source={greenBird}
                    style={styles.image_guest}
                    resizeMode="contain"
                  />
                ) : (
                  <ActivityIndicator
                    size={"small"}
                    color={COLORS.progressBar}
                  />
                )}
              </View>
              <View style={styles.code_container}>
                <Text style={styles.card_text}>
                  {Strings.buyGiftScreen.receiveGift.subtitle}
                </Text>
                <TextInput
                  style={[styles.input]}
                  placeholder="Enter code"
                  onChangeText={(value) => {
                    handleTextChange(value);
                  }}
                />
                <TouchableOpacity
                  style={[
                    !isLandscape
                      ? code === ""
                        ? styles.btn_guest_inactive
                        : styles.btn_guest
                      : code === ""
                      ? styles.btn_guest_landscape_inactive
                      : styles.btn_guest_landscape,
                  ]}
                  activeOpacity={0.8}
                  disabled={code === ""}
                  onPress={() => handleContinue()}
                >
                  <Text style={styles.buttonText}>Continue</Text>
                </TouchableOpacity>
                <Pressable onPress={() => handleForgotCode()}>
                  <Text style={styles.forgot_code}>Forgot your code ?</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default Buygift;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  head: {
    textAlign: "center",
    fontSize: 32,
    color: COLORS.white,
    fontFamily: typography.fontFamily.bold,
    marginTop: 32,
  },
  inner_container: {
    width: "100%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
  },
  inner_container_landscape: {
    width: "60%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  inner_container_tablet: {
    width: "70%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    marginTop: 70,
  },
  inner_container_landscape_tablet: {
    width: "50%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  text_img_container: {
    flexGrow: 1,
    alignItems: "center",
    gap: 5,
  },
  container_family: {
    flex: 1,
    paddingTop: 16,
    paddingRight: 12,
    paddingBottom: 16,
    paddingLeft: 12,
    gap: 15,
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  code_container: {
    width: "100%",
  },
  card_text: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
    lineHeight: 24,
  },
  image_family: {
    width: 130,
    height: 92,
    marginTop: 12,
  },
  image_guest: {
    width: 180,
    height: 92,
  },
  img_container: {
    width: "100%",
    borderRadius: 20,
    marginTop: 24,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  img_container_landscape: {
    width: "70%",
    borderRadius: 20,
    marginTop: 24,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  blur_bg: {
    backgroundColor: "rgba(11, 15, 18, 0.35)",
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  btn_family: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,

    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  btn_family_landscape: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,

    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  btn_guest: {
    backgroundColor: "rgba(221, 100, 159, 1)",
    width: "100%",
    height: 56,

    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  btn_guest_landscape: {
    backgroundColor: "rgba(221, 100, 159, 1)",
    width: "100%",
    height: 56,

    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  btn_guest_inactive: {
    backgroundColor: "rgba(255, 216, 235, 1)",
    width: "100%",
    height: 56,

    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  btn_guest_landscape_inactive: {
    backgroundColor: "rgba(255, 216, 235, 1)",
    width: "100%",
    height: 56,

    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  input: {
    width: "100%",
    height: 56,
    backgroundColor: "#ffffff",
    marginBottom: 8,
    marginTop: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  forgot_code: {
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
    alignSelf: "center",
    textDecorationLine: "underline",
    marginTop: 16,
  },
  account_exist: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 12,
  },
  sign_in: {
    color: COLORS.white,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 8,
    textDecorationLine: "underline",
  },
  back_icon: {
    height: 24,
    width: 24,
    marginTop: 24,
  },
  header: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    paddingLeft: 10,
    alignItems: "center",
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
    fontSize: 32,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    lineHeight: 32,
    color: COLORS.white,
    marginTop: 32,
  },
});