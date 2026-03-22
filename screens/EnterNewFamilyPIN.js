import React from "react";
import { useState, useEffect } from "react";
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  KeyboardAvoidingView,
} from "react-native";
import { TextInput } from "react-native-gesture-handler";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, SIZES, icons } from "../constants";
import HMRImg from "../assets/images/Logo_Small.png";
import common from "../services/common";
import coreService from "../services/coreService";
import usePasswordToggle from "../components/hooks/usePasswordToggle";

const EnterNewFamilyPIN = ({ route, navigation }) => {
  const { childData } = route.params;
  var { email } = route.params;
  var { changePasswordScreen } = route.params;
  const [inputType, icon] = usePasswordToggle();
  const [inputTypeOnConfirm, iconOnConfirm] = usePasswordToggle();
  var [password, setPassword] = useState("");
  var [confirmPassword, setConfirmPassword] = useState("");

  var [familyAdmin, setFamilyAdmin] = useState([]);
  const isSixDigitsNumber = (number) => {
    // Convert the number to a string to check its length
    const numberStr = number.toString();

    // Check if the string has exactly 6 characters and if it is composed of digits
    return /^\d{6}$/.test(numberStr);
  };

  const getFamilyAdmin = async (Token, FamilyID) => {
    try {
      await coreService.getFamily(Token, FamilyID).then((res) => {
        familyAdmin = res.data[0];
        setFamilyAdmin(res.data[0]);
        common.setAsyncVal("FamilyAdminData", res.data[0]);
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "LOGIN - getFamilyAdmin");
    }
  };

  const validatePassword = () => {
    var retVal = false;

    if (password === confirmPassword) {
      retVal = true;
    }
    return retVal;
  };

  const changePassword = async (Email, Password) => {
    try {
      console.log(Email, Password);
      var responseResetPassword = await coreService.resetFamilyPIN(
        Email,
        Password
      );
      var loggedUser = await common.getAsyncVal("LoggedUser");
      const token = loggedUser.token;
      getFamilyAdmin(token, responseResetPassword.data.familyID);

      if (responseResetPassword.status === 200) {
        common.showAlertMsg(
          "Success",
          "Your PIN Was Updated Successfully",
          "success",
          3000
        );

        childData
          ? navigation.navigate("ChildrenHome", {
              childData: childData,
              AvatarID: childData.AvatarID,
            })
          : navigation.navigate("ParentHome");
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
              // tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity>
        <View style={[styles.containerRow]}>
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
          <View>
            <TextInput
              secureTextEntry={inputType}
              defaultValue={password}
              style={styles.textInput}
              placeholder="New Family PIN"
              placeholderTextColor={COLORS.lightGray4}
              disableFullscreenUI={true}
              keyboardAppearance="dark" // for IOS only
              maxLength={6}
              keyboardType="numeric"
              returnKeyType="done"
              onChangeText={(value) => {
                setPassword(value);
              }}
            />
            <TouchableOpacity
              style={{ position: "absolute", top: 23, right: 13 }}
            >
              {icon}
            </TouchableOpacity>
          </View>
          <View>
            <TextInput
              defaultValue={confirmPassword}
              secureTextEntry={inputTypeOnConfirm}
              style={styles.textInput}
              placeholder="Confirm New Family PIN"
              placeholderTextColor={COLORS.lightGray4}
              disableFullscreenUI={true}
              keyboardAppearance="dark" // for IOS only
              maxLength={6}
              keyboardType="numeric"
              returnKeyType="done"
              onChangeText={(value) => {
                setConfirmPassword(value);
              }}
            />
            <TouchableOpacity
              style={{ position: "absolute", top: 23, right: 13 }}
            >
              {iconOnConfirm}
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.button}
            onPress={async () => {
              if (validatePassword()) {
                if (isSixDigitsNumber(password)) {
                  changePassword(email, password);
                } else {
                  common.showAlertMsg(
                    "ERROR",
                    "Enter a six digit code",
                    "warning",
                    3000
                  );
                }
              } else {
                common.showAlertMsg(
                  "ERROR",
                  "Both Fileds Should have the same value",
                  "warning",
                  3000
                );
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

export default EnterNewFamilyPIN;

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
    flex: 1,
    // backgroundColor:'red',
    justifyContent: "center",
    alignItems: "center",
  },
});
