import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
//import RNFS from "react-native-fs";
import coreService from "../services/coreService";
import common from "../services/common";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W } from "../constants/uivar";
//import { Picker } from "@react-native-picker/picker";
import DatePicker from "react-native-date-picker";
import config from "../config.json";

const ChildrenProfile = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [open, setOpen] = useState(false);
  const today = new Date();
  const [requiredDate, setRequiredDate] = useState(new Date());
  const { childItem } = route.params;
  const { AvatarID } = route.params;
  const [mode, setMode] = useState("add");
  const [date, setDate] = useState("");
  const [nickName, setNickName] = useState();
  const [token, setToken] = useState();
  const [familyAdminData, setFamilyAdminData] = useState([]);
  const [compFamilyDetail, setCompFamilyDetail] = useState([]);
  const [familyID, setFamilyID] = useState();
  const [familyName, setFamilyName] = useState();
  const [childUser, setChildUser] = useState([]);
  const [childData, setChildData] = useState({
    UserID: "",
    Email: "",
    Password: null,
    FullName: "",
    FamilyID: "",
    isActive: 1,
    isReader: 0,
    isChildren: 1,
    Mobile: "",
    UserAge: 0,
    DOB: "",
    AvatarID: "",
    UserSubscriptionID: "",
    UserTypeID: "4",
    VerificationCode: null,
    isVerified: null,
  });

  const [childFamilyData, setChildFamilyData] = useState({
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

  const validateAge = (dob) => {
    if (dob == "") {
      return false;
    } else {
      // else if (age >= 1 && age <= 15) {
      //   return true;
      // }
      return true;
    }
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
          "Please Enter Correct Nick Name.",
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

  function validate(userData) {
    if (!validateName(userData.FullName)) {
      createAlertHandler("nameError");
    } else if (!nickName) {
      createAlertHandler("nickNameError");
    } else if (!validateNickName(nickName)) {
      createAlertHandler("nickNameError");
    } else if (!validateAge(userData.DOB)) {
      createAlertHandler("dob");
      // var userAge = getAge(userData.DOB)
      // console.log("Age Inside Validate", userAge);
      // if(userAge== NaN)
    } else if (!AvatarID) {
      createAlertHandler("imageError");
    } else {
      // else if(userData.DOB){
      //   var userAge = getAge(userData.DOB)
      //   console.log("Age Inside Validate", userAge);
      //   if(userAge == "NaN")
      //   {createAlertHandler("dob");}
      // }
      addActivateChild(childData, AvatarID);
    }
  }

  useEffect(() => {
    async function fetchData() {
      if (childItem) {
        setMode("edit");
        getChildUserData(childItem.MemberUserID);
      }

      var loggedUser = await common.getAsyncVal("LoggedUser");
      setToken(loggedUser.token);

      var respfamilyData = await common.getAsyncVal("FamilyAdminData");
      setFamilyID(respfamilyData.FamilyID);
      setFamilyName(respfamilyData.FamilyName);
      setFamilyAdminData(respfamilyData);

      var CompFamily = await common.getAsyncVal("CompleteFamilyDetail");
      setCompFamilyDetail(CompFamily);
    }
    fetchData();
  }, []);

  const getChildUserData = async (userId) => {
    try {
      await coreService
        .getUserOnID(userId)
        .then((res) => {
          setChildUser(res.data[0]);
          setAllData(res.data[0], childItem);
          setRequiredDate(new Date(res.data[0].DOB));
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  function setAllData(userData, familyDetails) {
    setChildData({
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
      isReader: 0,
      isChildren: 1,
      VerificationCode: userData.VerificationCode,
      isVerified: userData.isVerified,
    });

    setChildFamilyData({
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

  const getAge = (dateString) => {
    var birthDate = new Date(dateString);
    var age = today.getFullYear() - birthDate.getFullYear();
    var m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    console.log("Child Age ---", age);
    return age;
  };

  const addActivateChild = async (childData, ImagePath) => {
    try {
      childData.FamilyID = familyID;
      childData.Email =
        childData.FullName.replace(" ", "") + "@" + familyName.replace(" ", "");
      childData.Mobile = familyAdminData.Mobile;
      childData.UserAge = getAge(childData.DOB);
      childData.AvatarID = ImagePath;

      var childExist = compFamilyDetail.filter(
        (ch) => ch.Email.toLowerCase() === childData.Email.toLowerCase()
      );
      // console.log("childExist   ---", childExist.length);
      if (childExist.length > 0) {
        if (childExist[0].IsACTIVE == 1 && childExist[0].IsChildren == 1) {
          common.showAlertMsg(
            "Warning",
            "The child already exists in the Family",
            "warning",
            3000
          );
        } else if (
          childExist[0].IsACTIVE == 0 &&
          childExist[0].IsChildren == 1
        ) {
          // ActivateChild
          childData.UserID = childExist[0].MemberUserID;
          updateChild(childData, childExist[0]);
        }
      } else {
        //  AddChild
        var respUser = await coreService.postRegister(childData);

        if (respUser.data.success === true) {
          console.log("SAVING FAMILY DETAILS :" + nickName);
          var childFamilyData = {
            MemberUserID: respUser.data.user.UserID,
            EMail: respUser.data.user.Email,
            FullName: respUser.data.user.FullName,
            NickName: nickName,
            FamilyID: respUser.data.user.FamilyID,
            IsACTIVE: "1",
            isAdmin: 0,
            isReader: 0,
            isChildren: 1,
            AvatarID: respUser.data.user.AvatarID,
          };

          var responseAddFamily = await coreService.createFamilyDetails(
            token,
            childFamilyData
          );
          if (responseAddFamily.data.success === true) {
            console.log(
              "Saved Child Family Data   ---",
              responseAddFamily.data.HM_FamDet
            );
            common.showAlertMsg(
              "Add",
              "Child added successfully.",
              "success",
              3000
            );
            navigation.goBack();
          }
        }
      }
    } catch (error) {
      if (error.response.status !== 200) {
        console.log("ERROR-", error.response.data.error);
        common.showAlertMsg(
          "Error",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const updateChild = async (childData, familyData) => {
    try {
      var response = await coreService.updateUser(childData, token);
      if (response.data.success === true) {
        const savedChild = response.data.user;

        // Set Child Data For Family Details
        (childFamilyData.FullName = savedChild.FullName),
          (childFamilyData.AvatarID = savedChild.AvatarID),
          (childFamilyData.NickName = nickName);
        if (familyData) {
          (childFamilyData.FamilyDetailsID = familyData.FamilyDetailsID),
            (childFamilyData.EMail = familyData.EMail),
            (childFamilyData.MemberUserID = familyData.MemberUserID),
            (childFamilyData.FamilyID = familyData.FamilyID);
        }

        await updateFamilyDetail(childFamilyData, familyData);

        navigation.goBack();
      }
    } catch (error) {
      if (error.response.status == 401 || error.response.status == 400) {
        common.showAlertMsg(
          "Error",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  //  const createFamilyDetails = async (childFamilyData) => {
  //     try {
  //       var responseAddFamily = await coreService.createFamilyDetails(
  //         token,
  //         childFamilyData
  //       );
  //       if (responseAddFamily.data.success === true) {
  //         common.showAlertMsg(
  //           "Add",
  //           "Child added successfully.",
  //           "success",
  //           3000
  //         );
  //         // console.log("Saved Child Family Data   ---", responseAddFamily.data.HM_FamDet);
  //       }
  //     } catch (error) {
  //       if (!(error.response.status == 200)) {
  //         common.showAlertMsg(
  //           "Error",
  //           error.response.data.error,
  //           "warning",
  //           3000
  //         );
  //       }
  //     }
  //   };

  const updateFamilyDetail = async (childFamilyData, familyData) => {
    try {
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData
      );
      // childFamilyData.FamilyDetailsID = familyDetailsID;
      if (responseUpdateFamily.data.success === true) {
        if (familyData) {
          common.showAlertMsg("Add", "Child Re-Activated.", "success", 3000);
        } else {
          common.showAlertMsg(
            "Update",
            "Child Data Updated Successfully.",
            "success",
            2000
          );
        }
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
          Child Profile
        </Text>
      </View>
    );
  }

  function renderAvatar() {
    var selectedImage;

    if (AvatarID != 1 && AvatarID != null) {
      // console.log("URI-- ", AvatarID );
      selectedImage = { uri: userImagePath + AvatarID };
    } else selectedImage = icons.camera_light_icon;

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
          <TouchableOpacity
            style={{
              // marginHorizontal: 4 * em, // SIZES.paddingL,
              alignSelf: "center",
            }}
            onPress={() => {
              navigation.navigate("AvatarImageUpload", {
                currAvatar: childItem.AvatarID,
                screenName: "ChildrenProfile",
                childItem: childItem,
              });
            }}
          >
            <Image
              source={selectedImage}
              style={{
                width: 70 * em,
                height: 70 * em,
                borderRadius: 35 * em,
                marginLeft: 8 * em,
              }}
              // resizeMode="cover"
              // style={styles.camera}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function renderSection1() {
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
            defaultValue={mode == "edit" ? childItem.FullName : null}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="default"
            onChangeText={(value) =>
              setChildData({ ...childData, FullName: value.trim() })
            }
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
            placeholder="Nick Name"
            defaultValue={mode == "edit" ? childItem.NickName : null}
            // secureTextEntry= {true}   // for pwd
            maxLength={20}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="default"
            onChangeText={
              (value) => setNickName(value.trim())
              // setChildFamilyData({ ...childFamilyData, NickName: value })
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
            onPressIn={() => setOpen(true)}
            style={styles.textInput}
            defaultValue={
              mode == "edit" && childUser
                ? String(childUser.DOB).split("T")[0]
                : null
            }
            value={date === "" ? null : date.toISOString().split("T")[0]}
            placeholder="Date Of Birth"
            maxLength={20}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="number-pad"
            returnKeyType="done"
          />
          <DatePicker
            confirmText="Confirm"
            cancelText="Cancel"
            // style={styles_dp.datePickerStyle}
            modal
            mode="date"
            open={open}
            date={requiredDate}
            maximumDate={today}
            onConfirm={(date) => {
              setOpen(false);
              setDate(date);
              //  setChildData({ ...childData, DOB: date });
              console.log(
                "LOOK",
                childData.DOB.split("T")[0],
                typeof childData.DOB.split("T")[0],
                new Date(childData.DOB.split("T")[0])
              );
              childData.DOB = date.toISOString();
            }}
            onDateChange={(date) => {
              setOpen(false);
              setDate(date);
            }}
            minimumDate={new Date("1999-01-01")}
            onCancel={() => {
              console.log(
                new Date(childData.DOB),
                typeof childData.DOB,
                childData.DOB
              );
              setOpen(false);
            }}
            androidVariant="nativeAndroid"
          />
        </View>
      </View>
    );
  }

  function renderButton() {
    if (mode == "add") {
      return (
        <View
          style={{
            justifyContent: "center",
            marginBottom: SIZES.padding2,
            alignSelf: "center",
            width: 180 * em,
          }}
        >
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              //  addActivateChild(childData);
              validate(childData);
            }}
          >
            <Text style={styles.text}>ADD</Text>
          </TouchableOpacity>
        </View>
      );
    } else {
      return (
        <View
          style={{
            justifyContent: "center",
            marginBottom: SIZES.padding2,
            alignSelf: "center",
            width: 180 * em,
          }}
        >
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              console.log("Update");
              childData.AvatarID = AvatarID;
              updateChild(childData);
            }}
          >
            <Text style={styles.text}>UPDATE</Text>
          </TouchableOpacity>
        </View>
      );
    }
  }

  return (
    <View style={[styles.containerCol, { width: W }]}>
      <View style={[styles.container, { width: W }]}>
        <View style={{ height: 100 * hm, marginTop: SIZES.radiusLow }}>
          {renderTitle()}
        </View>
      </View>
      <ScrollView style={{ marginTop: 80 * hm, bounces: true }}>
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
            {renderSection1()}
          </View>
          {/*  <View style={[styles.container, { width: width, marginHorizontal: 50 * em, }]}>
        {renderSection2()}
      </View> */}

          <View style={{ marginTop: 25 * hm }}>{renderButton()}</View>
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export default ChildrenProfile;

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
    marginLeft: 10 * em,
    marginRight: 115 * em,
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
    height: 60 * hm,
    width: 220 * em,
    color: COLORS.lightGray4,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    textAlign: "left",
  },
  pickerItem: {
    // width: 220 * em,
    color: COLORS.black,
    backgroundColor: COLORS.white,
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
  },
  camera: {
    width: 80 * em,
    height: 80 * em,
    marginLeft: -5 * em,
    borderWidth: 2 * em,
    borderRadius: 75 * em,
    tintColor: COLORS.black,
    borderColor: COLORS.white,
    backgroundColor: COLORS.white,
  },
});
