import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS, icons } from "../../../constants";
import { Button, Image } from "react-native-elements";
import { ScrollView, TextInput } from "react-native-gesture-handler";
import Ionicons from "react-native-vector-icons/Ionicons";
import { typography } from "../../../constants/theme/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import { em, hm, W, H } from "../../../constants/uivar";
import coreService from "../../../services/coreService";
import config from "../../../config.json";
import common from "../../../services/common";
import Strings from "../../../services/strings";
import { isTablet } from "../../../utils/responsive";
import Heading from "../../../components/Heading";
import PhoneInput from "react-native-phone-number-input";
import CustomIonicons from "../../../components/CustomIonicons";

const EditFamilyProfile = ({ route }) => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const isFocused = useIsFocused();
  const screenHeading = Strings.familyDetailsFlow.readerInvitation.title;
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [token, setToken] = useState();
  const [userData, setUserData] = useState();
  const [memberEmails, setMemberEmails] = useState();
  const [familyAdminData, setFamilyAdminData] = useState(route.params);
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    phone: "",
  });
  var [readerData, setReaderData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  var [mailData, setMailData] = useState({
    Subject: "",
    ReceiverName: "",
    ReceiverEmail: "",
    InvitedByID: "",
    FamilyID: "",
    SenderName: "",
    SenderEmail: "",
    CreateDate: "",
    ModifyDate: "",
    isActive: 1,
    InviteStatus: "1",
    InviteStatusText: "Created",
    Mobile: "",
    FamilyName: "",
    ChildrenName: [],
  });

  // Add phone input ref and state
  const phoneInput = React.useRef(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("");

  useEffect(() => {
    fetchData();
  }, [isFocused]);

  async function fetchData() {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    const familyAdmin = await common.getAsyncVal("FamilyAdminData");
    const children = await common.getAsyncVal("ChildrenData");
    const familyDetails = await common.getAsyncVal("FamilyDetails");

    setToken(loggedUser.token);
    setUserData(loggedUserData);
    setFamilyAdminData(familyAdmin);

    mailData.ChildrenName = children.map((a) => a.FullName);
    console.log("ChildrenName", mailData.ChildrenName);
    const readerList = familyDetails.filter(
      (familyDetails) => familyDetails.IsReader == 1
    );
    var memberEmails = readerList.map(function (el) {
      return el.Email.toLowerCase();
    });
    setMemberEmails(memberEmails);
  }

  const onBack = () => {
    navigation.goBack();
  };

  // const validateNameField = (name) => {
  //   let newErrors = { ...errors };
  //   if (!name) {
  //     newErrors.name = "Your Full name is required.";
  //   } else if (name.trim().split(" ").length < 2) {
  //     newErrors.name = "Please enter your full name.";
  //   } else if (name.length > 250) {
  //     newErrors.name = "Maximum length should be 250 characters.";
  //   } else {
  //     delete newErrors.name;
  //     //  setMailData({ ...mailData, ReceiverName: name });
  //   }
  //   setErrors(newErrors);
  //   setIsFormValid(Object.keys(errors).length === 0);
  // };

  // const validateEmailField = (email) => {
  //   let newErrors = { ...errors };
  //   if (!email) {
  //     newErrors.email = "Your email is required.";
  //   } else if (!/\S+@\S+\.\S+/.test(email)) {
  //     newErrors.email = "Email is invalid.";
  //   } else {
  //     delete newErrors.email;
  //     //  setMailData({ ...mailData, ReceiverEmail: email });
  //   }
  //   setErrors(newErrors);
  //   setIsFormValid(Object.keys(errors).length === 0);
  // };

  // const handleSetName = (name) => {
  //   console.log("### name", name);
  //   setName(name);
  //   setTouched((prev) => ({ ...prev, name: true }));
  //   validateNameField(name);
  // };
  // const handleSetEmail = (email) => {
  //   console.log("### email", email);
  //   setEmail(email);
  //   setTouched((prev) => ({ ...prev, email: true }));
  //   validateEmailField(email);
  // };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{1,40}( [a-zA-Z ']{3,40})+$/;
    return name.test(value);
  };

  const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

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
      case "nameErr":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.nameErr,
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
    }
  };

  function validate(mailData) {
    if (!mailData.ReceiverName) {
      createAlertHandler("nameError");
    } else if (!validateName(mailData.ReceiverName)) {
      createAlertHandler("nameErr");
    } else if (!mailData.ReceiverEmail) {
      createAlertHandler("emailErrorEmpty");
    } else if (!validateEmail(mailData.ReceiverEmail)) {
      createAlertHandler("emailError");
      // } else if (!validateContact(mailData.Mobile)) {
      //   createAlertHandler("contactError");
    } else if (memberEmails.includes(mailData.ReceiverEmail.toLowerCase())) {
      createAlertHandler("emailExist");
    } else {
      sendInvitation(mailData);
    }
  }

  const sendInvitation = async (mailData) => {
    try {
      console.log("### MailData", mailData);
      var responseInvite = await coreService.createInviteMailRecord(
        mailData,
        token
      );
      console.log("Response", responseInvite.data);

      if (responseInvite.data.success == true) {
        common.showAlertMsg(
          "Success",
          Strings.invitation.inviteSuccessful,
          "success",
          3000
        );
        navigation.goBack();
        // navigation.navigate("ReaderInvitations");
      }
    } catch (error) {
      if (error.responseInvite.success != true) {
        common.showAlertMsg("ERROR", error.message, "warning", 3000);
        // console.log("Error in sendInvitation()   ", error);
      }
    }
  };

  function setSenderData() {
    (mailData.Subject =
      Strings.invitation.invitePart1 +
      userData.FullName +
      Strings.invitation.invitePart2),
      (mailData.InvitedByID = userData.UserID),
      (mailData.FamilyID = userData.FamilyID),
      (mailData.SenderEmail = userData.Email),
      (mailData.SenderName = userData.FullName),
      (mailData.FamilyName = familyAdminData.FamilyName),
      (mailData.CreateDate = mailData.ModifyDate = getCurrentDate());

    console.log("MAIL DATA--   ", mailData);
  }

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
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
          keyboardShouldPersistTaps="never"
        >
          <Heading heading={screenHeading} onBack={onBack} />
          <View style={styles.containerView}>
            <View>
              <View style={styles.contentContainer}>
                <View style={styles.addAvatarCircle}>
                  <Image
                    style={styles.addAvatarIcon}
                    resizeMode="contain"
                    source={icons.reader}
                  />
                </View>
              </View>
              <Text style={styles.label}>Full name*</Text>
              <TextInput
                style={[
                  styles.input,
                  // errors?.name?.length > 0 && styles.errorFocusedInput,
                  // mailData.ReceiverName && !errors.name && styles.focusedInput,
                ]}
                placeholder={"Full name"} // "Full name"
                //defaultValue={userData.FirstName}
                onChangeText={(value) => {
                  setMailData({ ...mailData, ReceiverName: value });
                  setReaderData({ ...readerData, name: value });
                }}
              />
              {errors?.name && <Text style={styles.error}>{errors.name}</Text>}

              <Text style={styles.label}>Email address*</Text>
              <View style={styles.inputContainer}>
                {/* Icon inside the input */}
                <CustomIonicons
                  name="mail-outline"
                  size={20}
                  color="#666"
                  style={styles.icon}
                />
                <TextInput
                  style={styles.textInputEmail}
                  //defaultValue={Email}
                  placeholder={"Enter email address"}
                  placeholderTextColor="#aaa"
                  keyboardType="email-address"
                  //value={email}
                  autoCapitalize="none"
                  onChangeText={(value) => {
                    setMailData({ ...mailData, ReceiverEmail: value });
                    setReaderData({ ...readerData, email: value });
                  }}
                />
              </View>
              {errors.email && <Text style={styles.error}>{errors.email}</Text>}

              <Text style={styles.label}>Phone number (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Phone number"
                defaultValue={phoneNumber}
                placeholderTextColor={COLORS.lightGray4}
                disableFullscreenUI={true}
                textContentType="telephoneNumber"
                maxLength={10}
                keyboardType="phone-pad"
                returnKeyType="done"
                onChangeText={(text) => {
                  setPhoneNumber(text);
                  setMailData({ ...mailData, Mobile: text });
                  setReaderData({ ...readerData, phone: text });
                }}
              />
              {/* <PhoneInput
              ref={phoneInput}
              defaultValue={phoneNumber}
              defaultCode="US"
              layout="first"
              onChangeFormattedText={(text) => {
                setPhoneNumber(text);
                setMailData({ ...mailData, Mobile: text });
                setReaderData({ ...readerData, phone: text });
              }}
              onChangeCountry={(country) => {
                setCountryCode(country.cca2);
              }}
              withDarkTheme={false}
              withShadow={false}
              autoFocus={false}              
              placeholder="Phone number"
              containerStyle={styles.phoneInputContainer}
              textContainerStyle={styles.phoneInputTextContainer}
              textInputStyle={styles.phoneInputTextInput}
              codeTextStyle={styles.phoneInputCodeText}
              flagButtonStyle={styles.phoneInputFlagButton}
              flagStyle={styles.phoneInputFlagStyle}
              countryPickerProps={{
                withFilter: true,
                withFlag: true,
                withCallingCode: true,
                withEmoji: false,
                withCurrency: false,
                withModal: true,
                modalProps: {
                  animationType: "slide",
                  presentationStyle: "formSheet",
                  contentStyle: styles.countryModalContent,
                },
                filterProps: {
                  placeholder: "Search country...",
                  autoFocus: false,
                  style: styles.countrySearchInput,
                  placeholderTextColor: "#999",
                },
                listProps: {
                  showsVerticalScrollIndicator: false,
                  contentContainerStyle: isTablet() ? styles.tabletModalContainer : styles.modalContainer, // styles.countryListContainer,  //
                },
                itemStyle: styles.countryItemStyle,
                flagStyle: styles.countryFlagStyle,
                countryNameStyle: styles.countryNameStyle,
                callingCodeStyle: styles.countryCallingCodeStyle,
              }}
              renderDropdownImage={                
                <Ionicons name='chevron-down-outline' size={20} color="#666" style={styles.icon} />      
                // <Image 
                //   source={icons.dropdown_icon} 
                //   style={styles.dropdownIcon}
                //   resizeMode="contain"
                // />
              }
              renderSeparator={() => (
                <View style={styles.countryCodeSeparator} />
              )}
            /> */}
              {errors?.phone && (
                <Text style={styles.error}>{errors.phone}</Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.btn}
              activeOpacity={0.9}
              onPress={() => {
                console.log("### DATA--- ", mailData);
                setSenderData();
                validate(mailData);
              }}
            >
              <Text style={styles.buttonText}>Send invitation</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default EditFamilyProfile;

const styles = StyleSheet.create({
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.white_overlay,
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
  label: {
    fontSize: 14,
    color: "#555",
    marginBottom: 8,
    alignSelf: "flex-start",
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
    backgroundColor: COLORS.newUI.white,
    marginBottom: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    borderRadius: 10,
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
    backgroundColor: COLORS.newUI.blueButton,
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 24,
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    borderRadius: 10,
  },
  buttonText: {
    color: COLORS.newUI.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    borderRadius: 10,
    backgroundColor: COLORS.newUI.white,
    paddingHorizontal: 10,
    height: 55,
    marginBottom: 6,
  },
  icon: {
    marginRight: 8,
  },
  textInputEmail: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  addAvatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 99,
    backgroundColor: COLORS.newUI.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    alignSelf: "center",
  },
  addAvatarIcon: {
    width: 56,
    height: 42,
    padding: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    resizeMode: "contain",
  },
  contentContainer: {
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  containerView: {
    marginVertical: 24,
    paddingHorizontal: 8,
    flex: 1,
    // ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.blue_background,
    borderRadius: 12,

    zIndex: 0,
    Blur: 20,
  },

  // PHONE INPUT
  phoneInputContainer: {
    width: "100%",
    height: 56,
    backgroundColor: COLORS.newUI.white,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    overflow: "hidden",
  },
  phoneInputTextContainer: {
    backgroundColor: "transparent",
    borderWidth: 0,
    paddingLeft: 0,
    paddingRight: 16,
    flex: 1,
  },
  phoneInputTextInput: {
    fontSize: 16,
    color: "#333",
    fontFamily: typography.fontFamilySecondary.regular,
    height: 56,
    paddingVertical: 0,
  },
  phoneInputCodeText: {
    fontSize: 16,
    color: "#666",
    fontFamily: typography.fontFamilySecondary.regular,
    marginLeft: 8,
    marginRight: 8,
  },
  phoneInputFlagButton: {
    width: 80,
    height: 56,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: COLORS.newUI.borderColor,
    flexDirection: "row",
    position: "relative",
  },
  phoneInputFlagStyle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
    overflow: "hidden",
  },
  dropdownIcon: {
    width: 16,
    height: 16,
    marginLeft: 8,
    tintColor: "#666",
  },
  // Country picker dropdown styles
  countryListContainer: {
    backgroundColor: COLORS.lightBlue,
    paddingHorizontal: 50,
    paddingVertical: 50,
  },
  countryItemStyle: {
    color: COLORS.lightBlue,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 99,
  },
  countryFlagStyle: {
    width: 28,
    height: 28,
    borderRadius: 99,
    marginRight: 16,
    overflow: "hidden",
  },
  countryNameStyle: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: "#333",
    flex: 1,
    marginRight: 8,
  },
  countryCallingCodeStyle: {
    fontSize: 15,
    fontFamily: typography.fontFamilySecondary.medium,
    color: "#666",
    textAlign: "right",
    minWidth: 50,
  },
  countryModalContent: {
    backgroundColor: COLORS.newUI.blue_background,
    marginTop: 100,
    marginHorizontal: 16,
    borderRadius: 16,
    maxHeight: "60%",
    width: "50%",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  countryCodeSeparator: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.newUI.borderColor,
    marginHorizontal: 12,
    alignSelf: "center",
  },
  countrySearchInput: {
    height: 48,
    width: "100%",
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e9ecef",
    borderRadius: 8,
    paddingLeft: 16,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    marginRight: 20,
    marginVertical: 16,
  },

  // Tablet-specific styles
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: isTablet() ? 24 * em : 20 * em,
    borderTopRightRadius: isTablet() ? 24 * em : 20 * em,
    maxHeight: isTablet() ? "70%" : "80%",
    marginVertical: "auto",
    width: isTablet() ? 500 : "75%", // Wider for tablets
    alignSelf: "center",
  },
  tabletModalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16 * em, // Full rounded corners for tablets
    maxHeight: "70%",
    margin: 20 * em,
    width: 500,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
});
