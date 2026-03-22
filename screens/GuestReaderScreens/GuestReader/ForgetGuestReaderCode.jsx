import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Keyboard,
  useWindowDimensions,
  TouchableOpacity,
  TextInput,
  Pressable,
  TouchableWithoutFeedback,
  TouchableWithoutFeedbackComponent,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS, icons } from "../../../constants";
import { Button, Image } from "react-native-elements";
import React, { useState, useEffect, useRef } from "react";
import Icon from "react-native-vector-icons/Feather";
import { Linking } from "react-native";
import coreService from "../../../services/coreService";
import common from "../../../services/common";
import ParentalControlMathChallengeModal from "../../ParentalControlMathChallengeModal";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { useNavigation } from "@react-navigation/native";
import config from "../../../config.json";
import { KeyboardAvoidingView } from "react-native";
import { Platform } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../../services/strings";
import { typography } from "../../../constants/theme/theme";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import { isTablet } from "../../../utils/responsive";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";
import CheckBox from "@react-native-community/checkbox";
import { greenBird2 } from "../../../constants/imagesUrls";

const ForgetGuestReaderCode = () => {
  const scrollRef = useRef(null);
  const [email, setEmail] = useState("");
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [focusedInput, setFocusedInput] = useState(null);
  const [errors, setErrors] = useState({
    email: "",
  });
  const [touched, setTouched] = useState({
    email: false,
  });
  const navigation = useNavigation();

  const validateEmail = (email) => {
    let newErrors = { ...errors };

    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid.";
    } else {
      delete newErrors.email;
    }
    setErrors(newErrors);
  };
  const handleSetEmail = (value) => {
    setEmail(value);
    setTouched((prev) => ({ ...prev, email: true }));
    validateEmail(value);
  };
  const handleContinue = async () => {
    try {
      const response = await coreService.checkandResendInvitation(email);
      if (!response.data.message.includes("NO RECORD FOUND")) {
        await common.showCustomMsg(
          "Success",
          `${Strings.notification_msg.inviteGiftCode.forgotCode}`,
          "success",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
        navigation.navigate("ForgotCodeThankyou");
      } else {
        const newError = { ...errors };
        newError.email =
          "There is no code associated with the email. Please provide a valid email.";
        setErrors(newError);
      }
    } catch (error) {
      await common.showCustomMsg(
        "Warning",
        `${error.message}`,
        "warning",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
      console.log("🚀 ~ handleContinue ~ error:", error);
    }
    // const params = {
    //   navigateToGiftScreenPurchase: false,
    //   userEmail: email,
    // };
  };
  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.signup_background}
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{
          transform: [{ scale: 1.5 }],
        }}
      >
        <View style={styles.white_overlay} />

        <KeyboardAwareScrollView
          ref={scrollRef}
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
            <View>
              <TouchableOpacity
                onPress={() => {
                  navigation.goBack();
                }}
              >
                <Image source={icons.back_icon2} style={styles.back_icon} />
              </TouchableOpacity>
              <Text style={styles.title_head_1}>
                {Strings.buyGiftScreen.forgotCode.title}
              </Text>
              <Text style={styles.title_head_2}>
                {Strings.buyGiftScreen.forgotCode.subtitle}
              </Text>
              <View style={styles.img_container}>
                <Image style={styles.img} source={greenBird2} />
              </View>
              <Text style={styles.input_title}>
                {Strings.buyGiftScreen.forgotCode.signInLabel}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  touched.email &&
                    errors?.email?.length > 0 &&
                    styles.errorFocusedInput,
                  focusedInput === "email" &&
                    !errors.email &&
                    styles.focusedInput,
                ]}
                placeholder="Example@gmail.com"
                value={email}
                onChangeText={(value) => handleSetEmail(value)}
                onFocus={() => {
                  setFocusedInput("email");
                }}
                onBlur={() => {
                  setFocusedInput(null);
                  setTouched((prev) => ({ ...prev, email: false }));
                }}
              />
              {errors.email && <Text style={styles.error}>{errors.email}</Text>}
            </View>
            <TouchableOpacity
              style={
                // !isLandscape
                //  ?
                Object.keys(errors).length > 0 || email.length === 0
                  ? styles.inactive_btn
                  : styles.btn
                //  : styles.btn_landscape
              }
              activeOpacity={0.9}
              onPress={() => {
                handleContinue();
              }}
              disabled={Object.keys(errors).length > 0 || email.length === 0}
            >
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ForgetGuestReaderCode;

const styles = StyleSheet.create({
  bg_img: {
    flex: 1,
    width: "100%",
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container_main: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    flexGrow: 1,

    paddingTop: 60,
  },
  container_landscape: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 60,

    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 70,
    width: "70%",

    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 60,

    width: "60%",
    alignSelf: "center",
  },
  back_icon: {
    height: 24,
    width: 24,
    marginTop: 4,
  },
  title_head_1: {
    color: "#000000",
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    marginTop: 20,
  },
  title_head_2: {
    color: "#000000",
    fontSize: 16,
    fontFamily: typography.fontFamily.regular,
    textAlign: "center",
    marginTop: 8,
  },
  img_container: {
    height: 82,
    width: 82,
    borderRadius: 82,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 16,
  },
  img: {
    height: 60,
    width: 60,
  },
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginTop: 20,
    color: "rgba(26, 26, 29, 1)",
  },
  input: {
    height: 56,
    backgroundColor: "#ffffff",
    marginBottom: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  focusedInput: {
    borderWidth: 1,
    borderColor: COLORS.activeInputBorderColor,
  },
  errorFocusedInput: {
    borderWidth: 1,
    borderColor: COLORS.errorInputBorderColor,
  },
  checkbox: {
    borderRadius: 20,
  },
  checkbox_container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
  },
  checkbox_content: {
    fontFamily: typography.fontFamilySecondary.regular,
  },
  btn: {
    marginVertical: 8,
    backgroundColor: "rgba(56, 171, 254, 1)",

    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
    marginTop: 28,
    marginBottom: 20,
  },
  inactive_btn: {
    marginVertical: 8,
    backgroundColor: COLORS.lightBlue3,

    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
    marginTop: 28,
    marginBottom: 20,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  error: {
    color: "red",
    fontSize: 16,
    lineHeight: 24,
    fontFamily: typography.fontFamilySecondary.regular,
  },
});
