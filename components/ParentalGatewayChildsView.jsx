import React from "react";
import { useEffect, useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Keyboard,
  TextInput,
  ImageBackground,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm } from "../constants/uivar";
import { COLORS, icons, SIZES } from "../constants";
import common from "../services/common";
import { useNavigation, useRoute } from "@react-navigation/native";
import Screen from "./Screen";
import { ScreenHeight } from "react-native-elements/dist/helpers";
import { ScrollView } from "react-native-gesture-handler";
import { Image } from "react-native-elements";
import Strings from "../services/strings";
import { typography } from "../constants/theme/theme";
import Orientation from "react-native-orientation-locker";
import coreService from "../services/coreService";
import { isTablet } from "../utils/responsive";

const ParentalGatewayChildsView = (props) => {
  const navigation = useNavigation();
  const [readCaptcha, setReadCaptcha] = useState(0);
  const [newPlan, setNewPlan] = useState(false);
  const [adminData, setAdminData] = useState([]);
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [exitModalVisible, setExitModalVisible] = useState(props.isVisible);
  const [validationText, setValidationText] = useState("");

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setExitModalVisible(props.isVisible);
  }, [props.isVisible]);

  async function fetchData() {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    const familyAdmin = await coreService.getFamily(loggedUser.token, loggedUserData.FamilyID);
    console.log("familyAdmin--> ", familyAdmin.data[0]);

    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setAdminData(familyAdmin.data[0]);
    setExitModalVisible(props.isVisible);
  }

  const validatePIN = async (readPIN) => {
    if (readPIN) {
      if (readPIN == adminData.PIN) {
        props.ModalClosed();
        const couponOffer = props?.userSelectedOffer;
        setExitModalVisible(false);
        if (!props?.Purchase) {
          props?.onCorrectPIN();
          setValidationText("");
          return;
        }
        if (couponOffer && props?.onPurchaseClick) {
          await props?.onPurchaseClick(props?.selectedData, couponOffer);
        } else {
          await props?.onPurchaseClick(props?.selectedData);
        }
      } else {
        setValidationText("You have entered the wrong code.");
      }
    } else {
      setValidationText("Please enter the PIN");
    }
  };

  return (
    <Modal
      isVisible={exitModalVisible}
      onSwipeComplete={() => {
        setExitModalVisible(!exitModalVisible);
        props.ModalClosed();
      }}
      onBackdropPress={() => {
        setExitModalVisible(!exitModalVisible);
        props.ModalClosed();
      }}
      animationIn="slideInRight"
      animationOut="slideOutRight"
      style={{
        margin: 0,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View style={styles.rightMenuView}>
        <ImageBackground
          source={icons.signup_background}
          resizeMode="cover"
          style={styles.bg_img}
          imageStyle={{
            transform: [{ scale: 1.5 }],
          }}
        >
          {/* White overlay moved before ScrollView to not interfere with touch events */}
          <View style={styles.white_overlay} />
          <KeyboardAvoidingView
            style={styles.keyboardAvoidingView}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
          >
            <ScrollView
              style={styles.scrollContent}
              contentContainerStyle={{ flexGrow: 1 }}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              bounces={true}
            >
              <View style={!isLandscape ? styles.body : styles.body_landscape}>
                <View>
                  <View style={styles.header_container}>
                    <View style={styles.img_container}>
                      <Image source={icons.lock_icon} style={styles.img} />
                    </View>
                    <Text style={styles.title}>
                      {Strings.parentalGateway.title}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.label}>
                      {Strings.parentalGateway.input}
                    </Text>
                    <TextInput
                      style={styles.textInput}
                      textContentType="oneTimeCode"
                      placeholder="Type Code"
                      disableFullscreenUI={true}
                      placeholderTextColor={COLORS.lightGray4}
                      maxLength={8}
                      keyboardType="numeric"
                      returnKeyType="done"
                      onChangeText={(value) => {
                        setReadCaptcha(String(value));
                        setValidationText("");
                        if (String(adminData.PIN).length == value.length)
                          Keyboard.dismiss();
                      }}
                    />
                    {validationText && (
                      <Text style={[styles.error]}>{validationText}</Text>
                    )}
                  </View>
                </View>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    activeOpacity={0.9}
                    onPress={() => {
                      setExitModalVisible(false);
                      setValidationText("");
                      props.ModalClosed();
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.okBtn}
                    activeOpacity={0.9}
                    onPress={() => {
                      validatePIN(readCaptcha);
                    }}
                  >
                    <Text style={styles.okButtonText}>OK</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.forgotCodeContainer}
                  onPress={() => {
                    setExitModalVisible(false);
                    props.ModalClosed();
                    Orientation.unlockAllOrientations()
                    navigation.navigate("ForgotParentalPin", { childDetails: props?.childDetails, orientationLock:true });
                  }}
                >
                  <Text style={styles.forgotCodeText}>Forgot code?</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </ImageBackground>
      </View>
    </Modal>
  );
};

