import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import { ScrollView, TextInput } from "react-native-gesture-handler";
import { typography } from "../../constants/theme/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useNavigation } from "@react-navigation/native";
import coreService from "../../services/coreService";
import common from "../../services/common";
import strings from "../../services/strings";
import { isTablet } from "../../utils/responsive";

const GiftThankYou = ({ route }) => {
  const navigation = useNavigation();
  const { subscriptionEntryData } = route.params;
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [logUser, setLogUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [errors, setErrors] = useState({
    name: "",
    email: "",
  });
  const [isFormValid, setIsFormValid] = useState(false);
  var [mailData, setMailData] = useState({
    ReceiverName: "",
    ReceiverEmail: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    setLogUser(loggedUser);
    setUserData(loggedUserData);
  }

  const validateNameField = (name) => {
    let newErrors = { ...errors };
    if (!name || !name.trim()) {
      newErrors.name = "Your Full name is required.";
      setErrors(newErrors);
      return false;
    } else if (name.trim().split(" ").length < 2) {
      newErrors.name = "Please enter your full name.";
      setErrors(newErrors);
      return false;
    } else if (name.length > 250) {
      newErrors.name = "Maximum length should be 250 characters.";
      setErrors(newErrors);
      return false;
    } else {
      delete newErrors.name;
      setErrors(newErrors);
      return true;
    }
  };

  const validateEmailField = (email) => {
    let newErrors = { ...errors };
    if (!email || !email.trim()) {
      newErrors.email = "Your email is required.";
      setErrors(newErrors);
      return false;
    } else if (!/\S+@\S+\.\S+/.test(email.trim())) {
      newErrors.email = "Email is invalid.";
      setErrors(newErrors);
      return false;
    } else {
      delete newErrors.email;
      setErrors(newErrors);
      return true;
    }
  };

  // Update form validity whenever errors change
  useEffect(() => {
    const hasErrors = Object.values(errors).some(
      (error) => error && error.length > 0
    );
    const hasData =
      mailData.ReceiverName.trim() && mailData.ReceiverEmail.trim();
    setIsFormValid(!hasErrors && hasData);
  }, [errors, mailData.ReceiverName, mailData.ReceiverEmail]);

  const handleSetName = (name) => {
    console.log("### name", name);
    setMailData({ ...mailData, ReceiverName: name });
    validateNameField(name);
  };
  const handleSetEmail = (email) => {
    console.log("### email", email);
    setMailData({ ...mailData, ReceiverEmail: email });
    validateEmailField(email);
  };

  // const handleSendCode = () => {

  //   const mailData ={
  //     ReceiverName: name,
  //     ReceiverEmail: email
  //   };
  //   console.log("MailData-", mailData);
  //   sendCreateGiftMailRecord(mailData);
  // };

  const createAlertHandler = (type) => {
    switch (type) {
      case "error":
        common.showAlertMsg(
          "ERROR",
          strings.invitation.alert.somethingWrong,
          "danger",
          3000
        );
        break;
      case "emailErrorEmpty":
        common.showAlertMsg(
          "Warning",
          strings.invitation.alert.emailEmpty,
          "warning",
          3000
        );
        break;
      case "emailError":
        common.showAlertMsg(
          "Warning",
          strings.invitation.alert.invalidEmail,
          "warning",
          3000
        );
        break;
      case "emailExist":
        common.showAlertMsg(
          "Warning",
          strings.invitation.alert.emailExist,
          "warning",
          3000
        );
        break;
      case "nameError":
        common.showAlertMsg(
          "Warning",
          strings.invitation.alert.nameError,
          "warning",
          3000
        );
        break;
      case "contactError":
        common.showAlertMsg(
          "Warning",
          strings.invitation.alert.contactError,
          "warning",
          3000
        );
        break;
    }
  };

  function validate(mailData) {
    const isNameValid = validateNameField(mailData.ReceiverName);
    const isEmailValid = validateEmailField(mailData.ReceiverEmail);

    if (!isNameValid) {
      createAlertHandler("nameError");
      return false;
    } else if (!isEmailValid) {
      createAlertHandler("emailError");
      return false;
    } else {
      sendCreateGiftMailRecord(mailData);
      return true;
    }
  }

  const sendCreateGiftMailRecord = async (mailData) => {
    try {
      var responseGift = await coreService.createGiftMailRecord(
        mailData,
        userData,
        logUser.token,
        subscriptionEntryData.data.SubscriptionID,
        subscriptionEntryData.data.ProductName
      );
      var giftMailRecord = null;
      if (
        responseGift.data.success == true &&
        responseGift.data.message == "Unredeemed Code Found"
      ) {
        common.showAlertMsg(
          "Warning",
          strings.buyGiftScreen.giftSubscription.unredeemedCode,
          "warning",
          3000
        );
      } else if (
        responseGift.data.success == true &&
        !responseGift.data.message
      ) {
        giftMailRecord = responseGift.data.data;
        common.showAlertMsg(
          "Success",
          strings.buyGiftScreen.giftSubscription.redemptionSuccessful,
          "success",
          3000
        );
        navigation.navigate("GiftCodeSent", { giftMailRecord });
      }
    } catch (error) {
      if (error.responseGift.status != 200) {
        common.showAlertMsg("ERROR", error.message, "warning", 3000);
        navigation.navigate("Error");
      }
    }
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.giftThankyou_bg}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <SafeAreaView style={styles.safe_area}>
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            !isLandscape
              ? !isTablet()
                ? styles.inner_container
                : styles.inner_container_tablet
              : !isTablet()
              ? styles.inner_container_landscape
              : styles.inner_container_landscape_tablet,
          ]}
          enableOnAndroid={true}
          extraScrollHeight={100}
          enableResetScrollToCoords={false}
          keyboardOpeningTime={0}
          // scrollEnabled={isLandscape}
          //   ref={scrollRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.icon_head}>
            <View style={styles.icon_container}>
              <Image source={icons.success_icon} style={styles.icon} />
            </View>

            <Text style={styles.text1}>{strings.giftThankYou.title}</Text>
            <Text style={styles.text3}>{strings.giftThankYou.subtitle}</Text>
          </View>
          <View>
            <Text style={styles.input_title}>Enter recipient's name</Text>
            <TextInput
              style={[
                styles.input,
                errors?.name &&
                  errors.name.length > 0 &&
                  styles.errorFocusedInput,
                mailData.ReceiverName && !errors.name && styles.focusedInput,
              ]}
              placeholder="Recipient's name"
              value={mailData.ReceiverName}
              onChangeText={(value) => {
                setMailData({ ...mailData, ReceiverName: value });
                // Clear error when user starts typing
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: "" }));
                }
              }}
              onBlur={() => validateNameField(mailData.ReceiverName)}
            />
            {errors?.name && errors.name.length > 0 && (
              <Text style={styles.error}>{errors.name}</Text>
            )}
            <Text style={styles.input_title}>Enter recipient's email</Text>
            <TextInput
              style={[
                styles.input,
                errors?.email &&
                  errors.email.length > 0 &&
                  styles.errorFocusedInput,
                mailData.ReceiverEmail && !errors.email && styles.focusedInput,
              ]}
              placeholder="Recipient's email"
              value={mailData.ReceiverEmail}
              onChangeText={(value) => {
                setMailData({ ...mailData, ReceiverEmail: value });
                // Clear error when user starts typing
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: "" }));
                }
              }}
              onBlur={() => validateEmailField(mailData.ReceiverEmail)}
            />
            {errors.email && errors.email.length > 0 && (
              <Text style={styles.error}>{errors.email}</Text>
            )}
          </View>
          <TouchableOpacity
            style={[styles.btn, !isFormValid && styles.btnDisabled]}
            activeOpacity={0.9}
            disabled={!isFormValid}
            onPress={() => {
              // Validate before sending
              if (
                validateNameField(mailData.ReceiverName) &&
                validateEmailField(mailData.ReceiverEmail)
              ) {
                sendCreateGiftMailRecord(mailData);
              } else {
                // Show validation errors
                if (!validateNameField(mailData.ReceiverName)) {
                  createAlertHandler("nameError");
                } else if (!validateEmailField(mailData.ReceiverEmail)) {
                  createAlertHandler("emailError");
                }
              }
            }}
          >
            <Text style={styles.buttonText}>Send Code</Text>
          </TouchableOpacity>
        </KeyboardAwareScrollView>
        </SafeAreaView>
       
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default GiftThankYou;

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
    paddingLeft: 16,
    paddingRight: 16,
  },
  landscape_container: {
    flexGrow: 1,
    width: "60%",
    paddingLeft: 16,
    paddingRight: 16,
  },
  icon_head: {
    display: "flex",
    alignItems: "center",
  },
  inner_container: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    justifyContent: "space-evenly",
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
    textAlign: "center",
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
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginTop: 10,
    color: COLORS.white,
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
  errorFocusedInput: {
    borderWidth: 1,
    borderColor: COLORS.errorInputBorderColor,
  },
  focusedInput: {
    borderWidth: 1,
    borderColor: COLORS.activeInputBorderColor,
  },
  error: {
    color: "red",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  btn: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    borderRadius: 12,
  },
  btnDisabled: {
    backgroundColor: "rgba(128, 128, 128, 0.7)",
    opacity: 0.7,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});
