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
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import React, { useState, useEffect, useRef } from "react";
import Icon from "react-native-vector-icons/Feather";
import { Linking } from "react-native";
import coreService from "../../services/coreService";
import common from "../../services/common";
import ParentalControlMathChallengeModal from "../ParentalControlMathChallengeModal";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { useNavigation, useRoute } from "@react-navigation/native";
import config from "../../config.json";
import { KeyboardAvoidingView } from "react-native";
import { Platform } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import { isTablet } from "../../utils/responsive";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";
import CheckBox from "@react-native-community/checkbox";
import { greenBird2 } from "../../constants/imagesUrls";

const AuthenticationCode = () => {
  const scrollRef = useRef(null);
  const [authCode, setAuthCode] = useState("");
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [errors, setErrors] = useState({});
  const [focusedInput, setFocusedInput] = useState(null);
  const navigation = useNavigation();
  const route = useRoute();
  const { childDetails } = route.params;

  const validateAuthCode = (authCodeValue) => {
    let newErrors = {};

    if (!authCodeValue) {
      newErrors.authCode =
        "Please enter your authentication code sent to your email address.";
    } else if (authCodeValue.length < 4) {
      newErrors.authCode = "Please enter your 4 digit code.";
    } else {
      delete newErrors.authCode;
    }
    setErrors(newErrors);
  };
  const handleSetAuthCode = (value) => {
    setAuthCode(value);
    validateAuthCode(value);
  };

  const handleConfirm = async () => {
    Keyboard.dismiss();
    try {
      if (route.params.mailData) {
        const receiverEmail = route.params.mailData.ReceiverEmail;
        const responseGetPin = await coreService.getPIN(
          receiverEmail,
          authCode
        );
        if (responseGetPin.status === 200) {
          await common.showCustomMsg(
            "Success",
            `${Strings.notification_msg.authenticationCode.success}`,
            "success",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
          if(route.params.view === "ChildView") {
            navigation.navigate("CreateNewFamilyPIN", {
              ReceiverEmail: receiverEmail,
              childDetails: childDetails,
            });
          } else {
            navigation.navigate("CreateNewPassword", {
              ReceiverEmail: receiverEmail,
            });
          }
          
        }
      }
    } catch (error) {
      console.log("error", error);
      if (error?.response?.status === 400) {
        setErrors({
          authCode: "You have entered a incorrect code, please check email.",
        });
        await common.showCustomMsg(
          "Incorrect Code",
          `${Strings.notification_msg.authenticationCode.mismatch_code}`,
          "warning",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      } else {
        await common.showCustomMsg(
          "Warning",
          `Something went wrong.`,
          "warning",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }
    }
  };

  const handleResendCode = async () => {
    clearInputs();
    try {
      if (route.params.mailData) {
        const mailData = route.params.mailData;

        var responseResetPassword = await coreService.sendEmailVerification(
          mailData
        );
        console.log("Response", responseResetPassword.status);

        if (responseResetPassword.status === 200) {
          await common.showCustomMsg(
            "Success",
            `${Strings.notification_msg.forgotPassword.success}`,
            "success",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
        }
      }
    } catch (error) {
      console.log(error.response.status);
      if (error.response.status == 401) {
        await common.showCustomMsg(
          "No such user",
          `${Strings.notification_msg.forgotPassword.no_user_subtitle}`,
          "success",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }
    }
  };

  const clearInputs = () => {
    setAuthCode("");
    setErrors({});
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
        <SafeAreaView style={styles.safe_area}>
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
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => {
          navigation.goBack();
        }}
      >
        <Image source={icons.back_icon2} style={styles.back_icon} />
      </TouchableOpacity>
    </View>
    <View>
      <Text style={styles.title_head_1}>
        {Strings.authenticationCode.title}
      </Text>
      <Text style={styles.title_head_2}>
        {Strings.authenticationCode.subtitle}
      </Text>
      <View style={styles.img_container}>
        <Image style={styles.img} source={greenBird2} />
      </View>
      <Text style={styles.input_title}>
        {Strings.authenticationCode.signInLabel}
      </Text>
      <TextInput
        style={[
          styles.input,
          errors?.authCode?.length > 0 && styles.errorFocusedInput,
          focusedInput === "email" &&
            !errors.authCode &&
            styles.focusedInput,
        ]}
        placeholder="****"
        inputMode="numeric"
        value={authCode}
        maxLength={4}
        onChangeText={(value) => handleSetAuthCode(value)}
        onFocus={() => {
          setFocusedInput("email");
        }}
        onBlur={() => {
          setFocusedInput(null);
        }}
      />
      {errors.authCode && (
        <Text style={styles.error}>{errors.authCode}</Text>
      )}
    </View>
    <TouchableOpacity
      style={
        // !isLandscape
        //  ?
        Object.keys(errors).length > 0 || authCode.length < 4
          ? styles.inactive_btn
          : styles.btn
        //  : styles.btn_landscape
      }
      activeOpacity={0.9}
      onPress={() => {
        handleConfirm();
      }}
      disabled={Object.keys(errors).length > 0 || authCode.length < 4}
    >
      <Text style={styles.buttonText}>Confirm</Text>
    </TouchableOpacity>
    <TouchableOpacity
      style={styles.resendBtn}
      activeOpacity={0.9}
      onPress={() => {
        handleResendCode();
      }}
    >
      <Text style={styles.resendButtonText}>Resend Code</Text>
    </TouchableOpacity>
  </View>
</KeyboardAwareScrollView>
        </SafeAreaView>
      
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default AuthenticationCode;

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
  },
  header: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    paddingLeft: 10,
  },
  back_icon: {
    height: 24,
    width: 24,
    marginTop: 4,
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
    width: 270,
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    borderRadius: 12,
    marginTop: 28,
    marginBottom: 20,
  },
  inactive_btn: {
    marginVertical: 8,
    backgroundColor: COLORS.lightBlue3,
    width: 270,
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    borderRadius: 12,
    marginTop: 28,
    marginBottom: 20,
  },
  resendButtonText: {
    color: "rgba(56, 171, 254, 1)",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.bold,
  },
  resendBtn: {
    marginVertical: 8,
    borderColor: "rgba(56, 171, 254, 1)",
    borderWidth: 1,
    backgroundColor: "transparent",
    width: 270,
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    borderRadius: 12,
    marginTop: 10,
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
  },
});
