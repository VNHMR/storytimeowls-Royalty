import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  Button,
  ScrollView,
  Switch,
  KeyboardAvoidingView
} from "react-native";
import coreService from "../services/coreService";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import styling from "../constants/styling";
import _ from "underscore";
import config from "../config.json";
import common from "../services/common";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ReaderProfile = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { readerItem } = route.params;
  var [nickName, setNickName] = useState();
  const [token, setToken] = useState();

  const [familyData, setfamilyData] = useState({
    EMail: "",
    FamilyDetailsID: "",
    MemberUserID: "",
    FullName: "",
    NickName: "",
    FamilyID: "",
    isAdmin: 0,
    isReader: 0,
    isChildren: 1,
    AvatarID: "",
    isActive: "1",
  });

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/;
    return name.test(value);
  };
  const validateNickName = (value) => {
    let name = /^[a-zA-Z ']{2,40}$/;
    return name.test(value);
  };

  const createAlertHandler = (type) => {
    switch (type) {
      case "unauthorized":
        common.showAlertMsg(
          "ERROR",
          "Sorry... You are not authorized",
          "danger",
          2500
        );
        break;
      case "error":
        common.showAlertMsg("ERROR", "Something went wrong", "danger", 2000);
        break;
      case "imageError":
        common.showAlertMsg(
          "Warning",
          "Please select an image.",
          "warning",
          3000
        );
        break;
      case "userExists":
        common.showAlertMsg(
          "ERROR",
          "User with that Email already exists",
          "danger",
          2000
        );
        break;
      case "nameError":
        common.showAlertMsg(
          "Warning",
          "Please Enter Correct Name. You can use Text, Apostrophe and Space only",
          "warning",
          3000
        );
        break;
      case "nickNameError":
        common.showAlertMsg(
          "Warning",
          "Please Enter Correct NickName. You can use Text, Apostrophe and Space only",
          "warning",
          3000
        );
        break;
      case "dob":
        common.showAlertMsg(
          "Warning",
          "Enter DOB. e.g.- yyyy-mm-dd",
          "warning",
          2000
        );
        break;
    }
  };

  async function validate(nickName) {
    // if (!validateName(userData.FullName)) {
    //   createAlertHandler("nameError");
    // } else
    if (!nickName) {
      createAlertHandler("nickNameError");
    } else if (!validateNickName(nickName)) {
      createAlertHandler("nickNameError");
    } else {
      await setReaderData(readerItem, nickName);
      await updateReaderFamilyDetail(familyData);
    }
  }

  useEffect(() => {   
     fetchData();
  }, []);

  async function fetchData() {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    setToken(loggedUser.token);
    }

  async function setReaderData(familyDetails, nickName) {
    (familyData.FullName = familyDetails.FullName),
      (familyData.AvatarID = familyDetails.AvatarID),
      (familyData.NickName = nickName);
    (familyData.FamilyDetailsID = familyDetails.FamilyDetailsID),
      (familyData.EMail = familyDetails.EMail),
      (familyData.MemberUserID = familyDetails.MemberUserID),
      (familyData.FamilyID = familyDetails.FamilyID);
    (familyData.isAdmin = familyDetails.IsAdmin),
      (familyData.isReader = familyDetails.IsReader),
      (familyData.isChildren = familyDetails.IsChildren),
      (familyData.isActive = familyDetails.IsACTIVE);
  }

  const updateReaderFamilyDetail = async (familyData) => {
    try {
      console.log("### Family Data   ---", familyData);
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        familyData
      );
      // familyData.FamilyDetailsID = familyDetailsID;
      if (responseUpdateFamily.data.success === true) {
        common.showAlertMsg(
          "Update",
          "Data Updated Successfully.",
          "success",
          2000
        );
        console.log(
          "Updated Child Family Data   ---",
          responseUpdateFamily.data
        );
      }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          // marginTop:32*hm,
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
          Update Profile
        </Text>
      </View>
    );
  }

  function renderAvatar() {
    var selectedImage;

    if (readerItem.AvatarID != 1 && readerItem.AvatarID != null) {
      // console.log("URI-- ", AvatarID );
      selectedImage = { uri: userImagePath + readerItem.AvatarID };
    } else selectedImage = icons.user_icon;

    return (
      <View style={{ width: W }}>
        <View
          style={{
            flexDirection: "row",
            width: 90 * em,
            height: 90 * em,
            borderRadius: 45 * em,
            borderColor: COLORS.white,
            borderWidth: 2 * em,
            alignSelf: "center",
            marginBottom: 16 * hm,
          }}
        >
          <Image
            source={selectedImage}
            style={{
              width: 70 * em,
              height: 70 * em,
              borderRadius: 35 * em,
              marginLeft: 8 * em,
              alignSelf: "center",
            }}
            // resizeMode="cover"
            // style={styles.camera}
          />
        </View>
      </View>
    );
  }

  function renderSection1() {
    return (
      <View style={[styles.container, { width: W, justifyContent: "center" }]}>
        <View
          style={{
            marginStart: 4,
            marginEnd: 4,
            marginBottom: 4,
            marginTop: 8,
          }}
        >
          <Text style={styles.text}>Full Name</Text>
          <TextInput
            style={styles.textInput}
            maxLength={40}
            placeholder="Full Name"
            defaultValue={readerItem.FullName}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            editable={false}
            keyboardType="default"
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
          <Text style={styles.text}>Nick Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Nick Name"
            defaultValue={
              readerItem.NickName &&
              readerItem.NickName !== "null" &&
              readerItem.NickName !== null
                ? readerItem.NickName
                : ""
            }
            // secureTextEntry= {true}   // for pwd
            maxLength={20}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="default"
            onChangeText={(value) => {
              nickName = value;
              setNickName(value);
            }}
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
          // width: 180 * em,
        }}
      >
        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            console.log("Update Reader", nickName);
            validate(nickName);
          }}
        >
          <Text style={styles.text}>UPDATE</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.containerCol, { width: W }]}>
      <View style={[styles.container, { width: W }]}>
        <View style={{ height: 100 * hm, marginTop: SIZES.radiusLow }}>
          {renderTitle()}
        </View>
      </View>
      <ScrollView style={{ marginTop: 80 * hm, bounces: true  }} 
      keyboardShouldPersistTaps="handled">
      {/* <ScrollView
        style={
          ([styles.container],
          { width: W, height: H, backgroundColor: COLORS.black, bounces: true })
        }
        keyboardShouldPersistTaps="handled"
      > */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          enabled={true}
          behavior="padding"
        >

        <View style={{ width: W, alignItems: "center" }}>{renderAvatar()}</View>
        <View style={[styles.container, { width: W }]}>{renderSection1()}</View>

        <View style={{ marginTop: 25 * hm }}>{renderButton()}</View>
                  
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export default ReaderProfile;
const styles = StyleSheet.create({
  textInput: {
    height: 90 * hm,
    width: 180 * em,
    marginTop: 8 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 8 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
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
    marginTop: 20 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 12 * em,
    width: 180 * em,
    borderRadius: SIZES.radius,
    alignSelf: "center",
    // marginLeft: 10 * em,
    //  marginRight: 115 * em,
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
});
