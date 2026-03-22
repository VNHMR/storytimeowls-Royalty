import React from "react";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  KeyboardAvoidingView,
} from "react-native";
import config from "../config.json";
import coreService from "../services/coreService";
import common from "../services/common";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import { Picker } from "@react-native-picker/picker";
import { Hoshi } from "react-native-textinput-effects";
import SelectListModal from "./SelectListModal";

export default function UserProfile({ AvatarID }) {
  //const UserProfile = ({ route, navigation }) => {
  const navigation = useNavigation();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [userData, setUserData] = useState([]);
  var flag = "EDIT";

  var familyAdminID, familyAdmin, familyID, familyName, pin;
  const [familyDetails, setFamilyDetails] = useState([]);
  const [familyDetailsIDs, setFamilyDetailsIDs] = useState([]);
  const [token, setToken] = useState();
  const [nickName, setNickName] = useState();
  // const { AvatarID } = route.params;
  const [familyData, setFamilyData] = useState({
    FamilyDetailsID: "",
    MemberUserID: "",
    FullName: "",
    NickName: "",
    FamilyID: "",
    AvatarID: "",
    isAdmin: "",
    isReader: "",
    isChildren: "",
    EMail: "",
    isActive: "",
  });

  const [userDetail, setUserDetail] = useState({
    UserID: "",
    Email: "",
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
    VerificationCode: "",
    isVerified: "",
  });

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/;
    // let name = /^[A-Z]'?[- a-zA-Z]+$/;
    return name.test(value);
  };

  const validateContact = (value) => {
    let no = /^[0-9]\d{9}$/;
    return no.test(value);
  };

  const validatePIN = (value) => {
    let pin = /^[1-9]{1}([0-9]{5})+$/;
    console.log("PIN Valid   ", String(value).length);
    return pin.test(value);
  };

  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      setToken(loggedUser.token);
      // token = loggedUser.token;

      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setUserData(loggedUserData);
      var allFamilyData = await common.getAsyncVal("FamilyDetails");

      const familyDataCh = allFamilyData.filter(
        (allFamilyData) => allFamilyData.MemberUserID == loggedUserData.UserID
      );

      setFamilyDetails(familyDataCh[0]);
      if (familyDataCh[0]) {
        setAllData(loggedUserData, familyDataCh[0]);
      }

      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");

      const familyDetailsID = connFamilyInfo.map(
        ({ FamilyDetailsID }) => FamilyDetailsID
      );
      setFamilyDetailsIDs(familyDetailsID);
    }
    fetchData();
  }, []);

  // const updateFamilyData = async (familyData) => {
  //   try {
  //     var response = await coreService.updateFamilyDetails(token, familyData);
  //     if (response.data.success === true) {
  //      // console.log("UPDATED FAMILY DATA--  ", response.data);
  //       common.showAlertMsg(
  //         "Updated",
  //         "Data Updated Successfully",
  //         "success",
  //         3000
  //       );
  //       navigation.navigate("ParentHome");
  //     }
  //   } catch (error) {
  //     if (error.response.status !== 200) {
  //       common.showAlertMsg(
  //         "ERROR",
  //         error.response.data.error,
  //         "warning",
  //         3000
  //       );
  //     }
  //   }
  // };

  const updateConnFamiliesData = async (userData) => {
    try {
      var famData = {
        // FOR API
        MemberUserID: userData.UserID,
        FamilyDetailsID: familyDetailsIDs,
        NickName: nickName,
        AvatarID: userData.AvatarID,
        EMail: userData.Email,
        // FOR FAMILY DETAILS UPDATION
        FullName: familyDetails.FullName,
        FamilyID: familyDetails.FamilyID,
        isAdmin: familyDetails.IsAdmin,
        isReader: familyDetails.IsReader,
        isChildren: familyDetails.IsChildren,
        IsActive: familyDetails.IsACTIVE,
      };

      var response = await coreService.updateUserConnFamiliesData(
        token,
        famData
      );

      if (response.status == 200) {
        common.showAlertMsg(
          "Updated",
          "Data Updated Successfully",
          "success",
          3000
        );

        await getFamilyDetails(token, userData.FamilyID);
        navigation.navigate("ParentHome");
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
        common.callWriteLog(error, "User Profile- updateConnFamiliesData");
      }
    }
  };

  const updateUser = async (userDetail, familyData) => {
    try {
      var resUserData = await coreService.updateUser(userDetail, token);

      if (resUserData.data.success === true) {
        console.log("UPDATED USER Data   ---", resUserData.data.user);
        common.setAsyncVal("LoggedUserData", resUserData.data.user);

        // familyData.AvatarID= AvatarID;
        //  updateFamilyData(familyData);
        updateConnFamiliesData(resUserData.data.user);
      }
    } catch (error) {
      if (error.response.status == 401 || error.response.status == 400) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          2000
        );
        common.callWriteLog(error, "User Profile- updateUser");
      }
    }
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      var apiResponse = await coreService.getFamilyDetails(Token, FamilyID);
      await common.setAsyncVal("CompleteFamilyDetail", apiResponse.data);
      const familyDetails = apiResponse.data.filter((obj) => obj.IsACTIVE == 1);
      await common.setAsyncVal("FamilyDetails", familyDetails);
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "User Profile- FamilyDetails");
    }
  };

  function setAllData(userData, familyDetails) {
    setUserDetail({
      UserID: userData.UserID,
      Email: userData.Email,
      FullName: userData.FullName,
      FamilyID: userData.FamilyID,
      DOB: userData.DOB,
      Mobile: userData.Mobile,
      UserAge: userData.UserAge,
      AvatarID: AvatarID,
      UserSubscriptionID: userData.UserSubscriptionID,
      UserTypeID: userData.UserTypeID,
      isActive: 1,
      isReader: 1,
      isChildren: 0,
      VerificationCode: userData.VerificationCode,
      isVerified: userData.isVerified,
    });

    setFamilyData({
      FamilyDetailsID: familyDetails.FamilyDetailsID,
      MemberUserID: familyDetails.MemberUserID,
      FullName: familyDetails.FullName,
      NickName: familyDetails.NickName,
      FamilyID: familyDetails.FamilyID,
      AvatarID: AvatarID,
      isAdmin: familyDetails.IsAdmin,
      isReader: familyDetails.IsReader,
      isChildren: familyDetails.IsChildren,
      EMail: familyDetails.EMail,
      IsActive: familyDetails.IsACTIVE,
    });
  }

  function validate(userDetail, familyData) {
    if (!validateName(userDetail.FullName)) {
      createAlertHandler("nameError");
      // } else if (String(familyData.PIN).length < 6) {         // String conversion required for length, PIN is int in DB
      //   createAlertHandler("pinError");
      // } else if (!validatePIN(familyData.PIN)) {
      //   createAlertHandler("PINError");
      // } else if (!familyData.Email) {
      //   createAlertHandler("emailErrorEmpty");
      // } else if (!validateEmail(familyData.Email)) {
      //   createAlertHandler("emailError");
      // } else if (!validateContact(userDetail.Mobile)) {
      //   createAlertHandler("contactError");
    } else if (!AvatarID) {
      createAlertHandler("imageError");
    } else {
      console.log("IMAGEPATH---  ", AvatarID);
      userDetail.AvatarID = AvatarID;
      familyData.AvatarID = AvatarID;
      updateUser(userDetail, familyData);
    }
  }

  const createAlertHandler = (type) => {
    switch (type) {
      case "error":
        common.showAlertMsg("ERROR", "Something went wrong", "danger", 3000);
        break;
      case "imageError":
        common.showAlertMsg(
          "Warning",
          "Please select an image.",
          "warning",
          3000
        );
        break;
      case "emailErrorEmpty":
        common.showAlertMsg("Warning", "Please Enter EMail", "warning", 3000);
        break;
      case "emailError":
        common.showAlertMsg(
          "Warning",
          "Invalid Email: Please Enter Correct EMail",
          "warning",
          3000
        );
        break;
      case "nameError":
        common.showAlertMsg(
          "Warning",
          "Please Enter Your Name",
          "warning",
          3000
        );
        break;
      case "contactError":
        common.showAlertMsg(
          "Warning",
          "Please Enter Correct Contact Number",
          "warning",
          3000
        );
        break;
      case "PINError":
        common.showAlertMsg(
          "Warning",
          "Please Avoid to Enter 0 as initial in the PIN",
          "warning",
          3000
        );
        break;
      case "pinError":
        common.showAlertMsg(
          "Warning",
          "Please Enter 6 digit PIN",
          "warning",
          3000
        );
        break;
    }
  };

  function renderAvatar() {
    var pic = null,
      userPhoto;
    if (AvatarID != 1 && AvatarID != null) {
      pic = userImagePath + AvatarID;
      userPhoto = { uri: pic };
    } else {
      userPhoto = icons.camera_light_icon;
    }

    return (
      <View style={[styles.container_lable, { width: W }]}>
        <View
          style={{
            flexDirection: "row",
            marginTop: 8 * hm,
            width: 90 * em,
            height: 90 * em,
            borderRadius: 45 * em,
            borderColor: COLORS.white,
            borderWidth: 2 * em,
            alignSelf: "center",
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            style={{
              //  marginLeft: -12 * em, // SIZES.paddingL,
              alignSelf: "center",
            }}
            onPress={() => {
              console.log("Clicked Select File");
              navigation.navigate("AvatarImageUpload", {
                currAvatar: userData.AvatarID,
                screenName: "UserProfile",
              });
            }}
          >
            <Image
              source={userPhoto}
              style={{
                width: 70 * em,
                height: 70 * em,
                borderRadius: 35 * em,
                marginLeft: 8 * em,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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
          User Profile
        </Text>
      </View>
    );
  }

  function renderEditFamilyProfile1() {
    return (
      <View style={[styles.container, { width: W }]}>
        <View
          style={{
            marginStart: 24,
            marginEnd: 4,
            marginBottom: 4,
            marginTop: 8,
          }}
        >
          <TextInput
            style={styles.textInput}
            placeholder="Nick Name"
            textContentType="name"
            defaultValue={
              familyDetails &&
              familyDetails.NickName &&
              familyDetails.NickName !== "null" &&
              familyDetails.NickName !== null
                ? familyDetails.NickName
                : ""
            }
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            maxLength={40}
            keyboardType="default"
            onChangeText={(value) => {
              setFamilyData({ ...familyData, NickName: value });
              setNickName(value);
            }}
          />
        </View>

        <View
          style={{
            marginStart: 4,
            marginEnd: 4,
            marginBottom: 4,
            marginTop: 8,
          }}
        >
          <TextInput
            style={styles.textInput}
            placeholder="User Age"
            maxLength={3}
            defaultValue={userData ? userData.UserAge + "" : ""}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="number-pad"
            returnKeyType="done"
            onChange={(value) =>
              setUserDetail({ ...userDetail, UserAge: value.nativeEvent.text })
            }
          />
        </View>
      </View>
    );
  }

  function renderEditFamilyProfile2() {
    return (
      <View style={[styles.container, { width: W }]}>
        <View
          style={{
            marginStart: 24,
            marginEnd: 4,
            marginBottom: 4,
            marginTop: 8,
          }}
        >
          <TextInput
            style={styles.textInput}
            maxLength={40}
            placeholder="Full Name"
            defaultValue={userData.FullName}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            editable={false} // Made this field non-editable to avoid conflicts in User, FamilyDetails and Request table data, which affects downloading of recording.
            textContentType="name"
            keyboardType="default"
            onChangeText={(value) => {
              setUserDetail({ ...userDetail, FullName: value }),
                setFamilyData({ ...familyData, FullName: value });
            }}
          />
        </View>
        <View
          style={{
            marginStart: 4,
            marginEnd: 4,
            marginBottom: 4,
            marginTop: 8,
          }}
        >
          <TextInput
            style={styles.textInput}
            placeholder="Mobile"
            defaultValue={userData.Mobile}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            textContentType="telephoneNumber"
            maxLength={10}
            keyboardType="phone-pad"
            returnKeyType="done"
            onChangeText={(value) =>
              setUserDetail({ ...userDetail, Mobile: value })
            }
          />
        </View>
        <View
          style={{
            marginStart: 4,
            marginEnd: 16,
            marginBottom: 4,
            marginTop: 8,
          }}
        >
          <TextInput
            style={styles.textInput}
            placeholder="E-mail"
            defaultValue={userData.Email}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            editable={false}
            textContentType="emailAddress"
            maxLength={40}
            keyboardType="email-address"
            onChangeText={(value) =>
              setUserDetail({ ...userDetail, Email: value })
            }
          />
        </View>
      </View>
    );
  }

  function renderButton() {
    return (
      <View
        style={{
          justifyContent: "center",
          marginBottom: SIZES.padding2,
          alignSelf: "center",
          width: 220 * em,
        }}
      >
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            validate(userDetail, familyData);
          }}
        >
          <Text style={styles.text}>SUBMIT</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.containerCol, { width: W }]}>
      {/*  <View style={[styles.container, { width: W }]}>
        <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
          {renderTitle()}
        </View>
      </View> */}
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
          <View style={{ width: W, alignItems: "center" }}>
            {renderAvatar()}
          </View>
          <View
            style={[styles.container, { width: W, marginHorizontal: 50 * em }]}
          >
            {renderEditFamilyProfile2()}
          </View>
          <View
            style={[styles.container, { width: W, marginHorizontal: 50 * em }]}
          >
            {renderEditFamilyProfile1()}
          </View>
          <View
            style={{
              marginTop: 25 * hm,
              marginRight: 120 * em,
              alignItems: "center",
            }}
          >
            {renderButton()}
          </View>
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
}

//export default UserProfile;

const styles = StyleSheet.create({
  textInput: {
    height: 100 * hm,
    width: 180 * em,
    marginTop: 8 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 8 * em,
    alignSelf: "center",
    borderRadius: SIZES.radiusLow,
    fontFamily: "Roboto-bold",
    fontWeight: "bold",
    color: COLORS.black,
  },
  text: {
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
    height: 90 * hm,
    width: 180 * em,
    alignSelf: "center",
    justifyContent: "center",
    // marginTop: 8 * hm,
    marginStart: 2 * em,
    backgroundColor: COLORS.royalBlue,
    borderRadius: SIZES.radius,
  },
  container: {
    // marginStart:4,
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  picker: {
    marginTop: 8 * hm,
    height: 105 * hm,
    width: 200 * em,
    color: COLORS.lightGray,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLow,
    textAlign: "left",
  },
  pickerItem: {
    // width: 220 * em,

    color: COLORS.black,
    backgroundColor: COLORS.white,
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
  },
  hoshi: {
    height: 70 * hm,
    width: 200 * em,
    marginTop: 8 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 4 * em,
    alignSelf: "center",
    borderRadius: SIZES.radiusLow,
    borderColor: "white",
    borderWidth: 3,
  },
  hoshilabel: {
    color: COLORS.lightBlue,
    alignSelf: "center",
    fontSize: SIZES.font,
  },
  hoshitext: {
    color: COLORS.black,
    fontSize: SIZES.font,
  },
  camera: {
    width: 80 * em,
    height: 80 * em,
    marginLeft: 5 * em,
    borderWidth: 2 * em,
    borderRadius: (80 * em) / 2,
    tintColor: COLORS.black,
    borderColor: COLORS.white,
    backgroundColor: COLORS.white,
  },
  // ---- Modal style ----
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    // opacity:"100%",
    // backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
    //alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 0.5,
  },
  button1: {
    height: 70 * hm,
    marginTop: 20 * hm,
    backgroundColor: COLORS.primary,
    width: 50 * em,
    borderRadius: SIZES.radiusLow,
    // paddingHorizontal:2
    // marginBottom:0
  },

  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    paddingVertical: 2,
    paddingLeft: 7,
    fontWeight: "bold",
    alignSelf: "center",
    color: COLORS.white,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
  },
  modalItem: {
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderBottomWidth: 1,
    borderRadius: 8,
  },
});
