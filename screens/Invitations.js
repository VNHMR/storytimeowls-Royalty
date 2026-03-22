import { CommonActions, useNavigation, useIsFocused, useFocusEffect } from "@react-navigation/native";
import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  FlatList,
  Platform,
  requireNativeComponent,
} from "react-native";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import _ from "underscore";
//import { showMessage, hideMessage } from "react-native-flash-message";
import common from "../services/common";
import config from "../config.json";
import SelectListModal from "./SelectListModal";
import { showMessage } from "react-native-flash-message";
import { info_icon } from "../constants/icons";

//export default function Invitations() {
const Invitations = ({ route, navigation }) => {
  var userEmail;
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  //  const navigation = useNavigation();
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [invitationList, setInvitationList] = useState([]);
  var [inInvitationList, setINInvitationList] = useState([]);
  var [outInvitationList, setOUTInvitationList] = useState([]);
  var [adminView, setAdminView] = useState(false);

  // useEffect(() => {   
  //       fetchData();
  // }, []);

  useFocusEffect(
    React.useCallback(() => {
      // Do something when the screen is focused
       fetchData();
    }, [])
  );

  async function fetchData() {
     var loggedUser = await common.getAsyncVal("LoggedUser");
     var loggedUserData = await common.getAsyncVal("LoggedUserData");
     var adminData = await common.getAsyncVal("FamilyAdminData");
     setLogUser(loggedUser);
     setUserData(loggedUserData);
     userEmail = loggedUserData.Email;
     if (loggedUser && loggedUserData) {
       console.log("INSIDE INVITATIONS");
     
       getIncomingInvitations(loggedUserData.Email);
       getOutgoingInvitations(loggedUserData.Email, loggedUserData.FamilyID);
     }
     
     if (loggedUserData.UserID == adminData.FamilyAdminID) {
       setAdminView(true);
     }
}

  const getIncomingInvitations = async (email) => {
    try {
      console.log("GET ALL INCOMING INVITATIONS FOR ", email);
      await coreService
        .getIncomingInvitations(email)
        .then((res) => {
          const filteredIncInvite = res.data.filter(
            (obj) => obj.InviteStatus == "1"
          );
          setINInvitationList(filteredIncInvite);
          // console.log(
          //   "INVITATIONS IN LIST---   ", filteredIncInvite);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getOutgoingInvitations = async (email, familyID) => {
    try {
      console.log("GET ALL OUTGOING INVITATIONS FOR ", email);
      await coreService
        .getOutgoingInvitations(email, familyID)
        .then((res) => {
          const filteredOutInvite = res.data.filter(
            (obj) => obj.InviteStatus == "1"
          );
          setOUTInvitationList(filteredOutInvite);
          // console.log(
          //   "INVITATIONS OUT LIST---   ", filteredOutInvite);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  var addReader = async (familyID) => {
    try {
      console.log("SAVING FAMILY DETAILS : ");
      var readerFamilyData = {
        FamilyDetailsID: "",
        MemberUserID: userData.UserID,
        FullName: userData.FullName,
        NickName: userData.FullName,
        FamilyID: familyID,
        isActive: 1,
        isAdmin: 0,
        isReader: 1,
        isChildren: 0,
        AvatarID: userData.AvatarID,
        EMail: userData.Email,
      };
      console.log("Reader Family Data   ---", readerFamilyData);

      var responseAddFamily = await coreService.createFamilyDetails(
        logUser.token,
        readerFamilyData
      );
      if (responseAddFamily.data.success === true) {
        if (responseAddFamily.data.isNew === false) {
          readerFamilyData.FamilyDetailsID =
            responseAddFamily.data.HM_FamDet.FamilyDetailsID;

          updateFamilyData(readerFamilyData);
        } else {
          console.log(
            "Saved Family Data   ---",
            responseAddFamily.data.HM_FamDet
          );
          common.showAlertMsg(
            "Success",
            "You are added successfully.",
            "success",
            3000
          );
          // navigation.navigate("ParentHome");
        }
      }
    } catch (error) {
      if (error.response.status !== 200) {
        // console.log(error.response.data.error);
        common.showAlertMsg(
          "Error",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const updateFamilyData = async (familyData) => {
    try {
      var response = await coreService.updateFamilyDetails(
        logUser.token,
        familyData
      );
      if (response.data.success === true) {
        console.log("UPDATED FAMILY DATA--  ", response.data);
        common.showAlertMsg("Added", "Reader Added Again", "success", 3000);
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

  var updateInviteStatus = async (invitationID, status, statusText) => {
    try {
      console.log(
        "INSIDE UPDATE STATUS  -- ",
        invitationID,
        status,
        statusText
      );
      if (invitationID) {
        var apiResponse = await coreService.updateInviteStatus(
          logUser.token,
          invitationID,
          status,
          statusText
        );

        if (apiResponse.data.isSuccess === true) {
          getIncomingInvitations(userData.Email);
          getOutgoingInvitations(userData.Email);
        }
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

 const takeReqAction = async(item, flag) => {
    if (flag == "INCOMING" && item.InviteStatusText == "Created") {
      console.log("Accepted");
      addReader(item.FamilyID);
      updateInviteStatus(item.InvitationID, "2", "Accepted");
      getIncomingInvitations(userData.Email);
      await getFamiliesList(logUser.token, userData.UserID);     // Added for HMR-535 fix
    } 
    else if (flag == "OUTGOING" && item.InviteStatusText == "Created") {
      updateInviteStatus(item.InvitationID, "8", "Cancelled");
      getOutgoingInvitations(userData.Email);
    }
  };

 const getFamiliesList = async (Token, UserID) => {  
      try {
        await coreService.getFamilyList(Token, UserID).then((apiResponse) => {     
           common.setAsyncVal("FamilyConnections", apiResponse.data); 
        });
      } catch (err) {
        console.log("ERROR :" + err);
     }
  };

  function renderListView(inviteList, flag) {
    return (
      <View
        style={{
          flex: 1,
          // marginTop: SIZES.radius,
          paddingLeft: SIZES.padding,
          backgroundColor: COLORS.black,
        }}
      >
        {inviteList.map((item, index) => (
          <View style={{ marginVertical: SIZES.base }} key={index}>
            {/* var date =  {item.CreateDate.toISOString().substr(0,10)} 
            {{item.CreateDate}.toISOString().split("T")[0]}
          */}
            <View style={{ flex: 1, flexDirection: "row" }}>
              {/* Avatar */}
              <Image
                source={item.SenderAvatarID ? { uri: userImagePath + item.SenderAvatarID} : 
                  item.ReceiverAvatarID ? { uri: userImagePath + item.ReceiverAvatarID} : icons.user_icon}
                resizeMode="cover"
                style={{
                  width: 80 * em,
                  height: 80 * em,
                  borderRadius: 80 * em / 2,
                }}
              />

              <View style={{ flex: 1, marginLeft: SIZES.radius }}>
                {/* Sender/Receiver name */}
                <View>
                  <Text
                    style={{
                      paddingRight: SIZES.padding,
                      ...FONTS.h2,
                      color: COLORS.white,
                      maxWidth: 550 * em,
                    }}
                  >
                    {flag == "INCOMING" ? item.SenderName : item.ReceiverName}
                  </Text>

                  <View style={{ flexDirection: "row" }}>
                    <Text
                      style={{
                        ...FONTS.h3,
                        color: COLORS.lightGray,
                        marginHorizontal: 8,
                      }}
                    >
                      {item.CreateDate.substring(0, 10)}
                    </Text>
                  </View>
                </View>

                {/* Button Logic */}
                <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        backgroundColor:
                          flag == "INCOMING"
                            ? COLORS.grouponGreen
                            : COLORS.primary,
                      },
                    ]}
                    onPress={async() => await takeReqAction(item, flag)}
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      {flag == "INCOMING" ? "ACCEPT" : "CANCEL"}
                    </Text>
                  </TouchableOpacity>

                  {flag == "INCOMING" ? (
                    <TouchableOpacity
                      style={[
                        styles.button,
                        {
                          backgroundColor: COLORS.lightBlue,
                        },
                      ]}
                      onPress={() => {
                        console.log("REJECT INVITATION FROM ", item.SenderName);
                        updateInviteStatus(item.InvitationID, "3", "Denied");
                      }}
                    >
                      <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                        REJECT
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </View>

            {/* Invite Code */}

            <View style={{ position: "absolute", top: 8, right: 5 }}>
              <Text
                style={{
                  ...FONTS.h3,
                  color: COLORS.white,
                  backgroundColor: COLORS.black,
                  width: 100 * em,
                  paddingHorizontal: 12 * em,
                }}
              >
                {item.InviteCode}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  }

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          // paddingHorizontal: SIZES.padding,
          flexDirection: "row",
          //  justifyContent: "flex-start",
          height: 50 * hm,
        }}
      >
        <TouchableOpacity
          style={{ marginLeft: SIZES.padding, alignSelf: "center" }}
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
        <Text
          style={{
            ...FONTS.h2,
            color: COLORS.white,
            textTransform: "capitalize",
            marginLeft: 16 * hm,
            alignSelf: "center",
          }}
        >
          Reader Invites
        </Text>
        {/* <Text>{renderHeaders()}</Text> */}
        {
          <View
            style={{
              marginLeft: SIZES.padding,
              alignSelf: "flex-end",
            }}
          ></View>
        }
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 80 * hm, marginTop: SIZES.paddingLow }}>
        {renderTitle()}
      </View>
      <ScrollView style={{ marginTop: SIZES.radiusLow }}>
        {inInvitationList.length > 0 ? (
          <View>{renderListView(inInvitationList, "INCOMING")}</View>
        ) : (
          <Text style={styles.bodyText}>No Invitations</Text>
        )}
        {adminView ? (
          <View>
            {/* <View style={styles.mainView}>  
              <Text style={styles.headerText}>Invitations Sent</Text>
            </View> */}
            <View style={styles.mainView}>
              <Text style={styles.headerText}>Invitations Sent</Text>
              <View style={{ flexDirection: "row" }}>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate("GuestReaderInvite");
                  }}
                >
                  <Image
                    source={icons.add_icon}
                    style={{
                      width: 30 * em,
                      height: 30 * em,
                      tintColor: COLORS.white,
                      borderRadius: (35 * em) / 2,
                      marginRight: 20 * em,
                    }}
                    //  resizeMode="cover"
                  />
                </TouchableOpacity>

                {/*  <TouchableOpacity
              style={{
                marginRight: 16 * em,
                backgroundColor: COLORS.secondary,
              }}
              onPress={() => {
                //callBookShelfTab();
                // navigation.navigate("ParentHome");
                common.showAlertMsg(
                  "Info",
                  "Re-Record feature is Underconstruction",
                  "info",
                  3000
                );
              }}
            >
              <Image
                source={icons.info_icon}
                resizeMode="center"
                style={{
                  width: 30,
                  height: 35,
                  marginTop: 3,
                  marginRight: 8 * em,
                  backgroundColor: COLORS.secondary,
                  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity> */}
              </View>
            </View>
            {/* <View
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
                  onPress={() => {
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
            </View> */}
            {outInvitationList.length > 0 ? (
              <View>{renderListView(outInvitationList, "OUTGOING")}</View>
            ) : (
              <Text style={styles.bodyText}>No Invitations Sent</Text>
            )}
          </View>
        ) : (
          <View></View>
        )}
      </ScrollView>
    </View>
  );
};
export default Invitations;

const styles = StyleSheet.create({
  button: {
    width: 150,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SIZES.base,
    marginRight: SIZES.base,
    // backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
  },
  mainView: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    height: 40,
    backgroundColor: COLORS.secondary,
    borderRadius: SIZES.radius,
    marginTop: 25 * hm,
  },
  headerText: {
    ...FONTS.body2,
    color: COLORS.white,
    fontWeight: "bold",
    alignSelf: "center",
    marginLeft: SIZES.padding2,
    marginBottom: 4,
  },
  bodyText: {
    ...FONTS.body3,
    color: COLORS.lightGray4,
    fontWeight: "bold",
    alignSelf: "flex-start",
    marginLeft: SIZES.padding3,
    marginBottom: 8,
  },
  sub_heading: {
    ...FONTS.body3,
    color: COLORS.white,
    fontWeight: "bold",
    alignSelf: "center",
    // marginLeft: SIZES.paddingLow,
    // marginBottom: 8,
    marginTop: 10 * hm,
    paddingHorizontal: SIZES.paddingLow,
  },
});
