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
  ActivityIndicator,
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
import { useNavigation, useRoute } from "@react-navigation/native";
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

const VerifyEmail = () => {
  const scrollRef = useRef(null);
  const [email, setEmail] = useState("");
  const [maskedEmailPlaceholder, setMaskedEmailPlaceholder] =
    useState("Example@gmail.com");
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const route = useRoute();
  const [touched, setTouched] = useState({
    email: false,
  });
  const [focusedInput, setFocusedInput] = useState(null);
  const [errors, setErrors] = useState({
    email: "",
  });
  const navigation = useNavigation();

  useEffect(() => {
    if (route.params && route.params.userEmail) {
      const email = route.params.userEmail;
      // Masking logic
      const [user, domain] = email.split("@");
      let maskedUser = user[0] + "*".repeat(Math.max(user.length - 1, 0));
      let maskedDomain = "";
      if (domain) {
        const [domainName, ...domainExtArr] = domain.split(".");
        const domainExt = domainExtArr.join(".");
        maskedDomain =
          domainName[0] +
          "*".repeat(Math.max(domainName.length - 1, 0)) +
          (domainExt ? "." + domainExt : "");
      }
      setMaskedEmailPlaceholder(maskedUser + "@" + maskedDomain);
    } else {
      setMaskedEmailPlaceholder("Example@gmail.com");
    }
  }, [route.params && route.params.userEmail]);

  const validateEmail = (email) => {
    const receiverEmail = route.params.userEmail;
    let newErrors = { ...errors };

    if (!email) {
      newErrors.email = "Email is required.";
    } else if (
      String(receiverEmail).toLowerCase() !== String(email).toLowerCase()
    ) {
      newErrors.email = Strings.notification_msg.inviteGiftCode.no_match;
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
    const params = {
      userEmail: toggleCheckBox ? email.toLowerCase() : null,
      receiverEmail: email.toLowerCase(),
      inviteCode: route?.params?.inviteCode,
    };
    await common.showCustomMsg(
      "Success",
      `Please create an account to accept the invitation code.`,
      "success",
      3000,
      (ScreenWidth * 9) / 10,
      12,
      "center"
    );
    navigation.navigate("GuestSignUp", params);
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
              <View style={styles.img_container}>
                {icons.signup_img ? (
                  <Image style={styles.img} source={icons.signup_img} />
                ) : (
                  <ActivityIndicator
                    size={"small"}
                    color={COLORS.progressBar}
                  />
                )}
              </View>
              <Text style={styles.title_head_1}>
                {Strings.buyGiftScreen.verifyEmail.title}
              </Text>
              <Text style={styles.title_head_2}>
                {Strings.buyGiftScreen.verifyEmail.subtitle}
              </Text>
              <Text style={styles.input_title}>
                {Strings.buyGiftScreen.verifyEmail.signInLabel}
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
                placeholder={maskedEmailPlaceholder}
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
              <View style={styles.checkbox_container}>
                <CheckBox
                  style={styles.checkbox}
                  disabled={false}
                  value={toggleCheckBox}
                  onValueChange={(newValue) => setToggleCheckBox(newValue)}
                  tintColors={{
                    true: "#38ABFE",
                    false: "#CCCCCC",
                  }}
                />
                <Text style={styles.checkbox_content}>
                  Use the same email for account creation.
                </Text>
              </View>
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
              disabled={
                String(route.params.userEmail).toLowerCase() !==
                String(email).toLowerCase()
              }
              activeOpacity={0.9}
              onPress={() => {
                handleContinue();
              }}
            >
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default VerifyEmail;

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
    paddingHorizontal: 16,
    flexGrow: 1,
    justifyContent: "space-between",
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
    paddingTop: 60,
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
    marginTop: 16,
    alignItems: "center",
  },
  img: {
    height: 76,
    width: 82,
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
  },
});
