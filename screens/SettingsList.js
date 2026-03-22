import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import React from "react";
import { useEffect, useState } from "react";
import { COLORS, FONTS, SIZES } from "../constants";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import common from "../services/common";
import Share from "react-native-share";
import coreService from "../services/coreService";
import FamilyPINModal from "./FamilyPINModal";

const SettingsList = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [token, setToken] = useState();
  var [userData, setUserData] = useState([]);
  // var [adminData, setAdminData] = useState([]);
  // var [familySubscription, setFamilySubscription] = useState([]);
  var [familyReaders, setFamilyReaders] = useState([]);
  var [notificationStatus, setNotificationStatus] = useState();
  var [opeStatus, setOpeStatus] = useState(0);
  var [isOwned, setIsOwned] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  var [notificationText, setNotificationText] = useState("off");
  const settingsOptions = [
    {
      id: 1,
      title: "Change Password",
      subtitle: "Change Your Password",
      onClick: () => {
        navigation.navigate("ChangePassword");
      },
    },
    {
      id: 2,
      title: "Help & Support",
      subtitle: "Contact Us",
      onClick: () => {
        setOpeStatus(4);
        setExitModalVisible(true);
      },
    },
    {
      id: 3,
      title: "Share ",
      subtitle: "Share with your loved ones",
      onClick: () => {
        setOpeStatus(1);
        setExitModalVisible(true);
        // common.shareMessage();
      },
    },
    {
      id: 4,
      title: "Email Notification",
      subtitle: "Click here to turn-off the Email notification",
      onClick: () => {
        changeNotificationSettings(token, userData.UserID, notificationStatus);
      },
    },
    {
      id: 5,
      title: "Delete Account",
      subtitle: "Click here to delete your account",
      onClick: () => {
        validateUser();
      },
    },
    {
      id: 6,
      title: "Terms and Conditions",
      subtitle: "Click here to read Terms and Conditions",
      onClick: () => {
        setOpeStatus(2);
        setExitModalVisible(true);
      },
    },
    {
      id: 7,
      title: "Privacy Policy",
      subtitle: "Click here to read Privacy Policy",
      onClick: () => {
        setOpeStatus(3);
        setExitModalVisible(true);
      },
    },
  ];

  useEffect(() => {
    fetchData();
  }, []); // isFocused

  async function fetchData() {
    // console.log("--------------------------------INSIDE SettingsList--------------------------------");
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    setToken(loggedUser.token);
    setUserData(loggedUserData);
    userData = loggedUserData;
    notificationStatus = loggedUserData.EmailOptOut;
    setNotificationStatus(loggedUserData.EmailOptOut);

    // if (isFocused) {
    //   console.log("---IS FOCUSED----", isFocused);
    const famSubs = await common.getAsyncVal("FamilySubscription");
    const familyAdmin = await common.getAsyncVal("FamilyAdminData"); // Required for Admin-View
    if (
      famSubs &&
      Number(famSubs.UserID) === Number(loggedUserData.UserID) &&
      famSubs.SubscriptionStatus == "Active" &&
      familyAdmin.SubscriptionStatus == "Active" // familyAdmin.SubscriptionStatus is for double check
    ) {
      isOwned = true;
      setIsOwned(true);
    }
    // }

    if (loggedUserData.EmailOptOut) {
      setNotificationText("off");
    } else {
      setNotificationText("on");
    }
  }

  async function exitAppHelper() {
    try {
      if (opeStatus === 1) {
        setExitModalVisible(false);
        common.shareMessage();
        // setTimeout(() => {
        //   common.shareMessage();// Show the share  after a short delay.
        // }, 1000); // Adjust delay based on modal animation duration.
      } else if (opeStatus === 2) {
        setExitModalVisible(false);
        Linking.openURL("http://hearmeread.com/TermsOfService.html");
      } else if (opeStatus === 3) {
        setExitModalVisible(false);
        Linking.openURL("https://hearmeread.com/PrivacyPolicy.html");
      } else if (opeStatus === 4) {
        setExitModalVisible(false);
        Linking.openURL("mailto:support@storytimeowls.com");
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

  async function getLoggedInUserData() {
    try {
      await coreService.getLoggedInUserData(token).then(async (resUserData) => {
        console.log("New UserData- ", resUserData.data[0]);
        common.setAsyncVal("LoggedUserData", resUserData.data[0]);
        setNotificationStatus(resUserData.data[0].EmailOptOut);
      });
    } catch (error) {
      common.callWriteLog(error, "getLoggedInUserData");
    }
  }

  async function changeNotificationSettings(token, userId, nftStatus) {
    var newNftNo;
    if (nftStatus) {
      newNftNo = 0;
    } else {
      newNftNo = 1;
    }
    console.log(
      "PRE NFT_Status- ",
      nftStatus + "    " + userId + "    " + token
    );
    try {
      await coreService
        .userEmailOptOut(token, userId, newNftNo)
        .then(async (resNftData) => {
          // console.log("EmailOptOut- ", !nftStatus);
          // setNotificationStatus(!nftStatus);
          setNotificationText(!notificationText);
          await getLoggedInUserData();
        })
        .catch((err) => {
          console.log("userEmailOptOut 1 - ", err);
          common.callWriteLog(err, "userEmailOptOut 1");
        });
    } catch (error) {
      common.callWriteLog(error, "changeNotificationSettings");
    }
  }

  async function validateUser() {
    if (userData.UserTypeID == "2") {
      console.log("I AM ADMIN ");

      await callSuitableMethod().then(async () => {
        const famSubs = await common.getAsyncVal("FamilySubscription");
        const familyAdmin = await common.getAsyncVal("FamilyAdminData");
        //  setAdminData(familyAdmin);
        //  setFamilySubscription(famSubs);
        //  console.log("famSubs--- ", famSubs);
        // console.log("familyAdmin--- ", familyAdmin);
        // console.log("userData-- ", userData);

        // console.log("/////////////////////         ",Number(famSubs.UserID) === Number(userData.UserID)
        //  ? true : false);
        if (
          famSubs &&
          Number(famSubs.UserID) === Number(userData.UserID) &&
          famSubs.SubscriptionStatus == "Active" &&
          familyAdmin.SubscriptionStatus == "Active" // familyAdmin.SubscriptionStatus is for double check
        ) {
          console.log(
            "-------------INSIDE IF CONDITION validateUser-------------"
          );
          isOwned = true;
          setIsOwned(true);
        } else {
          console.log(
            "-------------INSIDE ELSE CONDITION validateUser-------------"
          );
          isOwned = false;
          setIsOwned(false);
        }
        if (isOwned) {
          console.log("I AM SUBSCRIPTION OWNER");
          CancelSubscription();
        } else {
          if (familyReaders.length > 0) {
            changeAdminAlert(familyAdmin);
          } else {
            console.log("I AM ADMIN WITH NO MEMBER");
            deleteAdminAlert(); // Delete Admin with all data
          }
        }
      });
    } else {
      console.log("I AM MEMBER ");
      deleteUserAlert();
    }
  }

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

  const deleteAdminAlert = () =>
    Alert.alert(
      "Delete Account",
      "Do you really want to delete your account?  " +
        "All your requests, recordings, subscription and family related information will be deleted permanently.",
      [
        {
          text: "No",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => deleteUser(token, userData, "ADMIN"), // Delete Admin with all data
        },
      ]
    );

  const deleteUserAlert = () =>
    Alert.alert(
      "Delete Account",
      "Do you really want to delete your account?  " +
        "All your requests, recordings and subscription will be deleted permanently.",
      [
        {
          text: "No",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel",
        },
        { text: "Yes", onPress: () => deleteUser(token, userData) },
      ]
    );

  const changeAdminAlert = (admin) =>
    Alert.alert(
      "Change Family Admin",
      "Would you like to assign family admin rights to other family members?  " +
        "\n" +
        "- Click NO to continue with delete account. " +
        "\n" +
        "- Click YES to proceed with assigning a new admin. " +
        "\n" +
        "NOTE:  After the new admin is assigned, navigate back to Settings -> Delete Account to finish the account deletion.",
      [
        {
          text: "No",
          onPress: () => {
            console.log("Cancel Pressed");
            deleteAdminAlert(); // Delete Admin with all data
          },
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => {
            console.log("familyReaders- ", familyReaders);
            navigation.navigate("FamilyProfile", {
              userItem: admin,
              flag: "EDIT",
              AvatarID: admin.FamilyAvatarID,
              FamilyReaders: familyReaders, // Reader count is required for authority change permission.
            });
          },
        },
      ]
    );

  async function callSuitableMethod() {
    try {
      var allFamilyData = await common.getAsyncVal("FamilyDetails");
      const familyDataCh = allFamilyData.filter(
        (allFamilyData) =>
          allFamilyData.MemberUserID != userData.UserID &&
          allFamilyData.IsChildren == 0 &&
          allFamilyData.IsACTIVE == 1
      );
      // console.log("familyData - ", familyDataCh);
      if (familyDataCh && familyDataCh.length > 0) {
        const familyReaderIDs = familyDataCh.map((item) => item.MemberUserID);
        await coreService
          .getFamilyReaderData(familyReaderIDs, userData.FamilyID, token)
          .then((readerdata) => {
            console.log("family Reader- ", readerdata.data.length);
            if (readerdata.data.length > 0) {
              // Reader count is required for authority change permission.
              familyReaders = readerdata.data;
              setFamilyReaders(readerdata.data);
            }
          });
      }
    } catch (error) {
      console.log(error);
    }
  }

  async function deleteUser(token, userData, user) {
    try {
      console.log("DELETE USER- ", userData);
      await coreService.deleteUser(token, userData, user).then(async () => {
        common.showAlertMsg(
          "Success",
          "User deleted Successfully",
          "success",
          3000
        );
      });
      await logout();
    } catch (error) {
      console.log(error);
    }
  }

  var logout = async () => {
    common.showAlertMsg("Logout", "You are Logged out", "info", 3000);

    try {
      await common.removeKey("FamilyDetails");
      await common.removeKey("FamilyAdminData");
      await common.removeKey("FamilyConnections");
      await common.removeKey("ChildrenData");
      await common.removeKey("LoggedUser");
      await common.removeKey("LoggedUserData");
      await common.setAsyncVal("CartData", []);
      await common.setAsyncVal("SubscriptionCartData", []);
      //  await cleanStorage();
      await navigation.navigate("Home");
    } catch (err) {
      console.log("Error-", err);
    }
  };

  // var cleanStorage = async () => {
  //   console.log("CLEANING IMAGES");
  //   await coreService.getAllBooks().then((res) => {
  //     res.filter(async (obj) => {
  //       var pagesLocalFolder = appBookPath + obj.ImagePath + "/" + obj.Name;
  //       // console.log(pagesLocalFolder);
  //       await RNFS.exists(pagesLocalFolder).then((exists) => {
  //         //console.log("searchin for this", exists);
  //         if (exists) {
  //           RNFS.unlink(pagesLocalFolder);
  //         }
  //       });
  //     });
  //   });
  // };

  return (
    <ScrollView style={{ flex: 1, marginHorizontal: 40 }}>
      {settingsOptions.map((setting) => {
        return (
          <View key={setting.id}>
            <TouchableOpacity onPress={setting.onClick}>
              <View
                style={{
                  paddingHorizontal: 20,
                  paddingBottom: 20,
                  paddingTop: 20,
                }}
              >
                <Text
                  style={{
                    fontSize: 20,
                    color: COLORS.white,
                    fontWeight: "bold",
                    marginLeft: SIZES.padding2,
                    marginBottom: 4,
                  }}
                >
                  {setting.title}
                </Text>
                {setting.subtitle && (
                  <Text
                    style={{
                      fontSize: 14,
                      opacity: 0.5,
                      paddingTop: 5,
                      color: COLORS.white,
                      fontWeight: "bold",
                      marginLeft: SIZES.padding2,
                      marginBottom: 4,
                    }}
                  >
                    {setting.subtitle}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
            <View style={{ height: 0.5, backgroundColor: COLORS.white }} />
          </View>
        );
      })}
      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={exitAppHelper}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
    </ScrollView>
  );
};

export default SettingsList;
