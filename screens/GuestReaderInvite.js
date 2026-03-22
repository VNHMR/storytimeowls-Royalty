import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  ScrollView,
  Button,
  Keyboard,
  KeyboardAvoidingView,
} from "react-native";
import coreService from "../services/coreService";
import common from "../services/common";
import strings from "../services/strings";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
import styling from "../constants/styling";

const GuestReaderInvite = ({ route, navigation }) => {
  const [token, setToken] = useState();
  const [loggedUserData, setLoggedUserData] = useState();
  const [familyAdminData, setFamilyAdminData] = useState([]);
  const [memberEmails, setMemberEmails] = useState();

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

  const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/;
    // let name = /^[A-Z]'?[- a-zA-Z]+$/;
    return name.test(value);
  };

  const validateContact = (value) => {
    let no = /^[0-9]\d{9}$/;
    return no.test(value);
  };

  const NavigateBack = () => {
    navigation.goBack();
  };

  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var user = await common.getAsyncVal("LoggedUserData");
      setToken(loggedUser.token);
      setLoggedUserData(user);
      if (loggedUser && user) {
        var children = await common.getAsyncVal("ChildrenData");
        var familyAdmin = await common.getAsyncVal("FamilyAdminData");
        var familyDetails = await common.getAsyncVal("FamilyDetails");
        setFamilyAdminData(familyAdmin);
        console.log("FamilyAdmin", familyAdmin);

        // console.log("Children", children);
        // let result = children.map(a => a.FullName);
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
    }
    fetchData();
  }, []);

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
    if (!validateName(mailData.ReceiverName)) {
      createAlertHandler("nameError");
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

      if (responseInvite.status == 200) {
        common.showAlertMsg(
          "Success",
          strings.invitation.inviteSuccessful,
          "success",
          3000
        );
        //  navigation.goBack();
        navigation.navigate("ProfileManagement");
      }
    } catch (error) {
      if (error.responseInvite.status != 200) {
        common.showAlertMsg("ERROR", error.message, "warning", 3000);
        // console.log("Error in sendInvitation()   ", error);
      }
    }
  };

  function setSenderData() {
    (mailData.Subject =
      strings.invitation.invitePart1 +
      loggedUserData.FullName +
      strings.invitation.invitePart2),
      //  "Invitation from " +
      //  loggedUserData.FullName +
      //  " and the Storytime Owls App "), // TODO: move all strings to commmon place.
      (mailData.InvitedByID = loggedUserData.UserID),
      (mailData.FamilyID = loggedUserData.FamilyID),
      (mailData.SenderEmail = loggedUserData.Email),
      (mailData.SenderName = loggedUserData.FullName),
      (mailData.FamilyName = familyAdminData.FamilyName),
      (mailData.CreateDate = mailData.ModifyDate = getCurrentDate());

    // console.log("MAIL DATA--   ",mailData);
  }

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
          justifyContent: "flex-start",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={{ marginLeft: SIZES.padding }}
          onPress={() => navigation.goBack()}
        >
          <Image
            source={icons.back_arrow_icon}
            resizeMode="contain"
            style={{
              width: 37 * em,
              height: 37 * em,
              // tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity>
        <Text style={{ ...FONTS.h2, color: COLORS.white, marginLeft: 16 }}>
          Member Or Reader Invite
        </Text>
      </View>
    );
  }

  function renderGuestProfile() {
    return (
      <View style={styling.container}>
        <View>
          <TextInput
            style={styles.textInput}
            placeholder="Name"
            placeholderTextColor={COLORS.lightGray4}
            marginTop={24}
            maxLength={45}
            keyboardType="default"
            returnKeyType="next"
            onChangeText={(value) =>
              setMailData({ ...mailData, ReceiverName: value })
            }
          />
          <TextInput
            style={styles.textInput}
            placeholder="Email Address"
            placeholderTextColor={COLORS.lightGray4}
            marginTop={16}
            maxLength={45}
            keyboardType="email-address"
            returnKeyType="next"
            onChangeText={(value) =>
              setMailData({ ...mailData, ReceiverEmail: value })
            }
          />

          <TextInput
            marginTop={16}
            style={styles.textInput}
            textContentType="none"
            placeholder="Mobile"
            maxLength={10}
            placeholderTextColor={COLORS.lightGray4}
            keyboardType="number-pad"
            returnKeyType="done"
            onChangeText={(value) =>
              setMailData({ ...mailData, Mobile: value })
            }
          />

          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              setSenderData();
              // console.log("### MAIL DATA--   ",mailData);
              // sendInvitation(mailData);
              validate(mailData);
            }}
          >
            <Text style={styles.text_btn}>Send Invitation</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
        {renderTitle()}
      </View>
      {/* Body Section */}
      <ScrollView
        style={
          ([styles.containerRow],
          { width: W, height: H, backgroundColor: COLORS.black, bounces: true })
        }
        keyboardShouldPersistTaps="handled"
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          enabled={true}
          behavior="padding"
        >
          <View>
            <View>{renderGuestProfile()}</View>
          </View>
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export default GuestReaderInvite;

const styles = StyleSheet.create({
  textInput: {
    height: 100 * hm,
    width: 300 * em,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radiusLow,
  },
  text: {
    marginTop: 20 * hm,
    fontFamily: "Roboto-regular",
    fontSize: 16, //SIZES.font,
    color: COLORS.white,
    textAlign: "left",
    // marginBottom:2
  },
  text_btn: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.white,
    textAlign: "center",
  },
  button: {
    height: 100 * hm,
    marginTop: 16,
    marginBottom: 16,
    backgroundColor: COLORS.royalBlue,
    padding: 12,
    width: 300 * em,
    borderRadius: SIZES.radius,
  },
});

// function openCamera() {
//   return (
//     <RNCamera
//       ref={(ref) => {
//         React.camera = ref;
//       }}
//       captureAudio={false}
//       style={{ flex: 1 }}
//       type={RNCamera.Constants.Type.back}
//       androidCameraPermissionOptions={{
//         title: "Permission to use camera",
//         message: "We need your permission to use your camera",
//         buttonPositive: "Ok",
//         buttonNegative: "Cancel",
//       }}
//     />
//   );
// }
