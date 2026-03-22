import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  Linking,
  Platform,
  ScrollView,
  Keyboard,
  useWindowDimensions,
  TouchableOpacity,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  TouchableWithoutFeedbackComponent,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Orientation from "react-native-orientation-locker";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import Icon from "react-native-vector-icons/Feather";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import coreService from "../../services/coreService";
import Strings from "../../services/strings";
import common from "../../services/common";
import ParentalControlMathChallengeModal from "../ParentalControlMathChallengeModal";
import RNFS, { touch } from "react-native-fs";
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

const GuestSignUp = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [touched, setTouched] = useState({
    name: false,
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
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [focusedInput, setFocusedInput] = useState({
    name: false,
    email: false,
    password: false,
  });
  const route = useRoute();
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

  useEffect(() => {
    if (route.params?.userEmail) {
      setEmail(route.params.userEmail);
      setErrors({ name: "", password: "" });
    }
  }, []);

  useEffect(() => {
    validateNameField();
    validateEmailField();
    validatePasswordField();
  }, [name, email, password]);

  useEffect(() => {
    setIsFormValid(Object.keys(errors).length === 0);
  }, [errors]);

  const validateNameField = () => {
    const trimmedName = name.trim();
    const nameParts = trimmedName.split(" ").filter(Boolean);
    const onlyLettersRegex = /^[A-Za-z]+$/;
    setErrors((prevErrors) => {
      let newErrors = { ...prevErrors };
      if (touched.name) {
        if (!name) {
          newErrors.name = "Your Full name is required.";
        } else if (name.trim().split(" ").filter(Boolean).length < 2) {
          newErrors.name = "Please enter your full name.";
        } else if (!/^[a-zA-Z ']{1,40}( [a-zA-Z ']{3,40})+$/.test(name)) {
          newErrors.name = Strings.invitation.alert.nameErr;
        } else if (name.length > 250) {
          newErrors.name = "Maximum length should be 250 characters.";
        } else {
          delete newErrors.name;
        }
      }
      return newErrors;
    });
  };
  const validateEmailField = () => {
    setErrors((prevErrors) => {
      let newErrors = { ...prevErrors };
      if (touched.email) {
        if (!email) {
          newErrors.email = "Your email is required.";
        } else if (!/\S+@\S+\.\S+/.test(email)) {
          newErrors.email = "Email is invalid.";
        } else {
          delete newErrors.email;
        }
      }
      return newErrors;
    });
  };
  const validatePasswordField = () => {
    setErrors((prevErrors) => {
      let newErrors = { ...prevErrors };
      if (touched.password) {
        if (!password) {
          newErrors.password = "Your password is required.";
        } else {
          const pwd = password.trim();
          if (pwd.length < 6) {
            newErrors.password = "Password must be at least 6 characters long.";
          } else if (!/[A-Z]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one uppercase letter (A-Z).";
          } else if (!/[a-z]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one lowercase letter (a-z).";
          } else if (!/[0-9]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one number (0-9).";
          } else if (!/[^A-Za-z0-9]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one special character (!@#$%^&*(), etc.).";
          } else {
            delete newErrors.password;
          }
        }
      }
      return newErrors;
    });
  };

  const handleSetName = (name) => {
    setName(name);
    // setTouched((prev) => ({ ...prev, name: true }));
    validateNameField();
  };
  const handleSetEmail = (email) => {
    setEmail(email);
    // setTouched((prev) => ({ ...prev, email: true }));
    validateEmailField();
  };
  const handleSetPassword = (password) => {
    setPassword(password);
    // setTouched((prev) => ({ ...prev, password: true }));
    validatePasswordField();
  };

  async function fetchData() {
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
              await getFamilyTokenData(
                res.data.token,
                resUserData.data[0].FamilyID
              );
              // const response = await coreService.acceptInvitation(
              //   route?.params?.inviteCode,
              //   res.data.token,
              //   route?.params?.receiverEmail
              // );
              // console.log("🚀 ~ fetchData ~ response:", response.data);
              // if (response.data.success) {
              //   console.log(
              //     "🚀 ~ fetchData ~ INVITATION ACCEPTED>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>"
              //   );
              //   await common.showCustomMsg(
              //     "Success",
              //     `${Strings.notification_msg.inviteGiftCode.accept}`,
              //     "success",
              //     3 * 1000,
              //     (ScreenWidth * 9) / 10,
              //     12,
              //     "center"
              //   );
              // }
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
              const params = {
                guestSignUp: true,
                receiverEmail: route?.params?.receiverEmail,
                inviteCode: route?.params?.inviteCode,
              };
              navigation.navigate(Strings.HomePageScreenName, params);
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
      let filteredFamily;
      const familyData = {};
      userData.Email = userData.Email.toLowerCase();
      const inviteRecord = await coreService.getAllInviteRecord(
        route.params.inviteCode
      );
      if (inviteRecord.data.length > 1) {
        console.log("getAllInviteRecord IF BLOCK - ", inviteRecord.data.length);
        filteredFamily = res.data.filter(
          (obj) => obj.InviteCode === route.params.inviteCode
        );
      } else {
        filteredFamily = inviteRecord.data;
        console.log(
          "getAllInviteRecord ELSE BLOCK- ",
          inviteRecord.data.length + "     " + filteredFamily.length
        );
      }
      if (filteredFamily.length > 0) {
        console.log("InvitationID - ", filteredFamily[0]);
        userData.FamilyID = filteredFamily[0].FamilyID;
        userData.UserTypeID = "3";
        familyData.InvitationID = filteredFamily[0].InvitationID;
      } else {
        console.log("ERROR - NO INVITATION RECORD FOUND");
      }
      // console.log("🚀 ~ createUserFamily ~ userData:", userData);
      // console.log("🚀 ~ createUserFamily ~ familyData:", familyData);
      const response = await coreService.createGuestUserFamily(
        userData,
        familyData,
        true
      );

      if (response?.data?.success) {
        console.log(
          "User family created successfully-------->INVITE CODE ADDED"
        );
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

  const handleSubmit = async () => {
    if (isFormValid) {
      console.log("Form submitted successfully!");
      const userData = {
        FullName: name,
        Email: email,
        Password: password,
      };
      const familyData = {};
      const isVerified = 1;
      await createUserFamily(userData, familyData, isVerified);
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

  return (
    <>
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
                  {Strings.guestSignUp.title}
                </Text>
                <Text style={styles.title_head_2}>
                  {Strings.guestSignUp.subtitle}
                </Text>
                <View style={styles.form_container}>
                  <Text style={styles.input_title}>Enter your full name*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      touched.name &&
                      errors?.name?.length > 0 &&
                      styles.errorFocusedInput,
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
                  {touched.name && errors?.name && (
                    <Text style={styles.error}>{errors.name}</Text>
                  )}
                  <Text style={styles.input_title}>Enter your email*</Text>
                  <TextInput
                    style={[
                      styles.input,
                      touched.email &&
                      errors?.email?.length > 0 &&
                      styles.errorFocusedInput,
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
                  {touched.email && errors.email && (
                    <Text style={styles.error}>{errors.email}</Text>
                  )}
                  <Text style={styles.input_title}>Enter password*</Text>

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
                    <Text style={styles.requirementTitle}>
                      Password Requirements
                    </Text>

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
                    disabled={!isFormValid || !(name && password)}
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
          </SafeAreaView>

        </ImageBackground>
      </SafeAreaProvider>
    </>
  );
};

export default GuestSignUp;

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
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 60,
    alignItems: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,

    flex: 1,
    paddingTop: 70,
    width: "70%",
    alignItems: "center",
    alignSelf: "center",
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 60,
    alignItems: "center",
    width: "60%",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,

    flex: 1,
    paddingTop: 60,
    alignItems: "center",
    width: "60%",
    alignSelf: "center",
  },
  title_head_1: {
    color: "#000000",
    fontSize: 24,
    textAlign: "center",
    fontFamily: typography.fontFamily.bold,
    marginTop: 20,
    width: "100%",
  },
  title_head_2: {
    color: "#000000",
    fontFamily: typography.fontFamily.regular,
    fontSize: 16,
    textAlign: "center",
    marginTop: 8,
    width: "100%",
  },
  img_container: {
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
