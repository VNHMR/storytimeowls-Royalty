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
  BackHandler,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import React, { useState, useEffect, useRef } from "react";
import Icon from "react-native-vector-icons/Feather";
import { Linking } from "react-native";
import coreService from "../../services/coreService";
import common from "../../services/common";
import ParentalControlMathChallengeModal from "../../screens/ParentalControlMathChallengeModal";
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
import { green } from "react-native-reanimated/lib/typescript/Colors";
import Orientation from "react-native-orientation-locker";

const ForgotParentalPin = () => {
  const scrollRef = useRef(null);
  const [email, setEmail] = useState("");
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [errors, setErrors] = useState({
    email: "",
  });
  const [focusedInput, setFocusedInput] = useState(null);
  const route = useRoute();
  const { childDetails, orientationLock } = route.params;

  const navigation = useNavigation();

  // Handle Android hardware back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if(orientationLock) {
          Orientation.lockToLandscape();
        }
        navigation.goBack();
        return true; // Prevent default back behavior
      }
    );

    return () => backHandler.remove();
  }, [navigation]);

  const validateEmail = async (email) => {
    let newErrors = { ...errors };
    const userData = await common.getAsyncVal("LoggedUserData");

    const userEmail = userData.Email;

    if (!email) {
      newErrors.email = "Please enter your email address.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    } else if (userEmail && email.toLowerCase() !== userEmail.toLowerCase()) {
      newErrors.email = "Please enter the email address associated with your account.";
    } else {
      delete newErrors.email;
    }
    setErrors(newErrors);
  };
  const handleSetEmail = (value) => {
    setEmail(value);
    validateEmail(value);
  };
  const handleContinue = async () => {
    const mailData = {
      ResetType: "FamilyPIN",
      ReceiverEmail: email,
    };
    try {
      var responseResetPassword = await coreService.sendEmailVerification(
        mailData
      );
      console.log("Response", responseResetPassword.status);

      if (responseResetPassword.status === 200) {
        await common.showCustomMsg(
          "Success",
          `Reset code has been sent to your email address.`,
          "success",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
        navigation.navigate("AuthenticationCode", {
          mailData: mailData,
          view: "ChildView",
          childDetails: childDetails,
        });
      }
    } catch (error) {
      console.log(error.response.status);
      if (error.response.status == 401) {
        await common.showCustomMsg(
          "No such user",
          `We couldn't find an account with that email.`,
          "warning",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
        setErrors((error) => ({
          ...error,
          email: "We couldn't find an account with that email.",
        }));
      }
    }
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
            <View style={styles.header}>
              <TouchableOpacity
                onPress={() => {
                  if(orientationLock) {
                    Orientation.lockToLandscape();
                  }
                  navigation.goBack();
                }}
              >
                <Image source={icons.back_icon2} style={styles.back_icon} />
              </TouchableOpacity>
            </View>
            <View>
              <Text style={styles.title_head_1}>Forgot Parental Pin?</Text>
              <Text style={styles.title_head_2}>
                No worries! Enter your email and we will send you a PIN reset
                code
              </Text>
              <View style={styles.img_container}>
                <Image style={styles.img} source={greenBird2} />
              </View>
              <Text style={styles.input_title}>Enter your email*</Text>
              <TextInput
                style={[
                  styles.input,
                  errors?.email?.length > 0 && styles.errorFocusedInput,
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
                }}
              />
              {errors.email && <Text style={styles.error}>{errors.email}</Text>}
            </View>
            <TouchableOpacity
              style={
                Object.keys(errors).length > 0 || email.length === 0
                  ? styles.inactive_btn
                  : styles.btn
              }
              activeOpacity={0.9}
              onPress={() => {
                handleContinue();
              }}
              disabled={Object.keys(errors).length > 0 || email.length === 0}
            >
              <Text style={styles.buttonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ForgotParentalPin;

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
    height: 44,
    width: 35,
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
    maxheight: 56,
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
    maxheight: 56,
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
