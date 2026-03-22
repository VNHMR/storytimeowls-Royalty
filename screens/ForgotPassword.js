import React from "react";
import { useState, useEffect } from "react";
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
} from "react-native";
import { TextInput } from "react-native-gesture-handler";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, SIZES, icons } from "../constants";
import HMRImg from "../assets/images/Logo_Small.png";
import common from "../services/common";
import coreService from "../services/coreService";
const ForgotPassword = ({ route, navigation }) => {
  const { childData } = route.params;
  const { PIN } = route.params;
  const { pwd } = route.params;
  var [userData, setUserData] = useState([]);
  var { email } = route.params || "";
  var [userMail, setUserMail] = useState(email);
  var [mailData, setMailData] = useState({
    ReceiverEmail: "",
    ResetType: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    setUserData(loggedUserData);
  }

  function setForgotMailData() {
    if (!PIN) {
      (mailData.ReceiverEmail = userMail), (mailData.ResetType = "Password");
    } else {
      (mailData.ReceiverEmail = userMail), (mailData.ResetType = "FamilyPIN");
    }
    // console.log("MAIL DATA--   ",mailData);
  }
  const validate = (check) => {
    var retVal = false;

    if (check.ReceiverEmail === "") {
      console.log("entered if");
      common.showAlertMsg("ERROR", "Enter e-mail", "warning", 3000);
      retVal = true;
    }
    // Added fix for HMR-800 & 802
    else if (
      (PIN || pwd) &&
      check.ReceiverEmail !== "" &&
      check.ReceiverEmail.toLowerCase() !== userData.Email.toLowerCase()
    ) {
      console.log(
        "entered else if-  ",
        check.ReceiverEmail.toLowerCase() +
          "      " +
          userData.Email.toLowerCase()
      );
      common.showAlertMsg(
        "ERROR",
        "Invalid e-mail, Please enter registered e-mail",
        "warning",
        3000
      );
      retVal = true;
    }

    return retVal;
  };
  const sendMail = async (mailData) => {
    try {
      console.log("### MailData", mailData);
      var responseResetPassword = await coreService.sendEmailVerification(
        mailData
      );
      console.log("Response", responseResetPassword.status);

      if (responseResetPassword.status === 200) {
        common.showAlertMsg(
          "Success",
          "A 4 digit pin has been sent to your Email address",
          "success",
          3000
        );
        navigation.navigate("EnterPIN", {
          mailData: mailData,
          childData: childData,
        });
      }
    } catch (error) {
      console.log(error.response.status);
      if (error.response.status == 401) {
        common.showAlertMsg(
          "No such user",
          "Please verify your email before retrying",
          "warning",
          3000
        );
        // console.log("Error in sendInvitation()   ", error);
      }
    }
  };

  return route.params.PIN ? (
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
        <View style={styles.container}>
          <View style={([styles.containerRow], { width: W, height: 80 * hm })}>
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
                  marginLeft: 17 * em,
                  marginTop: 29 * hm,
                  // tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
          </View>
          <View>
            <Image
              source={HMRImg} /*  style={styles.logoTop} */
              style={{
                // marginLeft: SIZES.radius,
                width: 300 * em,
                height: 300 * hm,
                resizeMode: "contain",
                // justifyContent: "center",
                alignSelf: "center",
              }}
            />
            <Text
              style={{
                alignSelf: "center",
                fontSize: SIZES.body4,
                color: COLORS.white,
                width: 200 * em,
                textAlign: "center",
              }}
            >
              Forgot Family PIN?
            </Text>
            <Text
              style={{
                alignSelf: "center",
                fontSize: SIZES.body4,
                color: COLORS.white,
                width: "auto",
                textAlign: "center",
              }}
            >
              No worries! Enter your email and we will send you a PIN reset code
            </Text>
          </View>
          <TextInput
            defaultValue={userMail}
            style={styles.textInput}
            placeholder="E-mail"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardAppearance="dark" // for IOS only
            maxLength={145}
            keyboardType="email-address"
            onChangeText={(value) => {
              setUserMail(value);
              setMailData({ ...mailData, ReceiverEmail: value });
            }}
          />
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              setForgotMailData();
              if (!validate(mailData)) {
                sendMail(mailData);
              }
            }}
          >
            <Text style={styles.text}>Submit</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScrollView>
  ) : (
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
        <View style={styles.container}>
          <View style={([styles.containerRow], { width: W, height: 80 * hm })}>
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
                  marginLeft: 17 * em,
                  marginTop: 29 * hm,
                  // tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
          </View>
          <View>
            <Image
              source={HMRImg} /*  style={styles.logoTop} */
              style={{
                // marginLeft: SIZES.radius,
                width: 300 * em,
                height: 300 * hm,
                resizeMode: "contain",
                // justifyContent: "center",
                alignSelf: "center",
              }}
            />
            <Text
              style={{
                alignSelf: "center",
                fontSize: SIZES.body4,
                color: COLORS.white,
                width: 200 * em,
                textAlign: "center",
              }}
            >
              Forgot Password?
            </Text>
            <Text
              style={{
                alignSelf: "center",
                fontSize: SIZES.body4,
                color: COLORS.white,
                width: "auto",
                textAlign: "center",
              }}
            >
              No worries! Enter your email and we will send you a password reset
              code
            </Text>
          </View>
          <TextInput
            defaultValue={userMail}
            style={styles.textInput}
            placeholder="E-mail"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardAppearance="dark" // for IOS only
            maxLength={145}
            keyboardType="email-address"
            onChangeText={(value) => {
              setUserMail(value);
              setMailData({ ...mailData, ReceiverEmail: value });
            }}
          />
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              setForgotMailData();
              if (!validate(mailData)) {
                sendMail(mailData);
              }
            }}
          >
            <Text style={styles.text}>Submit</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScrollView>
  );
};

export default ForgotPassword;
const styles = StyleSheet.create({
  container: {
    height: H,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.black,
  },
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "600",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.black,
    fontWeight: "900",
  },
  button: {
    height: 90 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    // marginLeft: 30 * em,
    marginTop: 20 * hm,
    width: 120 * em,
    borderRadius: SIZES.radiusLow,
    // marginBottom:0
    alignSelf: "center",
  },
  containerRow: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    width: W,
    height: H,
    margin: 0 * em,
    left: 0 * em,
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 250 * hm,
    margin: 20 * em,
  },
});
