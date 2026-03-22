import React from "react";
import { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { TextInput } from "react-native-gesture-handler";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, SIZES, icons } from "../constants";
import HMRImg from "../assets/images/Logo_Small.png";
import common from "../services/common";
import coreService from "../services/coreService";
const ChangePassword = ({ route }) => {
  const [oldPassword, setOldPassword] = useState();
  const [newPassword, setNewPassword] = useState();
  var [email, setEmail] = useState("");
  const [token, setToken] = useState();
  const navigation = useNavigation();

  useEffect(() => {
    async function fetchData() {
      var name;
      var loggedUser = await common.getAsyncVal("LoggedUser");
      setToken(loggedUser.token);
      // token = loggedUser.token;
      var loggedUserData = await common.getAsyncVal("LoggedUserData");

      setEmail(loggedUserData.Email);
    }
    fetchData();
  }, []);
  const validatePassword = async (email, oldPassword, token) => {
    try {
      const response = await coreService.validatePassword(
        email,
        oldPassword,
        token
      );
      if (response.status === 200) {
        common.showAlertMsg(
          "Verified",
          "You can now change your password",
          "success",
          3000
        );
        navigation.navigate("EnterNewPassword", {
          email: email,
          changePasswordScreen: true,
        });
      }
    } catch (error) {
      console.log(error);
      common.showAlertMsg(
        "Error",
        "Please enter correct password",
        "danger",
        3000
      );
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
              width: 200 * em,
              textAlign: "center",
            }}
          >
            Enter Old Password
          </Text>
          <TextInput
            defaultValue={oldPassword}
            style={styles.textInput}
            placeholder="Old Password"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardAppearance="dark" // for IOS only
            secureTextEntry={true}
            keyboardType="default"
            onChangeText={(value) => {
              setOldPassword(value);
            }}
          />
          <TouchableOpacity
            onPress={(e) => {
              navigation.navigate("ForgotPassword", {
                pwd: true,
                email: null,
              });
            }}
          >
            <Text
              style={{
                marginTop: 2,
                marginLeft: 130 * em,
                textAlign: "right",
                color: COLORS.white,
              }}
            >
              Forgot Password?
            </Text>
          </TouchableOpacity>
          <View style={[styles.containerCol]}>
            <TouchableOpacity
              style={[
                styles.button,
                { marginLeft: 60 * em, backgroundColor: COLORS.lightGreen },
              ]}
              onPress={() => {
                validatePassword(email, oldPassword, token);
              }}
            >
              <Text style={styles.text}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScrollView>
  );
};

export default ChangePassword;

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
    width: 120 * em,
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
