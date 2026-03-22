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
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import Icon from "react-native-vector-icons/Feather";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import coreService from "../../services/coreService";
import Strings from "../../services/strings";
import common from "../../services/common";
import ParentalControlMathChallengeModal from "../ParentalControlMathChallengeModal";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { useNavigation, useRoute } from "@react-navigation/native";
import config from "../../config.json";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import useNotification from "../../components/hooks/useNotification";
import NotificationBanner from "../../components/Notification";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const SignUp = ({
  onNext,
  name,
  email,
  password,
  errors,
  touched,
  validateNameField,
  validateEmailField,
  validatePasswordField,
  setTouched,
  // validateForm,
  isFormValid,
  handleSetName,
  handleSetEmail,
  handleSetPassword,
  navigateToGiftScreenPurchase,
  comingFrom,
}) => {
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
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [focusedInput, setFocusedInput] = useState({
    name: false,
    email: false,
    password: false,
  });
  const { notification, showNotification } = useNotification();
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

  async function fetchData() {
    console.log("comingFrom  -", comingFrom);
    setResolution(await common.getAsyncVal("RESOLUTION"));
  }

  useEffect(() => {
    fetchData();
  }, []);

  const isLandscape = width > height;

  const handleTnC = () => {
    setOpeStatus(1);
    setExitModalVisible(true);
  };

  const handlePrivacyPolicy = () => {
    setOpeStatus(2);
    setExitModalVisible(true);
  };

  function OnExitModalClosed() {
    setExitModalVisible(false);
    setOpeStatus(0);
  }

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
              await common.showCustomMsg(
                "Successful Signup",
                `${Strings.notification_msg.success_signup}`,
                "success",
                3000,
                (ScreenWidth * 9) / 10,
                12,
                "center"
              );
              // await cleanStorage();
              if (navigateToGiftScreenPurchase) {
                const params = {
                  goToGiftPurchaseDetails: true,
                };
                navigation.navigate("MultiStepperGift", params);
              } else {
                onNext();
              }
            })
            .catch(async (err) => {
              console.log("LOGIN PROBLEM 1->", err);
              await common.showCustomMsg(
                "Warning!",
                `${Strings.notification_msg.signup_error}`,
                "danger",
                3000,
                (ScreenWidth * 9) / 10,
                12,
                "center"
              );
              await logout();
            });
        })
        .catch(async (err) => {
          await common.showCustomMsg(
            "Warning!",
            `${Strings.notification_msg.wrong_credentials}`,
            "danger",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );

          console.log("LOGIN PROBLEM 2->", err);
          await logout();
        });
    } catch (error) {
      console.log("LOGIN PROBLEM 3 ->", error);
      await common.showCustomMsg(
        "Warning!",
        `${Strings.notification_msg.signup_error}`,
        "danger",
        3000,
        (ScreenWidth * 9) / 10,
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
      await common.showCustomMsg(
        "Logout Problem",
        "Some error occurred during logout, please contact support",
        "danger",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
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

  const createUserFamily = async (userData) => {
    try {
      console.log("🚀 ~ createUserFamily ");
      userData.Email = userData.Email.toLowerCase();

      const response = await coreService.createUserFamily(userData, null, null);

      if (response?.data?.success) {
        console.log("User family created successfully");
        const credential = {
          Email: userData.Email,
          Password: userData.Password,
        };
        await submitLogin(credential);
      }
    } catch (error) {
      console.log("🚀 ~ createUserFamily ~ error:", error);

      if (error?.response) {
        const errorMsg =
          error.response?.data?.error || "Unexpected error occurred.";
        if (error.response.status === 409) {
          await common.showCustomMsg(
            "Warning",
            "An account with this email already exists. Please login instead.",
            "warning",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
        } else {
          common.showAlertMsg("ERROR", errorMsg, "warning", 3000);
          await common.showCustomMsg(
            "Caution",
            `${error.message}`,
            "danger",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
        }
      } else {
        await common.showCustomMsg(
          "Caution!",
          `Network error or unexpected issue occurred!`,
          "danger",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }
    }
  };

  const createGiftReader = async (userData) => {
    try {
      console.log("createGiftReader - ", userData);
      userData.Email = userData.Email.toLowerCase();

      const response = await coreService.createGiftReader(userData, null, null);

      if (response?.data?.success) {
        console.log("User Reader created successfully");
        const credential = {
          Email: userData.Email,
          Password: userData.Password,
        };
        await submitLogin(credential);
      }
    } catch (error) {
      console.log("🚀 ~ createGiftReader ~ error:", error);

      if (error?.response) {
        const errorMsg =
          error.response?.data?.error || "Unexpected error occurred.";
        if (error.response.status === 409) {
          await common.showCustomMsg(
            "Warning",
            "An account with this email already exists. Please login instead.",
            "warning",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
        } else {
          common.showAlertMsg("ERROR", errorMsg, "warning", 3000);
          await common.showCustomMsg(
            "Caution",
            `${error.message}`,
            "danger",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
        }
      } else {
        await common.showCustomMsg(
          "Caution!",
          `Network error or unexpected issue occurred!`,
          "danger",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }
    }
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (isFormValid) {
      console.log("Form submitted successfully!");
      const userData = {
        FullName: name,
        Email: email,
        Password: password,
      };
      const familyData = {};
      const isVerified = 1;
      if (comingFrom && comingFrom == "ReaderFlow") {
        await createGiftReader(userData);
      } else {
        await createUserFamily(userData, familyData, isVerified);
      }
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
  const onPrev = () => {
    navigation.goBack();
  };

  return (
    <>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.inner_container}
        enableOnAndroid={true}
        extraScrollHeight={100}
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
          <Text style={styles.title_head_1}>{Strings.signUp.title}</Text>
          <Text style={styles.title_head_2}>{Strings.signUp.subtitle}</Text>
          <View style={styles.img_container}>
            {icons.signup_img ? (
              <Image style={styles.img} source={icons.signup_img} />
            ) : (
              <ActivityIndicator size={"small"} color={COLORS.progressBar} />
            )}
          </View>
          <View style={styles.form_container}>
            <Text style={styles.input_title}>Enter your full name*</Text>
            <TextInput
              style={[
                styles.input,

                errors?.name?.length > 0 && styles.errorFocusedInput,
                focusedInput.name && !errors.name && styles.focusedInput,
              ]}
              placeholder="Enter your full name"
              value={name}
              onChangeText={handleSetName}
              onFocus={() => {
                setFocusedInput((prev) => ({ ...prev, name: true }));
                setTouched((prev) => ({ ...prev, name: true }));
              }}
              onBlur={() => {
                validateNameField();
                setFocusedInput((prev) => ({ ...prev, name: false }));
              }}
            />
            {errors?.name && <Text style={styles.error}>{errors.name}</Text>}
            <Text style={styles.input_title}>Enter your email*</Text>
            <TextInput
              style={[
                styles.input,

                errors?.email?.length > 0 && styles.errorFocusedInput,
                focusedInput.email && !errors.email && styles.focusedInput,
              ]}
              placeholder="Example@gmail.com"
              value={email}
              onChangeText={handleSetEmail}
              onFocus={() => {
                setFocusedInput((prev) => ({ ...prev, email: true }));
                setTouched((prev) => ({ ...prev, email: true }));
              }}
              onBlur={() => {
                validateEmailField();
                setFocusedInput((prev) => ({ ...prev, email: false }));
              }}
            />
            {errors.email && <Text style={styles.error}>{errors.email}</Text>}
            <Text style={styles.input_title}>Create password*</Text>

            <View
              style={[
                styles.inputWrapper,

                touched.password &&
                errors?.password?.length > 0 &&
                styles.errorFocusedInput,
                focusedInput.password &&
                !errors.password &&
                styles.focusedInput,
              ]}
            >
              <Image source={icons.lock} style={styles.leftIcon} />
              <TextInput
                style={[styles.passwordInput]}
                placeholder="Enter your password"
                value={password}
                onChangeText={handleSetPassword}
                secureTextEntry={!showPassword}
                textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : undefined}
                autoComplete={Platform.OS === 'android' ? 'password' : 'off'}
                autoCorrect={false}
                autoCapitalize="none"
                spellCheck={false}
                onFocus={() => {
                  setFocusedInput((prev) => ({ ...prev, password: true }));
                  setTouched((prev) => ({ ...prev, password: true }));
                  setTimeout(() => {
                    scrollRef.current?.scrollToPosition(0, 200, true);
                  }, 100);
                }}
                onBlur={() => {
                  validatePasswordField();
                  setFocusedInput((prev) => ({ ...prev, password: false }));
                }}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.rightIcon}
              >
                <Icon
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#999"
                />
              </TouchableOpacity>
            </View>

            {touched.password && errors.password && (
              <Text style={styles.error}>{errors.password}</Text>
            )}
            <View style={styles.passwordRequirements}>
              <Text style={styles.requirementTitle}>Password Requirements</Text>

              <View style={styles.requirementItem}>
                <MaterialCommunityIcons
                  name={
                    password.length === 0
                      ? "checkbox-blank-outline"
                      : password.length >= 6
                        ? "checkbox-outline"
                        : "checkbox-blank-outline"
                  }
                  size={18}
                  color={
                    password.length === 0
                      ? "#999"
                      : password.length >= 6
                        ? "green"
                        : "red"
                  }
                />
                <Text
                  style={[
                    styles.requirementText,
                    password.length === 0
                      ? styles.gray
                      : password.length >= 6
                        ? styles.green
                        : styles.red,
                  ]}
                >
                  {" "}
                  At least 6 characters long.
                </Text>
              </View>

              <View style={styles.requirementItem}>
                <MaterialCommunityIcons
                  name={
                    password.length === 0
                      ? "checkbox-blank-outline"
                      : /[A-Z]/.test(password) &&
                        /[a-z]/.test(password) &&
                        /[0-9]/.test(password) &&
                        /[^A-Za-z0-9]/.test(password)
                        ? "checkbox-outline"
                        : "checkbox-blank-outline"
                  }
                  size={18}
                  color={
                    password.length === 0
                      ? "#999"
                      : /[A-Z]/.test(password) &&
                        /[a-z]/.test(password) &&
                        /[0-9]/.test(password) &&
                        /[^A-Za-z0-9]/.test(password)
                        ? "green"
                        : "red"
                  }
                />
                <Text
                  style={[
                    styles.requirementText,
                    password.length === 0
                      ? styles.gray
                      : /[A-Z]/.test(password) &&
                        /[a-z]/.test(password) &&
                        /[0-9]/.test(password) &&
                        /[^A-Za-z0-9]/.test(password)
                        ? styles.green
                        : styles.red,
                  ]}
                >
                  {" "}
                  A-Z, a-z, 0-9 and special character.
                </Text>
              </View>
            </View>
            <View style={styles.tnc_container}>
              <Text style={styles.tnc_static_text}>
                By clicking continue you are accepting to the
              </Text>
              <View style={styles.tnc}>
                <Pressable
                  onPress={handleTnC}
                  style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                >
                  <Text style={styles.tnc_text}>terms and conditions</Text>
                </Pressable>

                <Text
                  style={{
                    color: "#000000",
                    fontFamily: typography.fontFamilySecondary.regular,
                  }}
                >
                  {" "}
                  &{" "}
                </Text>

                <Pressable
                  onPress={handlePrivacyPolicy}
                  style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                >
                  <Text style={styles.tnc_text}>privacy policy</Text>
                </Pressable>
              </View>
            </View>
            <TouchableOpacity
              style={[!isFormValid ? styles.button : styles.active_button]}
              onPress={handleSubmit}
              disabled={!isFormValid || !(name && email && password)}
            >
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
        {exitModalVisible ? (
          <ParentalControlMathChallengeModal
            onCorrectAnswer={exitAppHelper}
            ModalClosed={OnExitModalClosed}
            isVisible={exitModalVisible}
            opeStatus={opeStatus}
          />
        ) : null}
      </KeyboardAwareScrollView>
    </>
  );
};

export default SignUp;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,

  },
  container_tablet: {
    paddingHorizontal: 16,

    flex: 1,
    paddingTop: 50,
    width: "70%",

    alignSelf: "center",
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 40,

    width: "60%",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,

    flex: 1,
    paddingTop: 40,

    width: "60%",
    alignSelf: "center",
  },
  title_head_1: {
    color: "#000000",
    fontSize: 24,
    textAlign: "center",
    fontFamily: typography.fontFamily.bold,
  },
  title_head_2: {
    color: "#000000",
    fontFamily: typography.fontFamily.regular,
    fontSize: 16,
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
  back_icon: {
    height: 24,
    width: 24,
    marginBottom: 20,
  },
  input: {
    height: 56,
    backgroundColor: "#ffffff",
    marginBottom: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 16,
    marginTop: 2,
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
    fontFamily: typography.fontFamilySecondary.regular,
  },
  form_container: {
    width: "100%",
    marginTop: 16,
  },
  passwordRequirements: {
    marginTop: 16,
    paddingHorizontal: 4,
  },
  requirementTitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: 16,
    marginBottom: 12,
    color: "rgba(26, 26, 29, 1)",
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: "rgba(102, 103, 104, 1)",
    marginLeft: 6,
    fontFamily: typography.fontFamilySecondary.regular,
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
  tnc_container: {
    marginTop: 16,
    fontSize: 14,
    color: "#000",
    flex: 1,
    alignItems: "center",
  },
  tnc_static_text: {
    fontFamily: typography.fontFamilySecondary.regular,
  },
  tnc: {
    flexDirection: "row",
  },
  tnc_text: {
    textDecorationLine: "underline",
    color: "#000000",
    fontFamily: typography.fontFamilySecondary.regular,
  },
  button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(195, 230, 255, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 16,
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
    marginTop: 16,
    marginBottom: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 16,
  },
});
