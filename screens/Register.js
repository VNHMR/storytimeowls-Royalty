import React from "react";
import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Keyboard,
  Switch,
  FiLogIn,
  Image,
  Button,
  ScrollView,
  Dimensions,
  Linking,
  KeyboardAvoidingView,
} from "react-native";
import coreService from "../services/coreService";
import common from "../services/common";
//import { NotificationManager } from "react-notifications";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
//import ToggleSwitch from 'toggle-switch-react-native';
// import DropDownPicker from 'react-native-dropdown-picker';
import { Picker } from "@react-native-picker/picker";
import usePasswordToggle from "../components/hooks/usePasswordToggle";
import CheckBox from "@react-native-community/checkbox";
import ParentalControlMathChallengeModal from "./ParentalControlMathChallengeModal";
const Register = ({ route, navigation }) => {
  var [conPwd, setConPwd] = useState("");
  const [isTermsChecked, setIsTermsChecked] = useState(false);
  var [inviteCode, setInviteCode] = useState("");
  // var [familyID, setFamilyID]=useState("");
  // const [regUserData, setRegUserData] = useState([]);
  const [inputType, icon] = usePasswordToggle();
  const [inputTypeOnConfirm, iconOnConfirm] = usePasswordToggle();
  var [opeStatus, setOpeStatus] = useState(0);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  // const [isVerified, setIsVerified] = useState(0);
  var isVerified = 0;
  var [mailData, setMailData] = useState({
    ResetType: "Verification",
    ReceiverEmail: "",
  });
  const [userData, setUserData] = useState({
    Email: "",
    Password: "",
    FullName: "",
    FamilyID: "",
    isActive: 1,
    isReader: 1,
    isChildren: 0,
    DOB: "",
    Mobile: "",
    UserAge: "",
    AvatarID: "",
    UserSubscriptionID: "",
    UserTypeID: "",
  });
  const [familyData, setFamilyData] = useState({
    InvitationID: "",
    FamilyName: "",
    PIN: "",
  });
  const refEmail = useRef();
  const refMob = useRef();
  const refPWD = useRef();
  const refConPWD = useRef();
  const refAge = useRef();
  const refCode = useRef();
  const refFName = useRef();
  const refPIN = useRef();
  var userT = [];
  const [userTypeArray, setUserTypeArray] = useState([]);
  const [selectedValue, setSelectedValue] = useState("none");
  const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

  const validatePass = (value) => {
    let pass =
      /^(?=.*[A-Za-z0-9\d!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~])(?=.*[A-Z])(?=.*\d)(?=.*[!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~])[A-Za-z0-9\d!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~]{6,}$/;
    return pass.test(value);
  };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{1,40}( [a-zA-Z ']{3,40})+$/;
    return name.test(value);
  };

  const validateContact = (value) => {
    let no = /^[0-9]\d{9}$/;
    return no.test(value);
  };

  const validatePIN = (value) => {
    let pin = /^[0-9]\d{5}$/;
    console.log("PIN Valid   ", value.length);
    return pin.test(value);
  };

  const validateAge = (age) => {
    if (age == "") {
      return false;
    } else if (age >= 1 && age <= 100) {
      return true;
    } else {
      return false;
    }
  };

  const createAlertHandler = (type) => {
    switch (type) {
      case "success":
        common.showAlertMsg(
          "Success",
          "User Created successfully. Please Login to Continue",
          "success",
          2500
        );
        break;
      case "unauthorized":
        common.showAlertMsg(
          "ERROR",
          "Sorry... You are not authorized",
          "danger",
          2500
        );
        break;
      case "error":
        common.showAlertMsg("ERROR", "Something went wrong", "danger", 3000);
        break;
      case "userExists":
        common.showAlertMsg(
          "ERROR",
          "User with that Email already exists",
          "danger",
          3000
        );
        break;
      case "emailMismatchError":
        common.showAlertMsg(
          "Warning",
          "Email mismatch! Please enter the same Email where you have received the Invite code",
          "warning",
          4000
        );
        break;
      case "emailErrorEmpty":
        common.showAlertMsg("Warning", "Please Enter Email", "warning", 3000);
        break;
      case "emailError":
        common.showAlertMsg(
          "Warning",
          "Invalid Email: Please Enter Correct Email",
          "warning",
          3000
        );
        break;
      case "passwordErrorEmpty":
        common.showAlertMsg(
          "Warning",
          "Please Enter Password",
          "warning",
          3000
        );
        break;
      case "passwordError":
        common.showAlertMsg(
          "Warning",
          "Password does not meet the requirements: Must contain one number, one uppercase letter, one lowercase letter, one special character and at least 6 characters",
          "warning",
          4000
        );
        break;
      case "passwordErrorMismatch":
        common.showAlertMsg("Warning", "Password mismatch", "warning", 3000);
        break;
      case "nameError":
        common.showAlertMsg(
          "Warning",
          "Please Enter Full Name. You can use Text, Apostrophe and Space also",
          "warning",
          3000
        );
        break;
      // case "isActive":
      //   common.showAlertMsg("Warning", "Family Updated Successfully", "warning", 3000 );
      //   alert("isActive must be 0 or 1", "Info", 3000);
      //   break;
      // case "isReader":
      //   common.showAlertMsg("ERROR", "Family Updated Successfully", "warning", 3000 );
      //   alert("isReader must be 0 or 1", "Info", 3000);
      //   break;
      // case "isChildren":
      //   common.showAlertMsg("ERROR", "Family Updated Successfully", "warning", 3000 );
      //   alert("isReader must be 0 or 1", "Info", 3000);
      //   break;
      case "age":
        common.showAlertMsg(
          "Warning",
          "Age must be between 1 to 100",
          "warning",
          3000
        );
        break;
      case "contactError":
        common.showAlertMsg(
          "Warning",
          "Enter Correct Contact Number",
          "warning",
          3000
        );
        break;
      case "PINError":
        common.showAlertMsg(
          "Warning",
          "Please Enter 6 Digit Numeric PIN",
          "warning",
          3000
        );
        break;
    }
  };
  async function exitAppHelper() {
    try {
      if (opeStatus === 1) {
        setExitModalVisible(false);
        Linking.openURL("https://hearmeread.com/TermsOfService.html");
      } else if (opeStatus === 2) {
        setExitModalVisible(false);
        Linking.openURL("https://hearmeread.com/PrivacyPolicy.html");
      } else {
        return null;
        setExitModalVisible(false);
      }
    } catch (error) {
      console.log(error);
    }
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
    setOpeStatus(0);
  }
  const handleTermsLinkPress = () => {
    setOpeStatus(1);
    setExitModalVisible(true);
    //Linking.openURL("http://hearmeread.com/TermsOfService.html");
  };
  const handlePrivacyPolicyLinkPress = () => {
    setOpeStatus(2);
    setExitModalVisible(true);
    //Linking.openURL("https://hearmeread.com/PrivacyPolicy.html");
  };

  useEffect(() => {
    async function fetchData() {
      userT = await common.getAsyncVal("UserType");
      var filteredUserType = userT.filter((obj) => obj.Name !== "Children");
      // console.log("REG USER TYPE ------   ", filteredUserType);
      setUserTypeArray(filteredUserType);
    }
    fetchData();
  }, []);

  function validate(userData, familyData) {
    Keyboard.dismiss();
    if (!validateName(userData.FullName)) {
      createAlertHandler("nameError");
    } else if (!userData.Email) {
      createAlertHandler("emailErrorEmpty");
    } else if (!validateEmail(userData.Email)) {
      createAlertHandler("emailError");
    } else if (!userData.Password) {
      createAlertHandler("passwordErrorEmpty");
    } else if (!validatePass(userData.Password)) {
      createAlertHandler("passwordError");
    } else if (userData.Password !== conPwd) {
      createAlertHandler("passwordErrorMismatch");
    }
    // else if (!validateContact(userData.Mobile)) {
    //   createAlertHandler("contactError");
    // }
    // else if (!validateAge(userData.UserAge)) {
    //   createAlertHandler("age");
    // }
    else {
      if (inviteCode) {
        // if (isTermsChecked) {
        // Register as Member
        //  setIsVerified(1);             // delay in setState
        userData.UserTypeID = "3";
        isVerified = 1;
        setMemberData(inviteCode, isVerified);
        // } else {
        // common.showAlertMsg(
        //   "ERROR",
        //   "Please Accept the Terms And Conditions To Continue",
        //   "warning",
        //   3000
        // );
        // }
      } else if (familyData.FamilyName) {
        if (!validatePIN(familyData.PIN)) {
          createAlertHandler("PINError");
        } else {
          // if (isTermsChecked) {
          // Register as FamilyAdmin
          console.log("Family Admin");
          userData.UserTypeID = "2";
          createUserFamily(userData, familyData, isVerified);
          // } else {
          //   common.showAlertMsg(
          //     "ERROR",
          //     "Please Accept the Terms And Conditions To Continue",
          //     "warning",
          //     3000
          //   );
          // }
        }
      } else {
        common.showAlertMsg(
          "ERROR",
          "Please Enter Invite Code Or Family Display Name And PIN",
          "warning",
          3000
        );
      }
    }
  }

  const createUserFamily = async (userData, familyData, isVerified) => {
    try {
      userData.Email = userData.Email.toLowerCase();
      var response = await coreService.createUserFamily(
        userData,
        familyData,
        isVerified
      );
      if (response.data.success === true) {
        if (userData.UserTypeID == "2") {
          await common.showAlertMsg(
            "Register",
            "A 4 digit pin has been sent to your Email address",
            "success",
            3000
          );
          mailData.ReceiverEmail = userData.Email;
          try {
            //  console.log("### MailData", mailData);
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
              navigation.navigate("EnterPIN", { mailData: mailData });
            }
          } catch (error) {
            common.showAlertMsg("ERROR", error.message, "warning", 3000);
          }
          navigation.navigate("EnterVerificationCode", {
            email: userData.Email,
          });
        } else {
          common.showAlertMsg(
            "Register",
            "User registered successfully as Family Member. Kindly Login for continue",
            "success",
            3000
          );
          navigation.navigate("Login");
        }
      }
    } catch (error) {
      if (error.response.status !== 200) {
        console.log("ERROR", error.response.data);
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  var setMemberData = async (inviteCode, isVerified) => {
    try {
      var filteredFamily;
      await coreService.getAllInviteRecord(inviteCode).then((res) => {
        console.log("getAllInviteRecord - ", res.data);
        if (res.data.length > 1) {
          console.log("getAllInviteRecord IF BLOCK - ", res.data.length);
          filteredFamily = res.data.filter(
            (obj) => obj.InviteCode == inviteCode
          );
        } else {
          filteredFamily = res.data;
          console.log(
            "getAllInviteRecord ELSE BLOCK- ",
            res.data.length + "     " + filteredFamily.length
          );
        }
        if (filteredFamily.length > 0) {
          if (
            userData.Email.toLowerCase() ==
            filteredFamily[0].ReceiverEmail.toLowerCase()
          ) {
            console.log("InvitationID - ", filteredFamily[0]);
            userData.FamilyID = filteredFamily[0].FamilyID;
            familyData.InvitationID = filteredFamily[0].InvitationID;
            console.log("familyData - ", familyData);
            createUserFamily(userData, familyData, isVerified);
          } else {
            console.log("ERROR - Email Mismatch");
            createAlertHandler("emailMismatchError");
          }
        } else {
          console.log("ERROR - Invalid Invite Code");
          common.showAlertMsg(
            "ERROR",
            "Please Enter Valid Invite Code",
            "warning",
            3000
          );
        }
      });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  function imgButton() {
    return (
      <View>
        <Image
          source={HMRImg}
          style={{
            width: 200 * em,
            height: 260 * hm,
            resizeMode: "contain",
          }}
        />
        <TouchableOpacity
          style={[styles.button, { backgroundColor: COLORS.lightGreen }]}
          onPress={() => {
            validate(userData, familyData);
          }}
        >
          <Text style={[styles.text]}>Register</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button]}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={[styles.text, { paddingLeft: 0, marginLeft: 0 }]}>
            {(value = "<<    Login")}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // const refEmail = refMob =  refPWD = refConPWD = refAge = refCode = refFName =  React.useRef();

  function SecondColumn() {
    return (
      <View>
        <View
          style={{
            marginStart: 8 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          <TextInput
            ref={refEmail}
            style={styles.textInput}
            placeholder="E-mail*"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            maxLength={40}
            returnKeyType="next"
            keyboardType="email-address"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              refMob.current.focus();
            }}
            onChangeText={(value) => setUserData({ ...userData, Email: value })}
          />
        </View>
        <View
          style={{
            marginStart: 8 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          <View>
            <TextInput
              ref={refPWD}
              style={styles.textInput}
              placeholder="Password*  E.g.- Abc@123"
              secureTextEntry={inputType}
              maxLength={20}
              placeholderTextColor={COLORS.lightGray4}
              disableFullscreenUI={true}
              returnKeyType="next"
              keyboardType="default"
              blurOnSubmit={false}
              onSubmitEditing={() => {
                refConPWD.current.focus();
              }}
              onChangeText={(value) =>
                setUserData({ ...userData, Password: value })
              }
            />
            <TouchableOpacity
              style={{ position: "absolute", top: 17, right: 13 }}
            >
              {icon}
            </TouchableOpacity>
          </View>
        </View>
        <View
          style={{
            marginStart: 8 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          <TextInput
            ref={refAge}
            style={styles.textInput}
            maxLength={2}
            placeholder="User Age"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            returnKeyType="done"
            keyboardType="number-pad"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              refPIN.current.focus();
            }}
            onChangeText={(value) =>
              setUserData({ ...userData, UserAge: Number(value) })
            }
          />
        </View>
        <View
          style={{
            marginStart: 8 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          <TextInput
            ref={refFName}
            style={styles.textInput}
            placeholder="Family Display Name"
            textContentType="familyName"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            returnKeyType="next"
            maxLength={40}
            keyboardType="default"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              refCode.current.focus();
            }}
            onChangeText={(value) =>
              setFamilyData({ ...familyData, FamilyName: value })
            }
          />
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 12,
              marginLeft: 12 * em,
              marginTop: 4 * hm,
            }}
          >
            For Family Admin Enter Family Display Name
          </Text>
        </View>
      </View>
    );
  }

  function ThirdColumn() {
    let userType = userTypeArray.map((obj) => {
      return (
        <Picker.Item
          style={styles.pickerItem}
          key={obj.LookupID}
          value={obj.Value}
          label={obj.Name}
        />
      );
    });

    return (
      <View>
        <View
          style={{
            marginStart: 0 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          <TextInput
            ref={refMob}
            style={styles.textInput}
            maxLength={10}
            placeholder="Mobile"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            returnKeyType="done"
            keyboardType="phone-pad"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              refPWD.current.focus();
            }}
            onChangeText={(value) =>
              setUserData({ ...userData, Mobile: value })
            }
          />
        </View>
        <View
          style={{
            marginStart: 0 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          <TextInput
            ref={refConPWD}
            style={styles.textInput}
            placeholder="Confirm Password*  E.g.- Abc@123"
            secureTextEntry={inputTypeOnConfirm}
            maxLength={20}
            returnKeyType="next"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="default"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              refAge.current.focus();
            }}
            onChangeText={(value) => setConPwd(value)}
          />
          <TouchableOpacity
            style={{ position: "absolute", top: 17, right: 13 }}
          >
            {iconOnConfirm}
          </TouchableOpacity>
        </View>
        <View
          style={{
            marginStart: 0 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          {/*  <Picker
            selectedValue={selectedValue}
            //  placeholder="Select User Type"
            placeholderTextColor={COLORS.lightGray4}
            style={styles.picker}
            onValueChange={(itemValue, itemIndex) => {
              setSelectedValue(itemValue);
              setUserData({ ...userData, UserTypeID: itemIndex });
            }}
          >
          <Picker.Item
              style={styles.pickerItem}
              label="Select User Type"
              value="none"
            />
          {userType}
          </Picker> */}

          <TextInput
            ref={refPIN}
            style={styles.textInput}
            placeholder="PIN (6 digits)*"
            maxLength={6}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="number-pad"
            returnKeyType="done"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              refFName.current.focus();
            }}
            onChange={(value) =>
              setFamilyData({ ...familyData, PIN: value.nativeEvent.text })
            }
          />
        </View>
        <View
          style={{
            marginStart: 0 * em,
            marginEnd: 2 * em,
            // marginBottom: 4,
            marginTop: 4 * hm,
          }}
        >
          <TextInput
            ref={refCode}
            style={styles.textInput}
            placeholder="Invite Code"
            maxLength={5}
            returnKeyType="done"
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="default"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              Keyboard.dismiss();
            }}
            onChangeText={(value) => setInviteCode(value)}
          />
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 12,
              marginLeft: 2 * em,
              marginTop: 4 * hm,
            }}
          >
            Or For Family Member Enter Invite Code
          </Text>
        </View>
      </View>
    );
  }

  function renderFullName() {
    return (
      <View
        style={{
          alignItems: "flex-start",
          width: 500 * em,
          marginStart: -6 * em,
          marginEnd: 2 * em,
          // marginBottom: 2,
          marginTop: 8 * hm,
        }}
      >
        <TextInput
          style={[styles.textInput, { width: 472 * em }]}
          maxLength={40}
          placeholder="Full Name*"
          placeholderTextColor={COLORS.lightGray4}
          disableFullscreenUI={true}
          returnKeyType="next"
          keyboardType="default"
          blurOnSubmit={false}
          onSubmitEditing={() => {
            refEmail.current.focus();
          }}
          onChangeText={(value) =>
            setUserData({ ...userData, FullName: value })
          }
        />
      </View>
    );
  }
  const termsAndConditions = () => {
    return (
      <View style={styles.container}>
        <View>
          <Text
            style={{
              color: COLORS.primary,
              alignSelf: "flex-start",
              marginLeft: 20 * em,
            }}
          >
            * Password must be at least 6 characters long with A-Z, a-z, 0-9 and
            Special Character.
          </Text>
        </View>
        <View
          style={{
            // flex: 1,
            // flexWrap: "wrap",
            marginLeft: 20 * em,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          {/* <CheckBox
            value={isTermsChecked}
            onValueChange={setIsTermsChecked}
            tintColors={{ true: '#3498db', false: '#666' }}
          /> */}
          <View>
            <Text style={{ color: COLORS.primary, alignSelf: "center" }}>
              By registering you are agreeing to the{" "}
            </Text>
          </View>
          <TouchableOpacity onPress={handleTermsLinkPress}>
            <Text style={{ color: "#93d3f3" }}>Terms & Conditions</Text>
          </TouchableOpacity>
          <View>
            <Text style={{ color: COLORS.primary }}> And </Text>
          </View>
          <TouchableOpacity onPress={handlePrivacyPolicyLinkPress}>
            <Text style={{ color: "#93d3f3" }}>Privacy Policy </Text>
          </TouchableOpacity>
          <Text style={{ color: COLORS.primary }}>of Storytime Owls.</Text>
        </View>
      </View>
    );
  };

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
        {/* <View style={([styles.containerRow], { width: W, height: 100 * hm })}>
        <TouchableOpacity
          style={{ marginLeft: SIZES.padding }}
          onPress={() => navigation.goBack()}
        >
          <Image
            source={icons.back_arrow_icon}
            resizeMode="contain"
            style={styles.arrow}
          />
        </Touch ableOpacity>
      </View> */}
        <View style={{ marginTop: 50 * hm }}>
          <View style={[styles.containerRow, { width: W }]}>
            <View
              style={
                ([styles.containerCol],
                { width: 500 * em, marginLeft: 16 * em })
              }
            >
              <View style={{ width: 500 * em }}>{renderFullName()}</View>
              <View style={[styles.containerRow, { width: 500 * em }]}>
                <View style={[styles.containerCol, { width: 200 * em }]}>
                  {SecondColumn()}
                </View>
                <View style={[styles.containerCol, { width: 200 * em }]}>
                  {ThirdColumn()}
                </View>
              </View>
              <View style={{ width: 500 * em }}>{termsAndConditions()}</View>
            </View>
            <View style={([styles.containerCol], { width: 200 * em })}>
              {imgButton()}
            </View>
          </View>
        </View>
        {exitModalVisible ? (
          <ParentalControlMathChallengeModal
            onCorrectAnswer={exitAppHelper}
            ModalClosed={OnExitModalClosed}
            isVisible={exitModalVisible}
          />
        ) : null}
      </KeyboardAvoidingView>
    </ScrollView>
  );
};
export default Register;

const styles = StyleSheet.create({
  arrow: {
    width: 37 * em,
    height: 37 * em,
    marginLeft: 16 * em,
    marginTop: 30 * hm,
    // tintColor: COLORS.white,
  },
  button: {
    height: 90 * hm,
    marginTop: 20 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    width: 120 * em,
    borderRadius: SIZES.radiusLow,
    alignSelf: "center",
  },
  picker: {
    marginTop: 8 * hm,
    height: 60 * hm,
    width: 250 * em,
    color: COLORS.lightGray4,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    alignSelf: "center",
  },
  pickerItem: {
    // width: 220 * em,
    color: COLORS.black,
    backgroundColor: COLORS.white,
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
  },
  textInput: {
    height: 70 * hm,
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
  containerRow: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    marginBottom: 20 * hm,
    // marginBottom: 16 * hm,
    // width: W,
    // height: H,
    // margin: 0 * em,
    // left: 0 * em,
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 450 * hm,
  },
  container: {
    flex: 1,
    flexWrap: "wrap",
    justifyContent: "center",
    //  alignItems: "center",
    backgroundColor: "#1e1b26",
    paddingBottom: 20,
    paddingRight: 20,
  },
  image: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  heading: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
  },
  description: {
    fontSize: 18,
    textAlign: "center",
    color: "#d3d3d3",
    marginBottom: 30,
  },
});
