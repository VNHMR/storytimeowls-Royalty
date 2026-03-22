import React from "react";
import { useEffect, useState } from "react";
import {
  Alert,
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
import { em, hm, W } from "../constants/uivar";
import { Picker } from "@react-native-picker/picker";
import SelectListModal from "./SelectListModal";
import { useNavigation, useIsFocused } from "@react-navigation/native";

const FamilyProfile = ({ route, navigation }) => {
  const isFocused = useIsFocused();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [modalVisible, setModalVisible] = useState(false);
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [fAdmin, setFAdmin] = useState("");

  var familyAdminID, familyAdmin, familyID, familyName, pin;
  const [familyDetails, setFamilyDetails] = useState([]);
  var [myFamilyData, setMyFamilyData] = useState();
  var [userData, setUserData] = useState([]);
  var [allFamilyData, setAllFamilyData] = useState([]);
  var [connFamily, setConnFamily] = useState([]);
  var [hasReaders, setHasReaders] = useState(false);
  var [isOwnedSubs, setIsOwnedSubs] = useState(false);
  const [token, setToken] = useState();
  const { FamilyReaders } = route.params;
  const { userItem } = route.params;
  const { AvatarID } = route.params;
  const { flag } = route.params;
  const { width } = Dimensions.get("window");
  const [selectedValue, setSelectedValue] = useState([]);
  const [familyData, setFamilyData] = useState({
    FamilyID: "",
    FamilyName: "",
    FamilyAvatarID: "1",
    PIN: "",
    FamilyAdminID: "",
    FirstName: "",
    LastName: "",
    Mobile: "",
    Email: "",
  });

  const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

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
    let pin = /^[0-9]\d{5}$/;
    console.log("PIN Valid   ", String(value).length);
    return pin.test(value);
  };

  useEffect(() => {
    fetchData();
  }, [isFocused]);

  async function fetchData() {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    const allFamilyData = await common.getAsyncVal("FamilyDetails");
    const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
    var familyAdminData = await common.getAsyncVal("FamilyAdminData");

    setToken(loggedUser.token);
    setUserData(loggedUserData);
    setAllFamilyData(allFamilyData);
    setConnFamily(connFamilyInfo);
    setMyFamilyData(familyAdminData);
    if (isFocused) {
      familyAdminData = await common.getAsyncVal("FamilyAdminData");
      const famSubs = await common.getAsyncVal("FamilySubscription");

      if (
        famSubs &&
        Number(famSubs.UserID) === Number(loggedUserData.UserID) &&
        famSubs.SubscriptionStatus == "Active" &&
        familyAdminData.SubscriptionStatus == "Active" // familyAdmin.SubscriptionStatus is for double check
      ) {
        isOwnedSubs = true;
        setIsOwnedSubs(true);
      } else {
        isOwnedSubs = false;
        setIsOwnedSubs(false);
      }
    }

    const familyDataCh = allFamilyData.filter(
      (allFamilyData) =>
        allFamilyData.MemberUserID !== loggedUserData.UserID &&
        allFamilyData.IsChildren == 0 &&
        allFamilyData.IsACTIVE == 1
    );
    setFamilyDetails(familyDataCh);
    // Reader count is required for authority change permission while using DELETE ACCOUNT.
    // FamilyReaders available, so sending here directly.
    if (FamilyReaders && FamilyReaders.length > 0) {
      hasReaders = true;
      setHasReaders(true);
      setupKeyValue(FamilyReaders);
    } else if (familyDataCh && familyDataCh.length > 0) {
      await loadFamilyReaders(
        familyDataCh,
        loggedUserData.FamilyID,
        loggedUser.token
      );
    }
    // setupKeyValue(familyDataCh);

    console.log("FLAG---   ", flag);
    if (userItem) {
      // flag == "EDIT"
      //   ? (familyAdmin = familyAdminData.FirstName)
      //   : (familyAdmin = userItem.FullName);
      flag == "EDIT"
        ? (familyAdminID = familyAdminData.FamilyAdminID)
        : (familyAdminID = userItem.UserID);
      flag == "EDIT"
        ? (familyID = allFamilyData[0].FamilyID)
        : (familyID = null);
      flag == "EDIT" ? (fAdmin = familyAdminData.FirstName) : null;
      setFamilyData({
        FamilyID: familyID,
        FamilyName: userItem.FamilyName,
        FamilyAvatarID: userItem.FamilyAvatarID,
        PIN: userItem.PIN,
        FamilyAdminID: familyAdminID,
        FirstName: userItem.FullName,
        LastName: "",
        Mobile: userItem.Mobile,
        Email: userItem.Email,
      });
    }
  }

  const updateFamilyData = async (token, familyData) => {
    try {
      if (Object.keys(selectedValue).length > 0) {
        (familyData.FamilyID = selectedValue.FamilyID),
          (familyData.FamilyAdminID = selectedValue.MemberUserID),
          (familyData.FirstName = selectedValue.FullName),
          (familyData.Email = selectedValue.EMail);
      }
      var response = await coreService.updateFamily(token, familyData);
      if (response.data.success === true) {
        if (userData.UserID != familyData.FamilyAdminID) {
          await coreService
            .updateUserTypesData(
              token,
              userData.UserID,
              familyData.FamilyAdminID,
              familyData.FamilyID
            )
            .then(async (resUserData) => {
              if (resUserData.data.success === true) {
                await common.setAsyncVal(
                  "LoggedUserData",
                  resUserData.data.user
                );
                var newAdminDetails = familyDetails.filter(
                  (x) => x.MemberUserID == familyData.FamilyAdminID
                );
                var respAdminDetails = await coreService.updateFamilyDetails(
                  token,
                  newAdminDetails[0],
                  1
                );
                await coreService.updateRequestAdmin(token, familyData);
                if (respAdminDetails.data.success === true) {
                  // await getFamily(token, familyData.FamilyID);
                  await getConnFamList(token, familyData.FamilyAdminID);
                }
              }
            });
        }
        // await getFamily(token, familyData.FamilyID);    // First API call on ParentHome Screen
        common.showAlertMsg(
          "Updated",
          "Family Updated Successfully",
          "success",
          3000
        );
        await navigation.navigate("ParentHome", { defaultHeader: 1 });
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const createFamilyData = async (userData, familyData) => {
    try {
      var response = await coreService.createReaderOwnFamily(
        userData,
        familyData,
        token
      );
      if (response.data.success === true) {
        common.showAlertMsg(
          "Success",
          "Family Created Successfully. Please login to setup",
          "success",
          3000
        );
        navigation.navigate("Login");
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  async function loadFamilyReaders(familyDetails, userfamilyID, token) {
    try {
      const familyReaderIDs = familyDetails.map((item) => item.MemberUserID);
      await coreService
        .getFamilyReaderData(familyReaderIDs, userfamilyID, token)
        .then((readerdata) => {
          if (readerdata.data.length > 0) {
            setHasReaders(true);
            setupKeyValue(readerdata.data);
          } else {
            setHasReaders(false);
            console.log("-----No reader Data--------- ");
          }
        });
    } catch (error) {
      console.log(error);
    }
  }

  function validate(token, familyData) {
    if (!validateName(familyData.FamilyName)) {
      createAlertHandler("nameError");
    } else if (!validatePIN(familyData.PIN)) {
      createAlertHandler("PINError");
    } else if (!familyData.Email) {
      createAlertHandler("emailErrorEmpty");
    } else if (!validateEmail(familyData.Email)) {
      createAlertHandler("emailError");
      // } else if (!validateContact(familyData.Mobile)) {
      //   createAlertHandler("contactError");
    } else if (!AvatarID) {
      createAlertHandler("imageError");
    } else {
      console.log("IMAGEPATH---  ", AvatarID);
      familyData.FamilyAvatarID = AvatarID;
      if (flag == "EDIT") {
        console.log("UPDATE");
        updateFamilyData(token, familyData);
      } else {
        console.log("ADD FAMILY");
        createFamilyData(userData, familyData);
      }
      // saveImage(familyData, resourcePath);
      // updateFamilyData(token, familyData);
    }
  }

  const getFamily = async (Token, FamilyID) => {
    try {
      var apiResponse = await coreService.getFamily(Token, FamilyID);
      await common.setAsyncVal("FamilyAdminData", apiResponse.data[0]);
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getConnFamList = async (Token, UserID) => {
    try {
      var apiResponse = await coreService.getFamilyList(Token, UserID);
      const familyList = apiResponse.data;
      await common.setAsyncVal("FamilyConnections", familyList);
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const createAlertHandler = (type) => {
    switch (type) {
      case "error":
        console.log("ERROR- ", type);
        common.showAlertMsg("ERROR", "Something went wrong", "danger", 3000);
        break;
      case "imageError":
        common.showAlertMsg(
          "Warning",
          "Please select a family image.",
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
          "Please Enter Your Family Display Name",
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
          "Please Enter 6 Digit Numeric PIN",
          "warning",
          3000
        );
        break;
    }
  };

  const CancelSubscription = () =>
    Alert.alert(
      "Cancel Subscription",
      "You must cancel your subscription first. Do you want to proceed?  ",
      [
        {
          text: "No",
          onPress: () => navigation.navigate("ProfileManagement"),
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => navigation.navigate("TokenDetails"),
          // navigation.navigate("Subscription")
        },
      ]
    );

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
            width: 90 * em,
            height: 90 * em,
            borderRadius: 45 * em,
            borderColor: COLORS.white,
            borderWidth: 2 * em,
            alignSelf: "center",
            // alignItems: "center",
          }}
        >
          <TouchableOpacity
            style={{
              alignSelf: "center",
              // backgroundColor:COLORS.primary
            }}
            onPress={() => {
              console.log("Clicked Select File");
              navigation.navigate("AvatarImageUpload", {
                currAvatar: myFamilyData ? myFamilyData.FamilyAvatarID : null,
                screenName: "FamilyProfile",
                flag: flag,
              });
              // selectFile();
              // openCamera()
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

  // Modal Methods
  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }

  // For SelectListModal
  function setupKeyValue(obj) {
    console.log("PAIR- ", pair);
    var name = [];
    var id = [];
    var pic = [];
    var fullName = [];
    var email = [];

    id = obj.map(function (o) {
      return o.UserID;
    });
    name = obj.map(function (o) {
      return o.FullName;
    });
    pic = obj.map(function (o) {
      return o.AvatarID;
    });
    fullName = obj.map(function (o) {
      return o.FullName;
    });
    email = obj.map(function (o) {
      return o.Email;
    });
    const pair = id.map((id, index) => {
      return {
        Key: id,
        Value1: name[index],
        Value2: pic[index],
        Value3: fullName[index],
        Value4: email[index],
      };
    });
    console.log("PAIR- ", pair);
    setFamilyKeyValuePair(pair);
  }

  function setNewFamilyAdmin(selectedItem) {
    setFAdmin(selectedItem.Value3);
    (familyData.FamilyAdminID = selectedItem.Key),
      (familyData.FirstName = selectedItem.Value3),
      (familyData.Email = selectedItem.Value4);
  }

  //   let familyMembers = familyDetails.map( (member) => {
  //     console.log(member);
  //     return <Picker.Item key={member.MemberUserID} value={member.FullName} label={member.FullName} />
  // });

  function renderTitle() {
    return (
      <View
        style={{
          paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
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
        <View style={{ flex: 1 }}>
          <Text
            style={{ ...FONTS.h2, color: COLORS.white, marginLeft: 16 * hm }}
          >
            Family Details
          </Text>
        </View>
        {connFamily && connFamily.length > 0 ? (
          <></>
        ) : (
          <View
            style={{
              justifyContent: "center",
              alignItems: "flex-end",
              marginRight: 16 * hm,
            }}
          >
            <TouchableOpacity
              style={{ marginLeft: SIZES.padding }}
              onPress={() => navigation.navigate("Invitations")}
            >
              <Image
                source={icons.owlLetterBlue}
                resizeMode="contain"
                style={{
                  width: 37 * em,
                  height: 37 * em,
                  borderRadius: (37 * em) / 2,
                  // tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  function renderEditFamilyProfile1() {
    let familyMembers = familyDetails.map((member) => {
      return (
        <Picker.Item
          style={styles.pickerItem}
          key={member.MemberUserID}
          value={member}
          label={member.FullName}
        />
      );
    });

    return (
      <View style={[styles.container, { width: width }]}>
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
            placeholder="Family Display Name"
            textContentType="familyName"
            defaultValue={userItem.FamilyName}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            maxLength={40}
            keyboardType="default"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, FamilyName: value })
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
            placeholder="PIN"
            maxLength={6}
            defaultValue={flag == "EDIT" ? userItem.PIN + "" : ""}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            keyboardType="number-pad"
            returnKeyType="done"
            onChange={(value) =>
              setFamilyData({ ...familyData, PIN: value.nativeEvent.text })
            }
          />
        </View>

        {/* {familyDetails.map((item, index) => ( */}

        {flag == "EDIT" && hasReaders ? (
          <View
            style={{
              marginStart: 4,
              marginEnd: 16,
              marginBottom: 4,
              marginTop: 8,
            }}
          >
            <TouchableOpacity
              style={styles.buttonAdmin}
              onPress={() => {
                isOwnedSubs ? CancelSubscription() : setModalVisible(true);
              }}
            >
              {!fAdmin ? (
                <Text style={styles.textAdmin}>Change Family Admin</Text>
              ) : (
                <Text style={styles.textAdmin}>{fAdmin}</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : null}
        {/*  ))} */}
      </View>
    );
  }

  function renderEditFamilyProfile2() {
    return (
      <View style={[styles.container, { width: width }]}>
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
            editable={false}
            textContentType="familyName"
            keyboardType="default"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, FirstName: value })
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
            placeholder="Mobile"
            defaultValue={userItem.Mobile}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            textContentType="telephoneNumber"
            maxLength={10}
            keyboardType="phone-pad"
            returnKeyType="done"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, Mobile: value })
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
            defaultValue={userItem.Email}
            placeholderTextColor={COLORS.lightGray4}
            disableFullscreenUI={true}
            editable={false}
            textContentType="emailAddress"
            maxLength={40}
            keyboardType="email-address"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, Email: value })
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
          style={styles.buttonSubmit}
          onPress={() => {
            console.log("###FAMILY DATA--- ", familyData);
            validate(token, familyData);
          }}
        >
          <Text style={styles.text}>SUBMIT</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    // <View style={{ flex: 1, backgroundColor: COLORS.black }}>
    //   {/* Header Section */}
    //   <View style={{ height: 50, marginTop: SIZES.radiusLow }}>{renderTitle()}</View>

    //   {/* Body Section */}
    //   <ScrollView style={{ marginTop: SIZES.radiusLow }}>
    //     <View>{renderEditFamilyProfile()}</View>
    //   </ScrollView>
    // </View>
    <View style={[styles.containerCol, { width: width }]}>
      <View style={[styles.container, { width: width }]}>
        <View
          style={{ height: 100 * hm, marginTop: SIZES.radiusLow, width: width }}
        >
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
            style={[
              styles.container,
              { width: width, marginHorizontal: 50 * em },
            ]}
          >
            {renderEditFamilyProfile2()}
          </View>
          <View
            style={[
              styles.container,
              { width: width, marginHorizontal: 50 * em },
            ]}
          >
            {renderEditFamilyProfile1()}
          </View>
          {/* <View style={[styles.container, { width: width }]}>
          {renderEditFamilyProfile3()}
        </View> */}
          <View
            style={{
              marginTop: 25 * hm,
              marginRight: 120 * em,
              alignItems: "center",
            }}
          >
            {renderButton()}
          </View>
          <SelectListModal
            ModalClosed={OnModalClosed}
            isVisible={modalVisible}
            item={familyKeyValuePair}
            OnSelectionChanged={setNewFamilyAdmin}
            currentlySelectedItem={currentlySelectedItem}
          />
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
};

export default FamilyProfile;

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
  textAdmin: {
    height: 30 * hm,
    width: 170 * em,
    textAlign: "left",
    justifyContent: "center",
    borderRadius: SIZES.radiusLow,
    fontFamily: "Roboto-bold",
    fontWeight: "bold",
    color: COLORS.lightGray4,
  },
  buttonAdmin: {
    height: 100 * hm,
    width: 180 * em,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8 * hm,
    paddingLeft: 8 * em,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLow,
  },
  buttonSubmit: {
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

// function renderEditFamilyProfile3() {
//   return (
//     <View style={[styles.container, { width: width }]}>
//       <View
//         style={{
//           marginStart: 24,
//           marginEnd: 4,
//           marginBottom: 4,
//           marginTop: 8,
//         }}
//       >
//         {/*  <TextInput
//           style={styles.textInput}
//           maxLength={40}
//           placeholder="Last Name"
//         //  defaultValue={userItem.LastName}
//           placeholderTextColor={COLORS.lightGray4}
//           disableFullscreenUI={true}
//           textContentType="familyName"
//           keyboardType="default"
//           onChangeText={(value) =>
//             setFamilyData({ ...familyData, LastName: value })
//           }
//         /> */}
//       </View>
//       <View
//         style={{
//           marginStart: 4,
//           marginEnd: 4,
//           marginBottom: 4,
//           marginTop: 8,
//         }}
//       >
//         {/*  <TextInput
//           style={styles.textInput}
//           placeholder="Reader Display Name"
//          // defaultValue={userItem.FirstName}
//           placeholderTextColor={COLORS.lightGray4}
//           disableFullscreenUI={true}
//           maxLength={40}
//           keyboardType="default"
//           onChangeText={(value) =>
//             setFamilyData({ ...familyData, ReaderDisplayName: value })
//           }
//         /> */}
//       </View>
//       <View
//         style={{
//           marginStart: 4,
//           marginEnd: 16,
//           marginBottom: 4,
//           marginTop: 8,
//         }}
//       >
//         {/*  <TextInput
//           style={styles.textInput}
//           placeholder="Mobile"
//          // defaultValue={userItem.Mobile}
//           placeholderTextColor={COLORS.lightGray4}
//           disableFullscreenUI={true}
//           textContentType="telephoneNumber"
//           maxLength={10}
//           keyboardType="phone-pad"
//           onChangeText={(value) =>
//             setFamilyData({ ...familyData, Mobile: value })
//           }
//         /> */}
//       </View>
//     </View>
//   );
// }
