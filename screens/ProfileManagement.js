import React from "react";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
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
  Modal,
} from "react-native";
import coreService from "../services/coreService";
import common from "../services/common";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
import styling from "../constants/styling";
import _ from "underscore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { showMessage, hideMessage } from "react-native-flash-message";
import { useFocusEffect } from "@react-navigation/native";
import config from "../config.json";
import ConfirmationModal from "./ConfirmationModal";
var familyID, token, userID, familyAdminID;

// export default function ProfileManagement() {
const ProfileManagement = ({ route, navigation }) => {
 // const navigation = useNavigation();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [isEnabled, setIsEnabled] = useState(false);
  const toggleSwitch = () => setIsEnabled((previousState) => !previousState);
  const [familyData, setFamilyData] = useState([]);
  const [familyList, setFamilyList] = useState([]); // from FamilyDetail API
  const [loggedUser, setLoggedUser] = useState([]);
  var [userData, setUserData] = useState([]);
  const [familyAdminData, setFamilyAdminData] = useState([]); // from Family API
  var [childItem, setChildItem] = useState([]);
  const [readerItem, setReaderItem] = useState([]);
  const [fCMemberItem, setFCMemberItem] = useState([]);
  const [myFamilyID, setMyFamilyID] = useState();
  const [otherFamilyID, setOtherFamilyID] = useState();
  const [otherFamily, setOtherFamily] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [confModalVisible, setConfModalVisible] = useState(false);
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  var [adminView, setAdminView] = useState(false);
  const [readerView, setReaderView] = useState(true);
  const [editView, setEditView] = useState(false);
  const [nickName, setNickName] = useState();
  const [readerFamilyData, setReaderFamilyData] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [childFamilyData, setChildFamilyData] = useState({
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

  useFocusEffect(
    React.useCallback(() => {
      getLoggedInUser();
    }, [])
  );

  var loggedUserData = [];
  // var familyID, token, userID;
  const getLoggedInUser = async () => {
    try {
      var loggedUser = await common.getAsyncVal("LoggedUser");

      setLoggedUser(loggedUser);
     await getLatestUserData(loggedUser.token);
      console.log("loggedUserData- ", loggedUserData);
      familyID = loggedUserData.FamilyID;
      userID = loggedUserData.UserID;
      token = loggedUser.token;

      setMyFamilyID(loggedUserData.FamilyID);

      if (familyID) {
        await callFamilyData(familyID);
      } else {
        common.showAlertMsg(
          "No Family Found",
          "Please create family or join other family by requesting invite.",
          "warning",
          2000
        );
      }
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

 async function callFamilyData(familyID) {
  await getFamily(token, familyID);
  await getFamilyDetails(token, familyID);
  await getFamilyConnections(token, userID, familyID);
  console.log("ADMIN VIEW-  ", adminView);
  await getFamiliesList(token, userID, familyID);
  }

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      //console.log("Inside getFamilyDetails");
      await coreService.getFamilyDetails(Token, FamilyID)
      .then(async (apiResponse) => {
     // console.log("Whole Family Details  ---   ", apiResponse.data);
     //console.log("common.setAsyncVal(CompleteFamilyDetail,");
      await common.setAsyncVal("CompleteFamilyDetail", apiResponse.data);
      const familyDetails = apiResponse.data.filter((obj) => obj.IsACTIVE == 1);
      setFamilyData(familyDetails);

      //console.log("common.setAsyncVal(FamilyDetails,");
      await common.setAsyncVal("FamilyDetails", familyDetails);

      const childItems = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
      );
     
      setChildItem(childItems);
      //console.log("common.setAsyncVal(ChildrenData,");
      await common.setAsyncVal("ChildrenData", childItems);
      const readerItems = familyDetails.filter(
        (familyDetails) => familyDetails.IsReader == 1 && familyDetails.IsACTIVE == 1
      );
      //console.log("common.setAsyncVal(setReaderItem,");
      setReaderItem(readerItems);
    })
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  // Required for Admin-change/Authority transfer case.
  const getLatestUserData = async (Token) => {
    try {
     await coreService.getLoggedInUserData(Token)
      .then(async (resUserData) => {
      await common.setAsyncVal("LoggedUserData", resUserData.data[0]);
      setUserData(resUserData.data[0]);
      loggedUserData = resUserData.data[0];
     }
  );
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getFamily = async (Token, FamilyID) => {
    try {
     await coreService.getFamily(Token, FamilyID)
      .then(async (apiResponse) => {
      setFamilyAdminData(apiResponse.data[0]);
      await common.setAsyncVal("FamilyAdminData", apiResponse.data[0]);
      if (userID == apiResponse.data[0].FamilyAdminID) {
        adminView = true;
        setAdminView(true);
      }
    });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getFamilyConnections = async (Token, UserID, FamilyID) => {
    try {
      var fCMemberItem;
      await coreService.getFamilyConnections(Token, UserID)
      .then((apiResponse) => {
      const familyConnections = apiResponse.data;
      setFamilyData(familyConnections);
      adminView ? 
      fCMemberItem = familyConnections.filter((familyConnections) => familyConnections.FamilyID != FamilyID)
      :
      fCMemberItem = apiResponse.data;
      setFCMemberItem(fCMemberItem);
      });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

 const getFamiliesList = async (Token, UserID, FamilyID) => {
    try {
      await coreService.getFamilyList(Token, UserID)
      .then(async (apiResponse) => {
      const familyList = apiResponse.data;
      setFamilyList(familyList);
      if ( familyList && familyList.length>0 ){
      await common.setAsyncVal("FamilyConnections", familyList);
      adminView ? 
      // var newFamily = familyList.filter(
      //   (familyList) => familyList.FamilyID != FamilyID);
      setOtherFamily(familyList.filter((familyList) => familyList.FamilyID != FamilyID))
      :
      setOtherFamily(familyList);
      }
      else {
        setTimeout(() => {
          common.showAlertMsg(
            "No Family Found",
            "Please create family or join other family by accepting invite.",
            "warning",
            3000
          );

          navigation.navigate("FamilyProfile", {
            userItem: userData,
            flag: "ADD",
          });
        }, 3000);

        console.log("Create Reader's Family--  ", userData);
      }
    });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

 const setChildNameEdit = (item, index) => {
    setSelectedIndex(index);
    setEditView(true);
  };

 const updateChildNickName = async (item) => {
    try {
      (childFamilyData.FamilyDetailsID = item.FamilyDetailsID),
        (childFamilyData.MemberUserID = item.MemberUserID),
        (childFamilyData.FullName = item.FullName),
        (childFamilyData.FamilyID = item.FamilyID),
        (childFamilyData.AvatarID = item.AvatarID),
        (childFamilyData.NickName = nickName),
        (childFamilyData.isActive = 1),
        (childFamilyData.isAdmin = 0),
        (childFamilyData.isReader = 0),
        (childFamilyData.isChildren = 1);

      // console.log("Child Family Data   ---", childFamilyData);
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData
      );
      if (responseUpdateFamily.data.success === true) {
        setSelectedIndex(null);
        setEditView(false);
        getFamilyDetails(token, childFamilyData.FamilyID);
        // setChildFamilyData(null);
        console.log(
          "Updated Child Family Data   ---",
          responseUpdateFamily.data.data
        );
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          2000
        );
      }
    }
  };

  const deleteUserReq = async (token, familyID, userID, isChild) => {
    try {      
      await coreService.updateDelUserReqStatus(token, familyID, userID, isChild)
      .then((res) => {
        console.log("res : " + JSON.stringify(res.data));
      });
   
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const deleteItemById = (id) => {
    console.log("MemberUserID   ", id);
    const filteredChildData = childItem.filter((obj) => obj.MemberUserID !== id);
    const filteredReaderData = readerItem.filter((obj) => obj.MemberUserID !== id);
  
    setChildItem(filteredChildData);
    setReaderItem(filteredReaderData);
  };

 const deleteItem = async (item, isFamily ) => {
    try {
      (childFamilyData.FamilyDetailsID = item.FamilyDetailsID),
        (childFamilyData.MemberUserID = item.MemberUserID),
        (childFamilyData.FullName = item.FullName),
        (childFamilyData.FamilyID = item.FamilyID),
        (childFamilyData.NickName = item.NickName),
        (childFamilyData.isActive = 0),
        (childFamilyData.isAdmin = 0),
        (childFamilyData.isReader = item.IsReader),
        (childFamilyData.isChildren = item.IsChildren);

        if(!isFamily){
          (childFamilyData.AvatarID = item.AvatarID)
        }
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData, 0
      );
      if (responseUpdateFamily.data.success === true) {
        console.log( "Deleted Data   ---", responseUpdateFamily.data.data );

        deleteItemById(item.MemberUserID);
      if(!isFamily){
        if(item.IsChildren)
        {       
          await deleteUserReq(loggedUser.token,userData.FamilyID, item.MemberUserID, item.IsChildren);
        }
        else
        {
          await deleteUserReq(loggedUser.token,userData.FamilyID, item.MemberUserID);
        }
      }
      else{
          await deleteUserReq(loggedUser.token,item.FamilyID, userData.UserID);
      }
      //console.log("Aftert deleteUserReq");
        await common.showAlertMsg(
          "Updated",
          "Deleted Successfully",
          "success",
          2000
        );
        //console.log("Before getFamilyDetails");
        await getFamilyDetails(loggedUser.token, userData.FamilyID);       
      }
      if (responseUpdateFamily.data.success === true && isFamily){
        //console.log("Before getFamilyConnections");
        await getFamilyConnections(loggedUser.token, userData.UserID, userData.FamilyID);
        //console.log("Before getFamiliesList");
        await getFamiliesList(loggedUser.token, userData.UserID, userData.FamilyID);
        //console.log("After getFamiliesList");
       // await common.setAsyncVal("ChildrenData", childItem);
        }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          2000
        );
      }
    }
  };

 const updateChild = async (item) => {
    try {
      // console.log("Child Data   ---", childData);
      var response = await coreService.updateUser(childData);

      if (response.data.success === true) {
        const savedChild = response.data.user;
        //  console.log("savedChild  --", savedChild);
        setChildFamilyData({
          ...childFamilyData,
          MemberUserID: savedChild.UserID,
          FullName: savedChild.FullName,
          FamilyID: savedChild.FamilyID,
          AvatarID: savedChild.AvatarID,
          NickName: nickName,
          IsACTIVE: "1",
          isAdmin: 0,
          isReader: 0,
          isChildren: 1,
        });

        setTimeout(() => {
          //console.log("Child Family Data   ---", childFamilyData);
          updateFamilyDetail(childFamilyData);
        }, 3000);
      }
    } catch (error) {
      if (error.response.status == 401 || error.response.status == 400) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          2000
        );
      }
    }
  };

  const validateName = (item) => {
    let name = /^[a-zA-Z]{3,40}$/;
    var result = name.test(nickName);
    if (result) {
      console.log("updateChildNickName");
      updateChildNickName(item);
    } else {
      common.showAlertMsg(
        "Warning",
        "Please Enter Correct Name. You can use Text only",
        "warning",
        3000
      );
    }
  };

  function OnConfModalClosed() {
    setConfModalVisible(false);
  }

  // const LineDivider = () => {
  //   return (
  //     <View
  //       style={{
  //         borderBottomColor: COLORS.white,
  //         borderBottomWidth: 1,
  //         width: 500 * em,
  //         marginStart: 8,
  //         marginTop: 16,
  //       }}
  //     />
  //   );
  // };

  function renderTitle() {
    return (   
        <View
          style={{
            flex: 1,
            paddingHorizontal: SIZES.padding,
            flexDirection: "row",
            height: 50 * hm,
          }}
        >
          <View
            style={{
              flexDirection: "row", //marginRight:60*em
            }}
          >
            <TouchableOpacity
              style={{ alignSelf:"center"}}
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

            <Text style={{ ...FONTS.h2, color: COLORS.white, marginLeft: 16, alignSelf:"center" }}>
              Family Information 
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              // marginLeft:32*em,
              // backgroundColor:COLORS.lightGray4
            }}
          >
            {/*  REFRESH ICON CODE */}
           {/*  <Modal
              style={{
                ...Platform.select({
                  ios: { zIndex: 480 },
                  android: { elevation: 400 },
                }),
                color: "white",
              }}
              animationType="fade"
              transparent={true}
              supportedOrientations={["portrait", "landscape"]}
              visible={modalVisible}
              onRequestClose={() => {
                setModalVisible(!modalVisible);
              }}
            >
              <View style={styles.centeredView}>
                <View style={styles.modalView}>
                  <TouchableOpacity
                    onPress={() => {
                      setModalVisible(!modalVisible);
                    }}
                  >
                    <Image
                      source={icons.close_icon}
                      style={{
                        // backgroundColor:COLORS.darkRed,
                        alignSelf: "flex-end",
                        //marginBottom: 8*em,
                        width: 20,
                        height: 20,
                        tintColor: COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                  {otherFamily.length>0 ?
                  otherFamily.map((item, index) => (
                    <TouchableOpacity
                      onPress={() => {
                        callFamilyData(item.FamilyID);
                        setModalVisible(!modalVisible);
                      }}
                    >
                      <View
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          flexDirection: "column",
                        }}
                      >
                        <View
                          key={item.FamilyID}
                          style={[
                            styles.modalItem,
                            // { backgroundColor: item.backgroundColor },
                          ]}
                        >
                          <Image
                            //source={item.Avatar}
                            source={icons.child3_icon}
                            style={{
                              marginLeft: 4,
                              width: 30,
                              height: 30,
                              tintColor: COLORS.white,
                            }}
                          />
                          <Text style={styles.modalText}>
                            {item.FamilyName}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))
                  :
                  <Text style={styles.bodyText}>No Family Connections</Text>
                }
                </View>
              </View>
            </Modal>
            <TouchableOpacity
              style={{
                marginRight: 16 * em,
                backgroundColor: COLORS.black,
              }}
              onPress={() => {
                setModalVisible(true);
              }}
            >
              <Image
                source={icons.change_user_icon}
                resizeMode="cover"
                style={{
                  width: 30,
                  height: 35,
                  backgroundColor: COLORS.black,
                  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity> */}
          </View>
        </View>      
    );
  }

  function renderFamilyProfile() {
    var pic = null, userPhoto ;
     
      if(familyAdminData.FamilyAvatarID != 1 && familyAdminData.FamilyAvatarID != null)
      {
        pic= userImagePath + familyAdminData.FamilyAvatarID;
        userPhoto = {uri: pic} ;
      }
     else
     {  userPhoto = icons.family_icon; }
     
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          paddingHorizontal: SIZES.paddingLow,
          paddingVertical: 0,
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-between",
            height: 40,
            backgroundColor: COLORS.secondary,
            borderRadius: SIZES.radius,
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-start",
              marginStart: 16,
            }}
          >
            <Image
             source={ userPhoto }
             // resizeMode="contain"
              style={{
                width: 40,
                height: 40,
                borderRadius: 40/2,
              }}
            />
            <Text
              style={{
                ...FONTS.h2,
                // color: COLORS.royalBlue,
                width: 250 * em,
                marginLeft: SIZES.base,
                // ...FONTS.body3,
                color: COLORS.white,
              }}
            >
              {familyAdminData.FamilyName}
            </Text>
          </View>

          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              // marginLeft:32*em,
              // backgroundColor:COLORS.lightGray4
            }}
          >
            <Modal
              style={{
                ...Platform.select({
                  ios: { zIndex: 480 },
                  android: { elevation: 400 },
                }),
                color: "white",
              }}
              animationType="fade"
              transparent={true}
              supportedOrientations={["portrait", "landscape"]}
              visible={modalVisible}
              onRequestClose={() => {
                setModalVisible(!modalVisible);
              }}
            >
              <View style={styles.centeredView}>
                <View style={styles.modalView}>
                  <TouchableOpacity
                    onPress={() => {
                      setModalVisible(!modalVisible);
                    }}
                  >
                    <Image
                      source={icons.close_icon}
                      style={{
                        // backgroundColor:COLORS.darkRed,
                        alignSelf: "flex-end",
                        //marginBottom: 8*em,
                        width: 20,
                        height: 20,
                        borderRadius: 20/2,
                        tintColor: COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                  {otherFamily.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        {
                          if (myFamilyID !== item.FamilyID)
                            setReaderView(false);
                          else setReaderView(true);
                        }
                        {
                          if (familyAdminID !== item.MemberUserID)
                            setAdminView(false);
                          else setAdminView(true);
                        }

                        callFamilyData(item.FamilyID);
                        setOtherFamilyID(item.FamilyID);
                        setModalVisible(!modalVisible);
                      }}
                    >
                      <View
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          flexDirection: "column",
                        }}
                      >
                        <View
                          key={item.FamilyID}
                          style={[
                            styles.modalItem,
                          ]}
                        >
                          <Image
                            source={
                              item.FamilyAvatarID == null || item.FamilyAvatarID == "1"
                                ? icons.user_icon
                                : { uri: userImagePath + item.FamilyAvatarID }
                            }
                            style={{
                              marginLeft: 4 * em,
                              width: 30 * em,
                              height: 30 * em,
                              backgroundColor: COLORS.royalBlue,
                              borderRadius: 30 / 2,
                            }}
                          />
                          <Text style={styles.modalText}>
                            {item.FamilyName}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Modal>
            {adminView ? (
              <TouchableOpacity
                style={{ marginRight: SIZES.margin3, alignSelf: "center" }}
                onPress={() => {
                  navigation.navigate("FamilyProfile", {
                    userItem: familyAdminData,
                    flag: "EDIT",
                    AvatarID : familyAdminData.FamilyAvatarID
                  });
                  setEditView(false);
                }}
              >
                <Image
                  source={icons.edit_icon}
                  resizeMode="contain"
                  style={{
                    tintColor: COLORS.white,
                    width: 25,
                    height: 25,
                  }}
                />
              </TouchableOpacity>
            ) 
            : 
            (
              <TouchableOpacity
                style={{ marginRight: SIZES.margin3, alignSelf: "center" }}
                onPress={() => {
                  navigation.navigate("FamilyProfile", {
                    userItem: userData,
                    flag: "ADD"
                  });
                  console.log("Create Reader's Family--  ", userData);
                  setEditView(false);
                }}
              >
                <Image
                  source={icons.my_family_icon}
                  resizeMode="contain"
                  style={{
                    tintColor: COLORS.white,
                    width: 25,
                    height: 25,
                  }}
                />
              </TouchableOpacity>
            ) 
          }


           {/*  <TouchableOpacity
              style={{
                marginRight: 16 * em,
                backgroundColor: COLORS.black,
              }}
              onPress={() => {
                {otherFamily.length>0 ?
                setModalVisible(true)
                :
                common.showAlertMsg(
                  "Info",
                  "No Family Connections Exist",
                  "info",
                  3000
                )}
              }}
            >
              <Image
                source={icons.change_user_icon}
                resizeMode="cover"
                style={{
                  width: 30,
                  height: 35,
                  backgroundColor: COLORS.secondary,
                  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity> */}
          </View>
          {/* Divider 
          <LineDivider />*/}
        </View>
      </View>
    );
  }

  function renderChildrenProfiles(nameArray) {
    var pic = null, userPhoto;
    const renderChild = ({ item, index }) => {
     
      if(item.AvatarID != 1 && item.AvatarID != null)
      {
        pic= userImagePath + item.AvatarID;
         userPhoto = {uri: pic} ;
      }
     else
     { 
      userPhoto = icons.child3_icon;
     }
      
      return (
        <View key={index} style={{ marginLeft: 8, paddingTop: 0 * em }}>
          <TouchableOpacity
            style={{
              marginLeft: 8,
              paddingRight: SIZES.padding,
            }}
            onPress={() => {
              if(adminView){
              navigation.navigate("ChildrenHome", { childData: item, AvatarID: item.AvatarID });
              setEditView(false);
              }
            }}
          >
            <Image
             source={userPhoto}
              style={{
                marginLeft: SIZES.paddingLow,
                width: 80,
                height: 80,
                borderRadius: 80/2,
              }}
            />
          </TouchableOpacity>
          {/* Child Name */}
          <View style={{ marginLeft: SIZES.margin3, alignSelf: "center" }}>
              <Text
                style={{
                  marginTop: SIZES.radius,
                  paddingRight: SIZES.padding,
                  ...FONTS.h3,
                  color: COLORS.white,
                }}
                numberOfLines={1}
              >
                {item.NickName}
              </Text>
          
          </View>
          {adminView ? (
            <View
              style={{
                marginLeft: SIZES.margin2,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => {
                 navigation.navigate("ChildrenProfile", {childItem: item, AvatarID: item.AvatarID});
                }}
              >
                <Image
                  source={icons.edit_icon}
                  style={{
                    width: 30,
                    height: 30,
                    margin: 10,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                setCurrentlySelectedItem(item);
                setConfModalVisible(true);
                }}
              >
                <Image
                  source={icons.delete_icon}
                  style={{
                    marginLeft: SIZES.base,
                    width: 30,
                    height: 30,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      );
    };
    return (
      <View style={{ flex: 1 }}>
        <View
          style={{
            // backgroundColor:COLORS.primary,
            // flex: 1,
            justifyContent: "center",
            padding: SIZES.paddingLow,
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              justifyContent: "space-between",
              height: 40,
              backgroundColor: COLORS.secondary,
              borderRadius: SIZES.radius,
            }}
          >
            <Text
              style={{
                marginLeft: SIZES.base,
                ...FONTS.body3,
                color: COLORS.white,
                justifyContent: "flex-start",
                fontWeight: "bold",
                alignSelf: "center",
                marginStart: SIZES.margin3,
              }}
            >
              Children Profiles
            </Text>

            {/*  <TouchableOpacity
              style={{ marginRight: SIZES.margin3, alignSelf: "center" }}
              onPress={() =>
                navigation.navigate("ChildrenProfile", { childItem: "" })
              }
            >
              <Image
                source={icons.add_icon}
                resizeMode="contain"
                style={{
                  tintColor: COLORS.white,
                  width: 25,
                  height: 25,
                }}
              />
            </TouchableOpacity> */}
            {/* Divider 
          <LineDivider />*/}
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              marginTop: SIZES.paddingLow,
              height: 160,
            }}
          >
            {adminView ? (
              <TouchableOpacity
                style={{
                  marginRight: SIZES.margin3,
                  marginLeft: SIZES.margin3,
                  alignSelf: "center",
                }}
                onPress={() =>
                 { 
                   navigation.navigate("ChildrenProfile", { childItem: "", AvatarID: null })
                   setEditView(false);
                 }
                }
              >
                <Image
                  source={icons.add_icon}
                  resizeMode="contain"
                  style={{
                    // backgroundColor:COLORS.royalBlue,
                    tintColor: COLORS.white,
                    width: 50,
                    height: 50,
                  }}
                />
              </TouchableOpacity>
            ) : null}
            <FlatList
              removeClippedSubviews ={true}
              data={nameArray}
              renderItem={renderChild}
              keyExtractor={(item) => item.FamilyDetailsID}
              horizontal
              showsHorizontalScrollIndicator={false}
            />
          </View>

          {/* {nameArray.map((item, index) => (
            <View>
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  marginStart: 16,
                }}
              >
                <Image
                  source={item.profile_pic}
                  key={index}
                  resizeMode="contain"
                  style={{
                    width: 30,
                    height: 30,
                  }}
                />
                <Text
                  key={item.index}
                  style={{
                    width: 250 * em,
                    marginLeft: SIZES.base,
                    ...FONTS.body3,
                    color: COLORS.white,
                  }}
                >
                  {item.name}
                </Text>
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    marginStart: 16,
                  }}
                >
                  <TouchableOpacity
                    style={{ marginLeft: 16 }}
                    onPress={() => navigation.navigate("ChildrenProfile")}
                  >
                    <Image
                      source={icons.edit_icon}
                      resizeMode="contain"
                      style={{
                        width: 25,
                        height: 25,
                        tintColor: COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ marginLeft: 8 }}
                    onPress={() => console.log("Child Delete")}
                  >
                    <Image
                      source={icons.delete_icon}
                      resizeMode="contain"
                      style={{
                        width: 30,
                        height: 30,
                        tintColor: COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                  <Switch
                    style={{ marginLeft: 4 }}
                    trackColor={{
                      false: COLORS.lightGray,
                      true: COLORS.royalBlue,
                    }}
                    key={index}
                    thumbColor={isEnabled ? COLORS.white : COLORS.white}
                    ios_backgroundColor="#3e3e3e"
                    onValueChange={toggleSwitch}
                    value={isEnabled}
                  />
                </View>
              </View>
            </View>
          ))}*/}
        </View>
        {/*  <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-start",
            marginStart: 16,
          }}
        >
          <TouchableOpacity
            style={{ marginLeft: 18 }}
            onPress={() => navigation.navigate("ChildrenProfile")}
          >
            <Image
              source={icons.add_icon}
              resizeMode="contain"
              style={{
                tintColor: COLORS.white,
                width: 25,
                height: 25,
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              marginLeft: SIZES.base,
              ...FONTS.body3,
              color: COLORS.white,
            }}
          >
            Add Child Profile
          </Text>
        </View> */}
      </View>
    );
    return renderItem;
  }

  function renderReaderProfiles(familyData) {
    var pic = null, userPhoto;
    // TODO: Optimize function code (2 return)
    const renderItem = ({ item, index }) => {
      
      if(item.AvatarID != 1 && item.AvatarID != null)
      {
        pic= userImagePath + item.AvatarID;
         userPhoto = {uri: pic} ;
       // console.log("UserPhoto--  ",userPhoto);
      }
     else
     { 
      userPhoto = icons.male2_user_icon;
      // console.log("DefaultPhoto--  ",item.AvatarID +"   "+userPhoto);
     }
      return (
        <View style={{ marginLeft: 8 * em, marginRight: SIZES.padding, }} key={index}>
          {/* <TouchableOpacity
            style={{
              marginLeft: 8,
              paddingRight: SIZES.padding,
              // backgroundColor:COLORS.primary
            }}
            onPress={
              () => console.log("Reader Clicked")
              // navigation.navigate("ChildrenProfile")
            }
          > */}
            <Image
              source={userPhoto} // HARDCODED
             // resizeMode="contain"
              style={{
                marginLeft: SIZES.padding,

                width: 80,
                height: 80,
                borderRadius: 80/2,
              }}
            />
          {/* </TouchableOpacity> */}
          {/* Child Name */}
          <View style={{ marginLeft: SIZES.margin3, alignSelf: "center" }}>
            <Text
              style={{
                marginTop: SIZES.radius,
                // paddingRight: SIZES.padding,
                ...FONTS.h3,
                color: COLORS.white,
                // maxWidth: 200 * em,
              }}
              numberOfLines={1}
            >
              {item.FullName}
            </Text>
          </View>
          {/* {adminView ? (
            <View
              style={{
                marginLeft: SIZES.margin2,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TouchableOpacity onPress={() => console.log("Reader Edited")}>
                <Image
                  source={icons.edit_icon}
                  style={{
                    width: 30,
                    height: 30,
                    margin: 10,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>
          
             <TouchableOpacity
             style={{
               marginLeft: 8 * em,
               paddingLeft: 30 * em,
               // backgroundColor:COLORS.primary
             }}
             onPress={
               () => {console.log("Reader Deleted");
                      deleteItem(item, 1, 0);
                   }
               // navigation.navigate("ChildrenProfile")
             }
             >
              <Image
                source={icons.delete_icon}
                style={{
                  marginLeft: SIZES.base,
                  width: 30,
                  height: 30,
                  tintColor: COLORS.white,
                }}
              />
              </TouchableOpacity>
            </View>
          ) : null } */}
           {adminView ? (
            <View
              style={{
                marginLeft: SIZES.margin2,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => {
                 navigation.navigate("ReaderProfile", {readerItem: item});
                }}
              >
                <Image
                  source={icons.edit_icon}
                  style={{
                    width: 30,
                    height: 30,
                    margin: 10,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                setCurrentlySelectedItem(item);
                setConfModalVisible(true);
                }}
              >
                <Image
                  source={icons.delete_icon}
                  style={{
                    marginLeft: SIZES.base,
                    width: 30,
                    height: 30,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      );
    };
    return (
      <View style={{ flex: 1 }}>
        {readerView ? (
          <View
            style={{
              // backgroundColor:COLORS.primary,
              // flex: 1,
              justifyContent: "center",
              padding: SIZES.paddingLow,
            }}
          >
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                justifyContent: "space-between",
                height: 40,
                backgroundColor: COLORS.secondary,
                borderRadius: SIZES.radius,
              }}
            >
              <Text
                style={{
                  marginLeft: SIZES.base,
                  ...FONTS.body3,
                  color: COLORS.white,
                  justifyContent: "flex-start",
                  fontWeight: "bold",
                  alignSelf: "center",
                  marginStart: SIZES.margin3,
                }}
              >
                Reader List
              </Text>
             
            </View>
            {/* Books */}
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                marginTop: SIZES.paddingLow,
                height: 160,
              }}
            >
            {adminView ? (
              <TouchableOpacity
                style={{
                  marginRight: SIZES.margin3,
                  marginLeft: SIZES.margin3,
                  alignSelf: "center",
                }}
                onPress={() =>
                 { 
                  navigation.navigate("GuestReaderInvite")
                   setEditView(false);
                 }
                }
              >
                <Image
                  source={icons.add_icon}
                  resizeMode="contain"
                  style={{
                    // backgroundColor:COLORS.royalBlue,
                    tintColor: COLORS.white,
                    width: 50,
                    height: 50,
                  }}
                />
              </TouchableOpacity>
            ) : null}

              <FlatList
                removeClippedSubviews ={true}
                data={familyData}
                renderItem={renderItem}
                keyExtractor={(item) => item.MemberUserID}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            </View>
            </View>
            ) : null}
            {/* {nameArray.map((item, index) => (
            <View>
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  marginStart: 16,
                }}
              >
                <Image
                  source={item.profile_pic}
                  key={index}
                  resizeMode="contain"
                  style={{
                    width: 30,
                    height: 30,
                  }}
                />
                <Text
                  key={item.index}
                  style={{
                    width: 250 * em,
                    marginLeft: SIZES.base,
                    ...FONTS.body3,
                    color: COLORS.white,
                  }}
                >
                  {item.name}
                </Text>
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    marginStart: 16,
                  }}
                >
                  <TouchableOpacity
                    style={{ marginLeft: 16 }}
                    onPress={() => navigation.navigate("ChildrenProfile")}
                  >
                    <Image
                      source={icons.edit_icon}
                      resizeMode="contain"
                      style={{
                        width: 25,
                        height: 25,
                        tintColor: COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ marginLeft: 8 }}
                    onPress={() => console.log("Child Delete")}
                  >
                    <Image
                      source={icons.delete_icon}
                      resizeMode="contain"
                      style={{
                        width: 30,
                        height: 30,
                        tintColor: COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                  <Switch
                    style={{ marginLeft: 4 }}
                    trackColor={{
                      false: COLORS.lightGray,
                      true: COLORS.royalBlue,
                    }}
                    key={index}
                    thumbColor={isEnabled ? COLORS.white : COLORS.white}
                    ios_backgroundColor="#3e3e3e"
                    onValueChange={toggleSwitch}
                    value={isEnabled}
                  />
                </View>
              </View>
            </View>
          ))}*/}
        {/*  <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-start",
            marginStart: 16,
          }}
        >
          <TouchableOpacity
            style={{ marginRight: 18 }}
            onPress={() => navigation.navigate("GuestReaderInvite")}
          >
            <Image
              source={icons.link_icon}
              resizeMode="contain"
              style={{
                tintColor: COLORS.white,
                width: 25,
                height: 25,
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              marginLeft: SIZES.base,
              ...FONTS.body3,
              color: COLORS.white,
            }}
          >
            Add Child Profile
          </Text>
        </View> */}
      </View>
    );
  }

  var headerData = _.keys(
    _.countBy(otherFamily, function (otherFamily) {
      return otherFamily.FamilyName;
    })
  );
  
 function suitableImage(item, dp){
 
  var pic = null, userPhoto;
  var avatar;
  {dp == icons.family_icon ? avatar = item.FamilyAvatarID : avatar = item.AvatarID}
  
  if(avatar != 1 && avatar != null)
  {
    pic= userImagePath + avatar;
     userPhoto = {uri: pic} ;
  }
 else
 { 
  userPhoto = dp;
 }
 return userPhoto;
 }

  function FamilyConnReq() {
    return (
      <View style={{ flex: 1 }}>
        <View 
        style={{
        paddingHorizontal: SIZES.paddingLow,
        }}>
        
         <View
            style={{
              flex: 1,
              flexDirection: "row",
              justifyContent: "space-between",
              height: 40,
              backgroundColor: COLORS.secondary,
              borderRadius: SIZES.radius,
            }}
          >
            <Text
              style={{
                marginLeft: SIZES.base,
                ...FONTS.body3,
                color: COLORS.white,
                justifyContent: "flex-start",
                fontWeight: "bold",
                alignSelf: "center",
                marginStart: SIZES.margin3,
              }}
            >
            Family Connections {userData.FullName} can read to:
            </Text>
            <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              // marginLeft:32*em,
              // backgroundColor:COLORS.lightGray4
            }}
          >            
            {adminView ? (
              <></>
            ) 
            : 
            (
              <View
              style={{
                flex: 1,
                flexDirection: "row",
                justifyContent: "flex-end",
                height: 40,
                backgroundColor: COLORS.secondary,
                borderRadius: SIZES.radius,
              }}>
                <Text
              style={{
                marginLeft: SIZES.base,
                ...FONTS.body3,
                color: COLORS.white,
              //  justifyContent: "space-between",
                fontWeight: "bold",
                alignSelf: "center",
                marginEnd: SIZES.margin,
              }}
            >
            Setup your own family
            </Text>
              <TouchableOpacity
                style={{ marginRight: SIZES.margin3, alignSelf: "center" }}
                onPress={() => {
                  navigation.navigate("FamilyProfile", {
                    userItem: userData,
                    flag: "ADD"
                  });
                  console.log("Create Reader's Family--  ", userData);
                  setEditView(false);
                }}
              >
                <Image
                  source={icons.my_family_icon}
                  resizeMode="contain"
                  style={{
                    tintColor: COLORS.white,
                    width: 25,
                    height: 25,
                  }}
                />
              </TouchableOpacity>
              </View>
            ) 
          }           
          </View>
            </View>
          {headerData.map((item, index) => (
            <View 
            key={item}
            style={{ flexDirection: "row", marginBottom: 24 }}>
              <View style={{ alignItems: "center", width: 180 }}>
                <Text
                  style={{
                    ...FONTS.h2_1,
                    color: COLORS.lightGray4,
                    fontWeight: "bold",
                    width: 150 * em,
                    marginBottom: 8,
                    textAlign:"center"
                  }}
                >
                  {item}{" "}
                </Text>
            {/* Family Connections */}
                {_.filter(familyList, (o) => o.FamilyName === item).map(
                  (obj, j) => (
                    <View
                    key={j}>
                      <Image
                        source={
                          obj.FamilyAvatarID
                            ? { uri: userImagePath + obj.FamilyAvatarID }
                            : icons.user_icon
                        }
                        // resizeMode="cover"
                        style={{
                          width: 100,
                          height: 100,
                          borderRadius: 100 / 2,
                          marginBottom: 16 * hm
                        }}
                      />
                    </View>
                  )
                )}
              </View>
              
              <ScrollView style={{ flexDirection: "row", //marginBottom: 24  
            }} horizontal={true}>
              {_.filter(fCMemberItem, (o) => o.FamilyName === item).map(
                (obj, j) => (
                  <View 
                  key={j}
                  style={{ marginHorizontal: 24 * hm, marginTop: 24 * hm,
                    alignItems: "center", justifyContent: "flex-end" , //backgroundColor: COLORS.primary
                  }}>
                     <Image
                     source={
                      (obj.AvatarID == "1" || obj.AvatarID == null)
                        ? icons.child3_icon
                        : { uri: userImagePath + obj.AvatarID }
                    }
                      resizeMode="cover"
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: 40,
                      }}
                    />
                    <Text
                      style={{
                        ...FONTS.body3,
                        color: COLORS.lightGray4,
                        fontWeight: "bold",
                        alignSelf: "center",
                        // marginLeft: SIZES.padding3,
                        marginTop: 4,
                      }}
                      key={j}
                    >
                      {obj.FullName}
                    </Text>

                    {/* _.filter(
                      inReadRequestListFC,
                      (ok) =>
                        ok.FamilyName === item &&
                        ok.REQUESTOR === obj.REQUESTOR &&
                        ok.BookName === obj.BookName
                    ).map((object, k) => (
                      <View
                        style={{
                          flexDirection: "column",
                          marginTop: SIZES.base,
                          alignItems: "center",
                        }}
                      >
                        <TouchableOpacity
                          style={[
                            styles.button,
                            {
                              alignSelf: "center",
                              backgroundColor:
                                object.TYPE == "INCOMING"
                                  ? object.ReqStatus == "1"
                                    ? COLORS.royalBlue
                                    : COLORS.grouponGreen
                                  : object.ReqStatus == "7"
                                  ? COLORS.lightGreen
                                  : COLORS.primary,
                            },
                          ]}
                         // onPress={() => takeReqAction(object)}
                        >
                          <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                            {object.TYPE == "INCOMING"
                              ? object.ReqStatus == "1"
                                ? "Record Now"
                                : "Resume"
                              : object.ReqStatus == "7"
                              ? "Hear Now"
                              : "Cancel"}
                          </Text>
                        </TouchableOpacity>
                        {object.ReqStatus == "2" && (
                          <TouchableOpacity
                            style={[
                              styles.button,
                              {
                                alignSelf: "center",
                                backgroundColor: COLORS.lightBlue,
                                marginVertical: SIZES.base,
                              },
                            ]}
                            // onPress={() =>
                            //   uploadBundle(object, userData.FullName)
                            // }
                          >
                            <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                              Upload
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    )) */}
                  </View>
                )
              )}
              </ScrollView>
              {_.filter(familyList, (o) => o.FamilyName === item).map(
                (obj, j) => (
              <TouchableOpacity
                key={j}
                onPress={() => {
                  setCurrentlySelectedItem(obj);
                  setConfModalVisible(true);
                }}
              >
                <Image
                  source={icons.delete_icon}
                  style={{
                    marginRight: SIZES.base,
                    width: 30,
                    height: 30,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>
              )
              )}
            </View>
          ))}
        </View>
      </View>
    );
  }


  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 80 * hm, marginTop: SIZES.paddingLow }}>
        {renderTitle()}
      </View>
      <ScrollView style={{ marginTop: SIZES.radiusLow }}>
        <View>          
          {adminView ? (
            <View>
            {renderFamilyProfile()}
            {renderChildrenProfiles(childItem)}
            {renderReaderProfiles(readerItem)}</View>
          )
          : null }
          {/* <View>{FamilyLinks(fCMemberItem)}</View> */}
          {otherFamily.length>0 ?
          <View>{FamilyConnReq()}</View>
          : null}
        </View>
      </ScrollView>
      <ConfirmationModal
        ModalClosed={OnConfModalClosed}
        isVisible={confModalVisible}
        // itemIndex={itemIndex}
        OnSelectionChanged={deleteItem}
        currentlySelectedItem={currentlySelectedItem}
      />
    </View>
  );
};

export default ProfileManagement;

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
    height: 100 * hm,
    marginTop: 8,
    backgroundColor: COLORS.royalBlue,
    padding: 12,
    width: "100%",
    borderRadius: SIZES.radius,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    zIndex: 0,
  },
  animatedBox: {
    flex: 1,
    backgroundColor: "#38C8EC",
    padding: 10,
  },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F04812",
  },
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    color: COLORS.white,
    margin: 4 * em,
  },
  modalItem: {
    width: 150 * em,
    backgroundColor: COLORS.royalBlue,
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
  },
  centeredView: {
    flex: 1,
    justifyContent: "flex-start",
    alignSelf: "flex-end",
    alignItems: "center",
    marginTop: SIZES.paddingLow,
    marginEnd: SIZES.padding3,
  },
  modalView: {
    margin: 20,
    backgroundColor: COLORS.black,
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
});