export default ParentalGatewayChildsView;

const styles = StyleSheet.create({
  // Exit Modal style
  exitModalView: {
    margin: 20,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 2,
  },
  header_container: {
    display: "flex",
    alignItems: "center",
    marginTop: 35,
  },
  label: {
    fontSize: 16,
    marginTop: 20,
    color: COLORS.black,
    fontFamily: typography.fontFamily.bold,
  },
  text: {
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 32,
    marginTop: 20,
    color: COLORS.black,
  },
  body: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    gap: isTablet() ? 20 : 0,
    justifyContent: isTablet() ? "center" : "space-between",
  },
  body_landscape: {
    display: "flex",
    width: "60%",
    alignSelf: "center",
    flexDirection: "column",
    flexGrow: 1,
    gap: isTablet() ? 20 : 0,
    justifyContent: isTablet() ? "center" : "space-between",
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  img_container: {
    height: 82,
    width: 82,
    borderRadius: 82,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  img: {
    height: 44,
    width: 35,
  },
  scrollContent: {
    flexGrow: 1,
    width: "100%",
    padding: 16,
  },
  keyboardAvoidingView: {
    flex: 1,
    zIndex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  exitModalItem: {
    paddingVertical: 16 * hm,
    backgroundColor: COLORS.lightGray,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    padding: SIZES.padding,
    flexDirection: "row",
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  vwSearch: {
    flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.radius,
  },
  icSearch: {
    alignSelf: "center",
    justifyContent: "center",
    height: 25,
    width: 25,
    backgroundColor: COLORS.black,
  },
  forgot_button: {
    marginRight: 12 * em,
    color: COLORS.lightorange,
    alignSelf: "flex-end",
  },
  textInput: {
    height: 56,
    width: "100%",
    backgroundColor: COLORS.white,
    textAlign: "left",
    fontFamily: typography.fontFamilySecondary.regular,
    marginTop: 10,
    borderRadius: SIZES.radius,
    padding: 16,
  },
  // MODAL STYLE
  modalText: {
    alignSelf: "center",
    fontWeight: "bold",
    fontSize: 32,
    color: COLORS.black,
  },
  modalItem: {
    width: 220 * em,
    backgroundColor: "#0600d7",
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderWidth: 1 * em,
    borderRadius: 8 * em,
    height: 110 * hm,
  },
  centeredView: {
    flex: 1,
    justifyContent: "flex-start",
    alignSelf: "center",
    alignItems: "center",
    marginTop: SIZES.paddingLow,
    marginEnd: SIZES.padding3,
  },

  rightMenuView: {
    height: "90%",
    width: "90%",
    backgroundColor: "white",
    borderRadius: 20,
    overflow: "hidden",
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  modalView: {
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 11,
    backgroundColor: COLORS.black,
    borderRadius: 0,
    paddingRight: 11,
    paddingLeft: 11,
    paddingTop: 11,
    paddingBottom: 11,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 2,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginVertical: 8,
  },
  cancelBtn: {
    flex: 1,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(56, 171, 254, 1)",
    backgroundColor: "transparent",
  },
  okBtn: {
    flex: 1,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "rgba(56, 171, 254, 1)",
  },
  cancelButtonText: {
    color: "rgba(56, 171, 254, 1)",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  okButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  forgotCodeContainer: {
    alignItems: "center",
    marginTop: 0,
    marginBottom: 40,
  },
  forgotCodeText: {
    color: "rgba(102, 103, 104, 1)",
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
    textDecorationLine: "underline",
  },
  error: {
    color: COLORS.textError,
    fontSize: 13,
    fontWeight: 500,
    marginTop: 5,
  },
});
