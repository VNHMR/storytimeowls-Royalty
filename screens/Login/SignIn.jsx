import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  Linking,
  ScrollView,
  Keyboard,
  useWindowDimensions,
  TouchableOpacity,
  TextInput,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  TouchableWithoutFeedbackComponent,
} from "react-native";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Orientation from "react-native-orientation-locker";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import Icon from "react-native-vector-icons/Feather";
import coreService from "../../services/coreService";
import Strings from "../../services/strings";
import common from "../../services/common";
import ParentalControlMathChallengeModal from "../ParentalControlMathChallengeModal";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import {
  useNavigation,
  useFocusEffect,
  useRoute,
} from "@react-navigation/native";
import config from "../../config.json";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { typography } from "../../constants/theme/theme";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import { isTablet } from "../../utils/responsive";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";

const SignIn = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });
  const [isFormValid, setIsFormValid] = useState(false);

  const { width, height } = useWindowDimensions();
  const [showPassword, setShowPassword] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [familyList, setFamilyList] = useState([]);
  const [opeStatus, setOpeStatus] = useState(0);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [childItem, setChildItem] = useState([]);
  const [familyAdmin, setFamilyAdmin] = useState([]);
  const [resolution, setResolution] = useState();
  const [readerList, setReaderList] = useState([]);
  const [focusedInput, setFocusedInput] = useState(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const passwordInputRef = useRef(null);
  const scrollRef = useRef(null);
  const navigation = useNavigation();

  useEffect(() => {
    const showListener = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true)
    );
    const hideListener = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false)
    );

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  useEffect(() => {
    if (touched.email) validateEmail(email);
    if (touched.password) validatePassword(password);
  }, [email, password]);

  // useEffect(() => {
  //   validateForm();
  // }, [name, email, password]);

  async function fetchData() {
    setResolution(await common.getAsyncVal("RESOLUTION"));
  }

  useEffect(() => {
    fetchData();
  }, []);

  const clearInputs = () => {
    setEmail("");
    setPassword("");
    setErrors({
      email: "",
      password: "",
    });
  };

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
    setIsFormValid(Object.keys(newErrors).length === 0);
  };

  const validatePassword = (password) => {
    let newErrors = { ...errors };

    if (!password || password.trim() === "") {
      newErrors.password = "Please enter your password.";
    } else {
      delete newErrors.password;
    }
    setErrors(newErrors);
    setIsFormValid(Object.keys(newErrors).length === 0);
  };

  const isLandscape = width > height;

  const handleSetEmail = (email) => {
    setEmail(email);
    setTouched((prev) => ({ ...prev, email: true }));
    setTimeout(() => validateEmail(email), 0);
  };
  const handleSetPassword = (password) => {
    setPassword(password);
    setTouched((prev) => ({ ...prev, password: true }));
    setTimeout(() => validatePassword(password), 0);
  };
  const handleSetErrors = (error) => {
    setErrors((prev) => ({ ...prev, ...error }));
  };

  const handleForgotPassword = async () => {
    // console.log("forgot password...");
    await clearInputs();
    navigation.navigate("ForgotPasswordScreen");
    // navigation.navigate("CreateNewPassword");
  };

  // const handleSignUp = () => {
  //   navigation.navigate("SignUp");
  // };

  const submitLogin = async (credential) => {
    try {
      Keyboard.dismiss();
      await coreService
        .submitLogin(credential)
        .then((res) => {
          coreService
            .getLoggedInUserData(res.data["token"])
            .then(async (resUserData) => {
              await getFamiliesList(res.data.token, resUserData.data[0].UserID);
              await getFamilyDetails(
                res.data.token,
                resUserData.data[0].FamilyID
              );
              await getFamilyAdmin(
                res.data.token,
                resUserData.data[0].FamilyID
              );
              await getDefaultFamilyData(res.data.token);
              await getFamilyTokenData(
                res.data.token,
                resUserData.data[0].FamilyID
              );
              //SET LOGGED USER
              common.setAsyncVal("LoggedUser", res.data);
              common.setAsyncVal("LoggedUserData", resUserData.data[0]);
              // if (Strings.HomePageScreenName === "ParentHome") {
              //   Orientation.lockToLandscape();
              // }
              if (familyDetails.length > 1) {
                await common.showCustomMsg(
                  "Successful Signin",
                  `${Strings.notification_msg.success_signin}`,
                  "success",
                  3000,
                  null,
                  12,
                  "center"
                );
              }
              clearInputs();
              // navigation.navigate("ParentHome");
              //navigation.navigate("HomeScreen");

              navigation.navigate(Strings.HomePageScreenName);
              // Orientation.unlockAllOrientations();
            })
            .catch(async (err) => {
              console.log("LOGIN PROBLEM 1 - ", err);
              await common.showCustomMsg(
                "Warning!",
                `${Strings.notification_msg.signup_error}`,
                "warning",
                3000,
                null,
                12,
                "center"
              );
              common.callWriteLog(err, "LOGIN PROBLEM 1");
              await logout();
            });
        })
        .catch(async (err) => {
          await common.showCustomMsg(
            "Warning!",
            `${Strings.notification_msg.wrong_credentials}`,
            "danger",
            3000,
            null,
            12,
            "center"
          );
          // Handle specific server error responses
          let errorMsg = err?.response?.data?.error || err?.error || "";
          if (typeof errorMsg !== "string" && err?.message)
            errorMsg = err.message;
          if (errorMsg.includes("NO_USER_FOUND")) {
            setErrors({
              ...errors,
              email: "We don't have an account with that email address.",
            });
            setTouched((prev) => ({ ...prev, email: true }));
            setIsFormValid(false);
          } else if (errorMsg.includes("INVALID_CREDENTIALS")) {
            setErrors({
              ...errors,
              password: "Incorrect password",
            });
            setTouched((prev) => ({ ...prev, password: true }));
            setIsFormValid(false);
          }
          console.log("LOGIN PROBLEM 2- ", err);
          await logout();
        });
    } catch (error) {
      console.log("LOGIN PROBLEM 3 - ", error);
      common.callWriteLog(error, "LOGIN PROBLEM 3");
      await common.showCustomMsg(
        "Warning!",
        `${Strings.notification_msg.network_error}`,
        "warning",
        3000,
        null,
        12,
        "center"
      );
      await logout();
    }
  };

  var logout = async () => {
    try {
      await common.removeKey("FamilyDetails");
      await common.removeKey("FamilyAdminData");
      await common.removeKey("FamilyConnections");
      await common.removeKey("ChildrenData");
      await common.removeKey("LoggedUser");
      await common.removeKey("LoggedUserData");
      await common.removeKey("CartData", []);
      await common.removeKey("SubscriptionCartData", []);
      await common.removeKey("FamilySubscription", []);
      await common.removeKey("FamilyTokens", []);
      await common.removeKey("familySetupReminderTime");
      await cleanStorage();
      //await navigation.navigate("Home");
    } catch (err) {
      console.log("Error-", err);
    }
  };

  async function goToParentHome(seconds) {
    console.log("SET TIMEOUT TRIGGERED");
    setTimeout(async () => {
      navigation.navigate("ParentHome", { defaultHeader: 1 });
    }, seconds * 1000);
  }

  var cleanStorage = async () => {
    await coreService.getAllBooks().then((res) => {
      res.filter(async (obj) => {
        var pagesLocalFolder =
          "file://" +
          RNBackgroundDownloader.directories.documents +
          config.BookPhotos +
          obj.ImagePath +
          "/" +
          obj.Name;
        // console.log(pagesLocalFolder);
        await RNFS.exists(pagesLocalFolder).then((exists) => {
          //console.log("searchin for this", exists);
          if (exists) {
            RNFS.unlink(pagesLocalFolder);
          }
        });
      });
    });
  };

  const getFamiliesList = async (Token, UserID) => {
    try {
      await coreService.getFamilyList(Token, UserID).then((res) => {
        // setFamilyList(res.data);
        common.setAsyncVal("FamilyConnections", res.data);
      });
    } catch (err) {
      console.log("ERROR LOGIN - getFamiliesList :  " + err);
      common.callWriteLog(err, "LOGIN - getFamiliesList");
    }
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      await coreService.getFamilyDetails(Token, FamilyID).then((res) => {
        common.setAsyncVal("CompleteFamilyDetail", res.data);
        const filteredFamily = res.data.filter((obj) => obj.IsACTIVE == 1);
        setFamilyDetails(res.data);
        common.setAsyncVal("FamilyDetails", filteredFamily);

        const childItems = res.data.filter(
          (familyDetails) =>
            familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
        );
        common.setAsyncVal("ChildrenData", childItems);
        setChildItem(childItems);

        const readers = res.data.filter(
          (familyDetails) =>
            familyDetails.IsChildren == 0 && familyDetails.IsACTIVE == 1
        );
        setReaderList(readers);
      });
    } catch (err) {
      console.log("ERROR LOGIN - getFamilyDetails :  " + err);
      common.callWriteLog(err, "LOGIN - getFamilyDetails");
    }
  };

  const getFamilyAdmin = async (Token, FamilyID) => {
    try {
      await coreService.getFamily(Token, FamilyID).then((res) => {
        setFamilyAdmin(res.data[0]);
        if (res.data[0]) {
          common.setAsyncVal("FamilyAdminData", res.data[0]);
        }
      });
    } catch (err) {
      console.log("ERROR LOGIN - getFamilyAdmin :" + err);
      common.callWriteLog(err, "LOGIN - getFamilyAdmin");
    }
  };

  const getFamilyTokenData = async (token, familyID) => {
    await coreService
      .getSubscribedFamilyTokens(token, familyID)
      .then(async (tokens) => {
        if (tokens.data.length > 0) {
          common.setAsyncVal("FamilyTokens", tokens.data.length);
          console.log(
            "FamilyTokens OF FAMILYID- ",
            familyID + "   " + tokens.data.length
          );
        }
        await coreService
          .getFamilyTokensCountOnSubs(token, familyID)
          .then((count) => {
            if (count.data[0]) {
              //console.log("TOKEN COUNT OF FAMILYID- ", familyID +"   "+JSON.stringify(count.data));
              common.setAsyncVal("FamilySubscription", count.data[0]);
            }
          });
      });
  };

  const getDefaultFamilyData = async (Token) => {
    try {
      await coreService.getDefaultFamilyData(Token).then((res) => {
        common.setAsyncVal("DefaultFamilyData", res.data[0]);
      });
    } catch (err) {
      console.log("ERROR LOGIN - DefaultFamilyData :  " + err);
      common.callWriteLog(err, "LOGIN - DefaultFamilyData");
    }
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (isFormValid) {
      console.log("Form submitted successfully!");
      const credential = {
        Email: email,
        Password: password,
      };
      await submitLogin(credential);
    } else {
      console.log("Form has errors. Please correct them.");
    }
  };
  const exitAppHelper = async () => {
    try {
      if (opeStatus === 1) {
        setExitModalVisible(false);
        Linking.openURL("https://hearmeread.com/TermsOfService.html");
      } else if (opeStatus === 2) {
        setExitModalVisible(false);
        Linking.openURL("https://hearmeread.com/PrivacyPolicy.html");
      } else {
        return null;
      }
    } catch (error) {
      console.log(error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setErrors({
        email: "",
        password: "",
      });
    }, [])
  );

  const onPrev = () => {
    navigation.goBack();
  };

  return (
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
            <TouchableOpacity
              onPress={() => {
                onPrev();
              }}
            >
              <Image source={icons.back_icon2} style={styles.back_icon} />
            </TouchableOpacity>
            <Text style={styles.title_head_1}>{Strings.signIn.title}</Text>
            <Text style={styles.title_head_2}>{Strings.signIn.subtitle}</Text>
            <View style={styles.img_container}>
              {icons.signup_img ? (
                <Image style={styles.img} source={icons.signup_img} />
              ) : (
                <ActivityIndicator size={"small"} color={COLORS.progressBar} />
              )}
            </View>
            <View style={styles.form_container}>
              <Text style={styles.input_title}>
                {Strings.signIn.emailLabel}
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
                onChangeText={handleSetEmail}
                onFocus={() => {
                  setFocusedInput("email");
                }}
                onBlur={() => {
                  setFocusedInput(null);
                }}
              />
              {touched.email && errors.email && (
                <Text style={styles.error}>{errors.email}</Text>
              )}
              <Text style={styles.input_title}>
                {Strings.signIn.passwordLabel}
              </Text>

              <Pressable
                style={[
                  styles.inputWrapper,
                  touched.password &&
                    errors?.password?.length > 0 &&
                    styles.errorFocusedInput,
                  focusedInput === "password" &&
                    !errors.password &&
                    styles.focusedInput,
                ]}
                onPress={() => {
                  // Focus the TextInput when tapping anywhere in the wrapper
                  passwordInputRef.current?.focus();
                }}
              >
                <Image 
                  source={icons.lock} 
                  style={styles.leftIcon}
                  pointerEvents="none"
                />
                <TextInput
                  ref={passwordInputRef}
                  style={styles.passwordInput}
                  placeholder="******"
                  value={password}
                  onChangeText={handleSetPassword}
                  secureTextEntry={!showPassword}
                  // iOS-specific props to fix multiple clicks focus issue
                  textContentType={
                    Platform.OS === "ios" ? "oneTimeCode" : undefined
                  }
                  autoComplete={Platform.OS === "android" ? "password" : "off"}
                  autoCorrect={false}
                  autoCapitalize="none"
                  spellCheck={false}
                  // Prevent keyboard from dismissing when toggling secureTextEntry
                  keyboardType="default"
                  returnKeyType="done"
                  onFocus={() => {
                    setFocusedInput("password");
                    setTimeout(() => {
                      scrollRef.current?.scrollToPosition(0, 200, true);
                    }, 100);
                  }}
                  onBlur={() => {
                    setFocusedInput(null);
                  }}
                  onSubmitEditing={handleSubmit}
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.rightIcon}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Icon
                    name={showPassword ? "eye-off" : "eye"}
                    size={20}
                    color="#999"
                  />
                </TouchableOpacity>
              </Pressable>

              {touched.password && errors.password && (
                <Text style={styles.error}>{errors.password}</Text>
              )}
              <TouchableOpacity
                style={[!isFormValid ? styles.button : styles.active_button]}
                onPress={handleSubmit}
                disabled={!isFormValid || !(email && password)}
              >
                <Text style={styles.buttonText}>Sign In</Text>
              </TouchableOpacity>
              <Pressable
                onPress={handleForgotPassword}
                style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
              >
                <Text style={styles.fp_text}>Forgot your password?</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default SignIn;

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
    flex: 1,
    paddingTop: 40,
  },
  container_landscape: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,

    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,
    width: "70%",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,

    width: "60%",
    alignSelf: "center",
  },
  back_icon: {
    height: 24,
    width: 24,
    marginBottom: 20,
  },
  title_head_1: {
    color: "#000000",
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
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
    marginTop: 16,
    alignSelf: "center",
  },
  img: {
    height: 76,
    width: 82,
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    paddingBottom: 100,
  },
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginTop: 10,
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
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    height: 56,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  leftIcon: {
    width: 18,
    height: 18,
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
  },
  error: {
    color: "red",
    fontSize: 16,
  },
  form_container: {
    width: "100%",
    marginTop: 16,
  },
  passwordRequirements: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  requirementTitle: {
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 6,
    color: "#000",
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 6,
  },
  gray: {
    color: "#999",
  },
  green: {
    color: "green",
  },
  red: {
    color: "red",
  },
  focusedInput: {
    borderWidth: 1,
    borderColor: COLORS.activeInputBorderColor,
  },
  errorFocusedInput: {
    borderWidth: 1,
    borderColor: COLORS.errorInputBorderColor,
  },
  tnc_container: {
    marginTop: 16,
    fontSize: 14,
    color: "#000",
    flex: 1,
    alignItems: "center",
  },
  tnc: {
    flexDirection: "row",
  },
  fp_text: {
    textDecorationLine: "underline",
    color: "#000000",
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.medium,
  },
  sign_in: {
    display: "flex",
    flexDirection: "row",
  },
  sign_in_text1: {
    color: "rgba(78, 78, 78, 0)",
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.medium,
  },
  sign_in_text2: {
    textDecorationLine: "underline",
    color: "#000000",
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.medium,
  },
  button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(195, 230, 255, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 26,
    marginBottom: 12,
  },
  active_button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 26,
    marginBottom: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});
