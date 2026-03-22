import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  Alert,
  Touchable,
  Keyboard,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  ScrollView,
} from "react-native";
import coreService from "../services/coreService";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
import styling from "../constants/styling";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import { showMessage, hideMessage } from "react-native-flash-message";
import RNFS from "react-native-fs";
import FlashMessage from "react-native-flash-message";
import config from "../config.json";
import common from "../services/common";
import usePasswordToggle from "../components/hooks/usePasswordToggle";

//const token=null;
const Login = ({ route, navigation }) => {
  var [resolution, setResolution] = useState();
  var [loginState, setLoginState] = React.useState(false);
  // const [loaderVisible, setLoaderVisible] = React.useState(false);
  const [showErrorEmail, setShowErrorEmail] = React.useState(false);
  const [showErrorPwd, setShowErrorPwd] = React.useState(false);
  const [loggedUser, setLoggedUser] = React.useState([]);
  const [userData, setUserData] = React.useState([]);
  //var [adminView, setAdminView] = useState(false);
  var [childItem, setChildItem] = useState([]);
  var [familyAdmin, setFamilyAdmin] = useState([]);
  var [familyDetails, setFamilyDetails] = useState([]);
  var [readerList, setReaderList] = useState([]);
  var [familyList, setFamilyList] = useState([]);
  const [credential, setCredential] = React.useState({
    // TODO remove all user before production build.
    // Email: "hearmereadllc@gmail.com",
    // Password: "Hear123!",

    Email: "", // "Hmrtesting0000@gmail.com", // "hmrtesting19@gmail.com",
    Password: "", // "@Kd1049@",
  });
  const [inputType, icon] = usePasswordToggle();

  var loggedUserPro = [];
  // Page Load
  useEffect(() => {
    async function fetchData() {
      var loggedUserPre = await common.getAsyncVal("LoggedUser");
      if (loggedUserPre) {
        setLoginState(true);
      }

      setResolution(await common.getAsyncVal("RESOLUTION"));
    }
    fetchData();
  }, []);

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
      await cleanStorage();
      //await navigation.navigate("Home");
    } catch (err) {
      console.log("Error-", err);
    }
  };

  async function goToParentHome(seconds) {
    console.log("SET TIMEOUT TRIGGERED");
    setTimeout(async () => {
      navigation.navigate("ParentHome", { defaultHeader: 1 });
    }, seconds * 1000);
  }

  const submitLogin = async (credential) => {
    //setLoginState(true);
    // setLoaderVisible(true);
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
              //SET LOGGED USER
              common.setAsyncVal("LoggedUser", res.data);
              common.setAsyncVal("LoggedUserData", resUserData.data[0]);
              if (
                familyAdmin &&
                familyAdmin.FamilyAdminID == resUserData.data[0].UserID
              ) {
                if (familyDetails.length > 1) {
                  if (readerList.length > 1 && childItem.length > 0) {
                    // (msg, desc, type, time, width, radius, align, height, font)
                    await common.showCustomMessage(
                      "Login",
                      "You are Logged-in.",
                      "success",
                      3000,
                      300,
                      50,
                      "center",
                      100,
                      12
                    );
                  } else if (readerList.length <= 1 && childItem.length >= 0) {
                    if (resolution <= "1280X800") {
                      await common.showAlertMsg(
                        "Login",
                        "You are logged in. Go to Family Details, then invite family and friends as guest readers",
                        "success",
                        3000
                      );
                    } else {
                      await common.showCustomMessage(
                        "Login",
                        "You are logged in. Go to Family Details, then invite family and friends as guest readers",
                        "success",
                        3000,
                        400,
                        50,
                        "center",
                        100,
                        12
                      );
                    }
                  } else if (readerList.length > 1 && childItem.length == 0) {
                    if (resolution <= "1280X800") {
                      await common.showAlertMsg(
                        "Login",
                        "You are logged in. Go to Family Details, then register children.",
                        "success",
                        3000
                      );
                    } else {
                      await common.showCustomMessage(
                        "Login",
                        "You are logged in. Go to Family Details, then register children.",
                        "success",
                        3000,
                        400,
                        50,
                        "center",
                        100,
                        12
                      );
                    }
                  }
                } else {
                  if (resolution <= "1280X800") {
                    await common.showAlertMsg(
                      "Login",
                      "You are logged in.  Go to Family Details, register children, then invite family and friends as guest readers.",
                      "success",
                      3000
                    );
                  } else {
                    await common.showCustomMessage(
                      "Login",
                      "You are logged in.  Go to Family Details, register children, then invite family and friends as guest readers.",
                      "success",
                      3000,
                      400,
                      50,
                      "center",
                      100,
                      12
                    );
                  }
                }
              } else {
                await common.showAlertMsg(
                  "Login",
                  "You are Logged-in. Please setup your own family.",
                  "success",
                  3000
                );
                // await common.showCustomMessage(
                //   "Login",
                //   "You are Logged-in. Please setup your own family.",
                //   "success",
                //   3000,
                //   400,
                //   50,
                //   "center",
                //   100,
                //   12
                // );
              }
              // await common.showAlertMsg(
              //     "Login",
              //     "You are Logged-in",
              //     "success",
              //     3000
              //   );
              await cleanStorage();
              await goToParentHome(4);
              // await setTimeout(async() => {
              //     navigation.navigate("ParentHome",{defaultHeader: 1});
              //   }, 3000);
            })
            .catch(async (err) => {
              console.log("LOGIN PROBLEM 1 - ", err);
              common.showAlertMsg(
                "Not Validated",
                "Some error occurred during login, contact support",
                "warning",
                3000
              );
              common.callWriteLog(err, "LOGIN PROBLEM 1");
              await logout();
            });
        })
        .catch((err) => {
          if (err.response.status == 412) {
            common.showAlertMsg(
              "Not validated",
              "Please verify Yourself with us",
              "warning",
              3000
            );
            navigation.navigate("EnterVerificationCode", {
              email: credential.Email,
            });
            // console.log("Error in sendInvitation()   ", error);
          }
          // common.showAlertMsg(
          //   "Not Validated",
          //   "Some error occurred during login, contact support",
          //   "warning",
          //   3000
          // );
          console.log("LOGIN PROBLEM 2- ", err);
          common.callWriteLog(err, "LOGIN PROBLEM 2");
          logout();
        });
    } catch (error) {
      console.log("LOGIN PROBLEM 3 - ", error);
      setLoginState(false);
      common.callWriteLog(error, "LOGIN PROBLEM 3");
      common.showAlertMsg(
        "Not Validated",
        "Some error occurred during login, contact support",
        "warning",
        3000
      );
      logout();
    }
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      await coreService.getFamilyDetails(Token, FamilyID).then((res) => {
        common.setAsyncVal("CompleteFamilyDetail", res.data);
        const filteredFamily = res.data.filter((obj) => obj.IsACTIVE == 1);
        familyDetails = res.data;
        setFamilyDetails(res.data);
        common.setAsyncVal("FamilyDetails", filteredFamily);

        const childItems = res.data.filter(
          (familyDetails) =>
            familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
        );
        common.setAsyncVal("ChildrenData", childItems);
        childItem = childItems;
        setChildItem(childItems);

        const readers = res.data.filter(
          (familyDetails) =>
            familyDetails.IsChildren == 0 && familyDetails.IsACTIVE == 1
        );
        readerList = readers;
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
        familyAdmin = res.data[0];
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

  const getFamiliesList = async (Token, UserID) => {
    try {
      await coreService.getFamilyList(Token, UserID).then((res) => {
        familyList = res.data;
        setFamilyList(res.data);
        common.setAsyncVal("FamilyConnections", res.data);
      });
    } catch (err) {
      console.log("ERROR LOGIN - getFamiliesList :  " + err);
      common.callWriteLog(err, "LOGIN - getFamiliesList");
    }
  };

  // TODO: Optimize these 2 API calls into single-one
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

  async function validate(credential) {
    console.log("validate credential---   ", credential.Email);
    if (!credential.Email) {
      // setShowError({showError:"Required"});
      setShowErrorEmail(true);
      common.showAlertMsg("NO EMAIL", "Enter Email", "danger", 2000);
      //console.log(showError);
    }
    // else{
    //   setShowErrorEmail(false);
    // }
    else if (!credential.Password) {
      setShowErrorEmail(false);
      setShowErrorPwd(true);
      common.showAlertMsg("NO PASSWORD", "Enter Password", "danger", 2000);
    }
    // else{
    //   setShowErrorPwd(false);
    // }
    else {
      setShowErrorEmail(false);
      setShowErrorPwd(false);
      await common.setAsyncVal("SubscriptionCartData", []);
      submitLogin(credential);
    }
    // if (!validateEmail(userData.Email)) {
    //   createAlertHandler("emailError");
    // } else if (!validatePass(userData.Password)) {
    //   createAlertHandler("passwordError");
    // }
  }

  // var logout = async () => {
  //   await AsyncStorage.clear();
  //   setLoginState(false);
  //   var loggedUserPost = JSON.parse(await common.getAsyncVal("LoggedUser"));
  //   console.log("Is User Logged-in ---   ", loggedUserPost);
  //   //alert("You are Logged-out");
  //   // Alert.alert("Logout", "SUCCESS: Logged out.", [{ text: "Ok" }], {
  //   //   cancelable: true,
  //   // });

  //   showMessage({
  //     message: "Logout",
  //     description: "Logged out.",
  //     type: "success",
  //     autoHide: "true",
  //     duration: 1000,
  //     position: "center"
  //   });

  //   //TODO : Change above to
  //   //setItem("LoggedUser", JSON.stringify(loginResponse.data));
  // };

  const refPWD = React.useRef();

  function loginFields() {
    return (
      <View style={{ marginTop: 20 * hm }}>
        <TextInput
          style={styles.textInput}
          placeholder="E-mail"
          placeholderTextColor={COLORS.lightGray4}
          disableFullscreenUI={true}
          keyboardAppearance="dark" // for IOS only
          maxLength={145}
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => {
            refPWD.current.focus();
          }}
          onChangeText={(value) =>
            setCredential({ ...credential, Email: value })
          }
        />
        {showErrorEmail ? (
          <Text style={{ color: COLORS.primary, marginLeft: 16 * em }}>
            *Required
          </Text>
        ) : null}
        <View style={{ marginTop: 20 * hm }}>
          <TextInput
            ref={refPWD}
            style={styles.textInput}
            textContentType="password"
            secureTextEntry={inputType}
            disableFullscreenUI={true}
            keyboardAppearance="dark" // for IOS only
            placeholder="Password"
            placeholderTextColor={COLORS.lightGray4}
            keyboardType="default"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              validate(credential);
            }}
            returnKeyLabel="Login"
            returnKeyType="done"
            onChangeText={(value) =>
              setCredential({ ...credential, Password: value })
            }
          />
          <TouchableOpacity
            style={{ position: "absolute", marginTop: 25 * hm, right: 13 }}
          >
            {icon}
          </TouchableOpacity>
        </View>
        {showErrorPwd ? (
          <Text style={{ color: COLORS.primary, marginLeft: 16 * em }}>
            *Required
          </Text>
        ) : null}
        <View
          style={{
            alignSelf: "flex-end",
          }}
        >
          <TouchableOpacity
            onPress={(e) => {
              navigation.navigate("ForgotPassword", {
                email: credential.Email,
              });
            }}
          >
            <Text
              style={{
                textAlign: "right",
                fontSize: 17 * em,
                marginTop: 13 * hm,
                color: "#e33843",
              }}
            >
              Forgot Password?
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function loginButtons() {
    return (
      <View>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: COLORS.lightGreen }]}
          onPress={() => {
            validate(credential);
          }}
        >
          <Text style={styles.text}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={
            () => navigation.navigate("Register")
            // navigation.navigate("Wishlist")
          }
        >
          <Text style={[styles.text]}>Register</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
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
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View
            style={
              ([styles.containerRow],
              {
                width: W,
                height: H,
                backgroundColor: COLORS.black,
                justifyContent: "center",
                alignItems: "center",
              })
            }
          >
            <View
              style={([styles.containerRow], { width: W, height: 100 * hm })}
            >
              <TouchableOpacity
                style={{
                  marginLeft: SIZES.padding,
                  width: 70 * em,
                  height: 70 * em,
                }}
                onPress={() => navigation.goBack()}
              >
                <Image
                  source={icons.back_arrow_icon}
                  resizeMode="contain"
                  style={{
                    width: 37 * em,
                    height: 37 * em,
                    marginLeft: 17 * em,
                    marginTop: 20 * hm,
                    // tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>
            </View>
            <View style={[styles.containerRow, { width: W }]}>
              {/*  <View style={[styles.container, { width: W, height:100*hm, backgroundColor:COLORS.primary }]}> */}
              {/* {renderTitle()} */}
              <View style={([styles.containerCol], { width: 250 * em })}>
                <Image
                  source={HMRImg}
                  style={{
                    // marginRight:SIZES.padding3,
                    width: 300 * em,
                    height: 300 * hm,
                    marginLeft: 10 * em,
                    marginTop: 20 * hm,
                    resizeMode: "contain",
                    //  justifyContent: "flex-start",
                    alignSelf: "flex-start",
                  }}
                />
              </View>
              <View style={[styles.containerCol, { width: 300 * em }]}>
                {loginFields()}
              </View>
              <View style={[styles.containerCol, { width: 200 * em }]}>
                {loginButtons()}
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ScrollView>
  );
};

export default Login;

const styles = StyleSheet.create({
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    //  marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: 12 * em,
    fontSize: 16 * em,
  },
  text: {
    marginTop: 25 * hm,
    fontFamily: "Roboto-regular",
    fontSize: 16 * em,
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
    paddingHorizontal: 21 * hm,
    marginLeft: 30 * em,
    marginTop: 20 * hm,
    width: 120 * em,
    borderRadius: SIZES.radiusLow,
    // marginBottom:0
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
    height: 300 * hm,
    margin: 20 * em,
  },
});
