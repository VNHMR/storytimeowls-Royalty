import {
  ImageBackground,
  StyleSheet,
  Text,
  Keyboard,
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
import Strings from "../../services/strings";
import { isTablet } from "../../utils/responsive";
import Headers from "../../components/Headers";
import SentGiftCode from './SentGiftCode';

const SendGiftSubs = ({ route }) => {

  const navigation = useNavigation();
  const { subscriptionEntryData } = route.params;
  const { ParentScreen } = route.params;
  const { comingFrom } = route.params;
  const { selectedFamilyId } = route.params;
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [logUser, setLogUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [connEmailIDs, setConnEmailIDs] = useState([]);
  const [errors, setErrors] = useState({
    name: "",
    email: "",
  });
  const [touched, setTouched] = useState({
    name: false,
    email: false,
  });
  const [isFormValid, setIsFormValid] = useState(false);
  const screenHeading =
    (ParentScreen && ParentScreen == "GiftSubscription")
      ? Strings.buyGiftScreen.giftSubscription.title3
      : Strings.buyGiftScreen.giftSubscription.title2;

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
    const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
    // console.log("---------------------------------- connFamilyInfo - ", connFamilyInfo);
    const emailIDs = connFamilyInfo && Array.isArray(connFamilyInfo)
      ? connFamilyInfo.map((family) => family.Email).filter(Boolean)
      : [];
    // console.log("---------------------------------- connEmailIDs - ", emailIDs);
    setConnEmailIDs(emailIDs);
    setLogUser(loggedUser);
    setUserData(loggedUserData);
  }

  const onBack = () => {
    navigation.goBack();
  };

  // Handler to be called from Header's info icon
  const handleInfo = (event) => {
    // event.nativeEvent.layout.y + event.nativeEvent.layout.height + offset
    if (event && event.nativeEvent && event.nativeEvent.layout) {
      setInfoPosition({
        top: event.nativeEvent.layout.y + event.nativeEvent.layout.height + 5,
      });
    }
    setShowInfo(true);
  };

  const validateNameField = (name) => {
    let newErrors = { ...errors };
    if (!name) {
      newErrors.name = "Your Full name is required.";
    } else if (name.trim().split(" ").length < 2) {
      newErrors.name = "Please enter your full name.";
    } else if (name.length > 250) {
      newErrors.name = "Maximum length should be 250 characters.";
    } else {
      delete newErrors.name;
      //  setMailData({ ...mailData, ReceiverName: name });
    }
    setErrors(newErrors);
    setIsFormValid(Object.keys(errors).length === 0);
  };

  const validateEmailField = (email) => {
    let newErrors = { ...errors };
    if (!email) {
      newErrors.email = "Your email is required.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid.";
    } else {
      delete newErrors.email;
      //  setMailData({ ...mailData, ReceiverEmail: email });
    }
    setErrors(newErrors);
    setIsFormValid(Object.keys(errors).length === 0);
  };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{1,40}( [a-zA-Z ']{3,40})+$/;
    return name.test(value);
  };

  const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

  const validateEmailInConnFamily = (email) => {
    if (!email || !connEmailIDs || connEmailIDs.length === 0) {
      return false;
    }

    const normalizedEmail = email.trim().toLowerCase();
    return connEmailIDs.some(
      (connEmail) => connEmail && connEmail.trim().toLowerCase() === normalizedEmail
    );
  };

  const handleSetName = (name) => {
    console.log("### name", name);
    setName(name);
    setTouched((prev) => ({ ...prev, name: true }));
    validateNameField(name);
  };
  const handleSetEmail = (email) => {
    console.log("### email", email);
    setEmail(email);
    setTouched((prev) => ({ ...prev, email: true }));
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
          Strings.invitation.alert.somethingWrong,
          "danger",
          3000
        );
        break;
      case "emailErrorEmpty":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.emailEmpty,
          "warning",
          3000
        );
        break;
      case "emailError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.invalidEmail,
          "warning",
          3000
        );
        break;
      case "emailExist":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.emailExist,
          "warning",
          3000
        );
        break;
      case "nameError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.nameError,
          "warning",
          3000
        );
        break;
      case "contactError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.contactError,
          "warning",
          3000
        );
        break;
      case "familyConnectionEmail":
        common.showAlertMsg(
          "Warning",
          "This email is associated with a connected family. Please use the Family connection flow instead.",
          "warning",
          3000
        );
        break;
    }
  };

  function validate(mailData) {
    if (!validateName(mailData.ReceiverName)) {
      createAlertHandler("nameError");
    } else if (!mailData.ReceiverEmail) {
      createAlertHandler("emailErrorEmpty");
    } else if (!validateEmail(mailData.ReceiverEmail)) {
      createAlertHandler("emailError");
    } else if (validateEmailInConnFamily(mailData.ReceiverEmail)) {
      createAlertHandler("familyConnectionEmail");
    } else {
      sendCreateGiftMailRecord(mailData, subscriptionEntryData);
    }
  }

  const sendCreateGiftMailRecord = async (mailData, subscriptionEntryData) => {
    try {
      var responseGift = await coreService.createGiftMailRecord(
        mailData,
        userData,
        logUser.token,
        subscriptionEntryData.SubscriptionID,
        subscriptionEntryData.ProductName
        // subscriptionEntryData.data.SubscriptionID,        
        // subscriptionEntryData.data.ProductName
      );
      var giftMailRecord = null;
      if (
        responseGift.data.success == true &&
        responseGift.data.message == "Unredeemed Code Found"
      ) {
        common.showAlertMsg(
          "Warning",
          Strings.buyGiftScreen.giftSubscription.unredeemedCode,
          "warning",
          3000
        );
      } else if (
        responseGift.data.success == true &&
        !responseGift.data.message
      ) {

        giftMailRecord = responseGift.data.data;
        console.log("------------------ giftMailRecord - ", giftMailRecord);
        common.showAlertMsg(
          "Success",
          Strings.buyGiftScreen.giftSubscription.redemptionSuccessful,
          "success",
          3000
        );

        if (selectedFamilyId || !ParentScreen) {
          console.log("------------------This navigation is to send already purchased gift from GS");
          navigation.navigate("GiftSubscription");
        }
        else {
          console.log("------------------This navigation is for new purchase FROM SentGiftCode - TO SentGiftCode ");
          navigation.navigate("SentGiftCode", { comingFrom: comingFrom, giftMailRecord: giftMailRecord, guestOnly: true });
        }
      }
    } catch (error) {
      console.log("------------------responseGift error - ", error);
      if (error.responseGift.status != 200) {
        common.showAlertMsg("ERROR", error.message, "warning", 3000);
        navigation.navigate("Error");
      }
    }
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.guestGift_bg}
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
            <Headers heading={screenHeading} onBack={onBack} />
            {/* <View style={styles.icon_head}>
            <View style={styles.icon_container}>
              <Image source={icons.success_icon} style={styles.icon} />
            </View>

            <Text style={styles.text1}>{Strings.giftThankYou.title}</Text>
            <Text style={styles.text3}>{Strings.giftThankYou.subtitle}</Text>
          </View> */}
            <View>
              <Text style={styles.input_title}>Enter recipient's name</Text>
              <TextInput
                style={[
                  styles.input,

                  errors?.name?.length > 0 && styles.errorFocusedInput,
                  mailData.ReceiverName && !errors.name && styles.focusedInput,
                ]}
                placeholder="Recipient's name"
                //  value={name}
                onChangeText={(value) =>
                  setMailData({ ...mailData, ReceiverName: value })
                }
              // {handleSetName}
              // onFocus={() => {
              //   setMailData((prev) => ({ ...prev, name: true }));
              // }}
              // onBlur={() => {
              //   validateNameField();
              //   setMailData((prev) => ({ ...prev, name: false }));
              // }}
              />
              {errors?.name && <Text style={styles.error}>{errors.name}</Text>}
              <Text style={styles.input_title}>Enter recipient's email</Text>
              <TextInput
                style={[
                  styles.input,
                  ,
                  errors?.email?.length > 0 && styles.errorFocusedInput,
                  mailData.ReceiverEmail && !errors.email && styles.focusedInput,
                ]}
                placeholder="Recipient's email"
                //  value={email}
                onChangeText={(value) =>
                  setMailData({ ...mailData, ReceiverEmail: value })
                }
              //   {handleSetEmail}
              // onFocus={() => {
              //   setMailData((prev) => ({ ...prev, email: true }));
              // }}
              // onBlur={() => {
              //   validateEmailField();
              //   setMailData((prev) => ({ ...prev, email: false }));
              // }}
              />
              {errors.email && <Text style={styles.error}>{errors.email}</Text>}
            </View>
            <TouchableOpacity
              style={styles.btn}
              activeOpacity={0.9}
              onPress={() => {
                // handleSendCode()
                Keyboard.dismiss();
                validate(mailData);
                //sendCreateGiftMailRecord(mailData);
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

export default SendGiftSubs;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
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
    justifyContent: "flex-start",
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
    color: COLORS.black,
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
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});
