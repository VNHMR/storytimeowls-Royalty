import React from "react";
import { useEffect, useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Keyboard,
  TextInput,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm } from "../constants/uivar";
import { COLORS, SIZES } from "../constants";
import common from "../services/common";
import { useNavigation } from "@react-navigation/native";

const FamilyPINModal = (props) => {
  const navigation = useNavigation();
  const [readCaptcha, setReadCaptcha] = useState(0);
  const [newPlan, setNewPlan] = useState(false);
  const [adminData, setAdminData] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [exitModalVisible, setExitModalVisible] = useState(props.isVisible);
  var [validationText, setValidationText] = useState("Enter Family PIN");
  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    const familyAdmin = await common.getAsyncVal("FamilyAdminData");

    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setAdminData(familyAdmin);
    setExitModalVisible(props.isVisible);
  }

  const validatePIN = async (readPIN) => {
    console.log("Captcha- ", adminData.PIN);
    if (readPIN) {
      readPIN == adminData.PIN
        ? (setExitModalVisible(false),
          props.ModalClosed(),
          props.onCorrectPIN()) // savePurchasedSubscription(selectedCartItems[0]))
        : setValidationText("ERROR: Wrong PIN!");
    } else {
      setValidationText("ERROR: Missing PIN!");
    }
  };

  return (
    <Modal
      isVisible={exitModalVisible}
      onSwipeComplete={() => {
        setExitModalVisible(!exitModalVisible);
        props.ModalClosed();
      }}
      swipeDirection="right"
      onBackdropPress={() => {
        setExitModalVisible(!exitModalVisible);
        props.ModalClosed();
      }}
      animationIn="slideInRight"
      animationOut="slideOutRight"
      // backgroundColor="gray"
      style={{
        position: "absolute",
        marginTop: 0,
        marginRight: 0,
        marginBottom: 0,
        color: "white",
        borderColor: "white",
        border: 2 * em,
        right: 0,
      }}
    >
      <View style={styles.rightMenuView}>
        <View style={styles.exitModalView}>
          <View>
            <Text
              //placeholder="Story Line"
              style={[
                styles.modalText,
                {
                  fontSize: SIZES.body3,
                  color: COLORS.white,
                  fontSize: 24,
                  color: "#e33843",
                  paddingBottom: 10 * hm,
                },
              ]}
            >
              {validationText}
            </Text>
          </View>
          <View style={styles.exitModalItem}>
            <TextInput
              style={styles.textInput}
              placeholder="PIN"
              // editable={false}
              textContentType="oneTimeCode"
              disableFullscreenUI={true}
              placeholderTextColor={COLORS.lightGray4}
              maxLength={8}
              keyboardType="numeric"
              returnKeyType="done"
              onChangeText={(value) => {
                setReadCaptcha(String(value));
                if (String(adminData.PIN).length == value.length)
                  Keyboard.dismiss();
              }}
            />
          </View>
          <View style={[styles.modalItem, { backgroundColor: "#3933ff" }]}>
            <TouchableOpacity
              style={[
                styles.button,
                {
                  width: "100%",
                  alignItems: "center",
                  marginTop: 13 * hm,
                },
              ]}
              onPress={() => {
                validatePIN(readCaptcha);
              }}
            >
              <Text style={[styles.modalText, { fontSize: 16 * em }]}>OK</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.modalItem, { backgroundColor: "#e33843" }]}>
            <TouchableOpacity
              style={[
                styles.button,
                {
                  width: "100%",
                  alignItems: "center",
                  marginTop: 13 * hm,
                },
              ]}
              onPress={() => {
                setExitModalVisible(!exitModalVisible);
                props.ModalClosed();
              }}
            >
              <Text style={[styles.modalText, { fontSize: 16 * em }]}>
                CANCEL
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={() => {
              setExitModalVisible(!exitModalVisible);
              props.ModalClosed();
              navigation.navigate("ForgotPassword", {
                PIN: true,
              });
            }}
          >
            <Text style={styles.forgot_button}>Forgot PIN?</Text>
          </TouchableOpacity>
          <View style={[{ opacity: 1, height: 80 * hm }]} />
        </View>
      </View>
    </Modal>
  );
};

export default FamilyPINModal;

const styles = StyleSheet.create({
  // Exit Modal style
  exitModalView: {
    margin: 20,
    // backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
    // alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 2,
  },

  exitModalItem: {
    paddingVertical: 16 * hm,
    backgroundColor: COLORS.lightGray,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    padding: SIZES.padding,
    flexDirection: "row",
    // justifyContent:"space-around",
    //padding:4,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderBottomWidth: 1,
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
    // marginLeft:2,
    // height: 35*hm,
    // width: 19*em,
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
    height: 90 * hm,
    width: 150 * em,
    marginTop: 20 * hm,
    marginRight: 16 * em,
    marginLeft: 16 * em,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    fontSize: 25,
    color: "#0600d7",
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  // MODAL STYLE
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    //paddingVertical: 2 * hm,
    fontWeight: "bold",
    fontSize: 17 * em,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
    alignItems: "center",
  },
  modalItem: {
    width: 220 * em,
    backgroundColor: "#0600d7", //#3933ff - Another color choice we have
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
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
    flex: 1,
    justifyContent: "flex-end",
    alignSelf: "flex-end",
    alignItems: "center",
    marginTop: 0,
    marginEnd: 0,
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
    // alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 2,
  },
});
