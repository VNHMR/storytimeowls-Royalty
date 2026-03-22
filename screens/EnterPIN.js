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
const EnterPIN = ({ route, navigation }) => {
  const { childData } = route.params;
  var { mailData } = route.params;
  var [PIN, setPIN] = useState("");

  var validatePIN = async (mailData) => {
    Keyboard.dismiss();
    try {
      var responseGetPin = await coreService.getPIN(
        mailData.ReceiverEmail,
        PIN
      );
      if (responseGetPin.status === 200) {
        console.log(mailData.ResetType);
        if (mailData.ResetType === "Password") {
          navigation.navigate("EnterNewPassword", {
            email: mailData.ReceiverEmail,
          });
        } else if (mailData.ResetType === "FamilyPIN") {
          navigation.navigate("EnterNewFamilyPIN", {
            email: mailData.ReceiverEmail,
            childData: childData,
          });
        }
      }
    } catch (error) {
      common.showAlertMsg("ERROR", error.message, "warning", 3000);
    }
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
      }
    } catch (error) {
      // if (error.responseResetPassword.status != 200) {
      common.showAlertMsg("ERROR", error.message, "warning", 3000);
      // console.log("Error in sendInvitation()   ", error);
      // }
    }
  };
  return (
    <ScrollView
    style={
      ([styles.container],
      { width: W, height: H, backgroundColor: COLORS.black, bounces: true })
    }
    keyboardShouldPersistTaps="handled"
  >
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      enabled={true}
      behavior="padding"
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
            marginLeft: 17 * em,
            marginTop: 29 * hm,
            // tintColor: COLORS.white,
          }}
        />
      </TouchableOpacity>
      <View style={[styles.containerRow]}>
        <Image
          source={icons.email_icon}
          resizeMode="contain"
          style={{
            width: 100 * em,
            height: 200 * hm,
            alignItems: "center",
          }}
        />
        <Text
          style={{
            fontSize: SIZES.h3,
            color: COLORS.white,
            width: 250 * em,
            textAlign: "center",
          }}
        >
          Enter the 4 digit code we sent you via email to continue
        </Text>
        <TextInput
          defaultValue={PIN}
          style={styles.textInput}
          placeholder="PIN"
          placeholderTextColor={COLORS.lightGray4}
          disableFullscreenUI={true}
          keyboardAppearance="dark" // for IOS only
          maxLength={4}
          keyboardType="number-pad"
          returnKeyType="done"
          onChangeText={(value) => {
            setPIN(value);
          }}
        />
        <View style={[styles.containerCol]}>
          <TouchableOpacity
            style={[
              styles.button,
              { marginRight: 4 * em, backgroundColor: COLORS.lightGreen },
            ]}
            onPress={() => {
              validatePIN(mailData);
            }}
          >
            <Text style={styles.text}>Submit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: COLORS.royalBlue }]}
            onPress={() => {
              sendMail(mailData);
            }}
          >
            <Text style={styles.text}>Resend OTP</Text>
          </TouchableOpacity>
        </View>
      </View>
      </KeyboardAvoidingView>
      </ScrollView>
  );
};

export default EnterPIN;

const styles = StyleSheet.create({
  container: {
    height: H,
    flex: 1,
    backgroundColor: COLORS.black,
  },
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    // alignSelf: 'center',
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
    //backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    // marginLeft: 30 * em,
    marginTop: 20 * hm,
    width: 140 * em,
    borderRadius: SIZES.radiusLow,
    // marginBottom:0
    // alignSelf: 'center'
  },
  containerRow: {
    flex: 1,
    // backgroundColor:'red',
    justifyContent: "center",
    alignItems: "center",
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    // height: 250 * hm,
    // margin: 20 * em
  },
});
