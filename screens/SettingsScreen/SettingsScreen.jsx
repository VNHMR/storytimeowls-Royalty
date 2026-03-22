import React, { useState, useEffect } from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ScrollView,
  useWindowDimensions,
  Switch,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from "@react-navigation/native";
import { COLORS, icons } from '../../constants';
import { typography } from '../../constants/theme/theme';
import { isTablet } from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CustomIonicons from '../../components/CustomIonicons';
import common from '../../services/common';
import Strings from '../../services/strings';
import coreService from '../../services/coreService';
import DeleteDialog from "../../components/DeleteDialog";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import ParentalGateway from '../../components/ParentalGateway';
import ParentalControlMathChallengeModal from '../ParentalControlMathChallengeModal';
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { configure } from "@react-native-community/netinfo";
import RNFS from "react-native-fs";

const SettingsScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [emailNotificationEnabled, setEmailNotificationEnabled] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState(false);
  var [isOwned, setIsOwned] = useState(false);
  var [familyReaders, setFamilyReaders] = useState([]);
  
  // Parental control states
  const [userData, setUserData] = useState();
  const [token, setToken] = useState();
  const [adminData, setAdminData] = useState();
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [familySubscription, setFamilySubscription] = useState(null);
  
  const [opeStatus, setOpeStatus] = useState(0);
  const settingsItems = [
    {
      id: 'changePassword',
      title: 'Change Password',
      icon: 'lock-closed-outline',
      hasToggle: false,
    },
    {
      id: 'contactUs',
      title: 'Contact Us',
      icon: 'mail-outline',
      hasToggle: false,
    },
    {
      id: 'share',
      title: 'Share',
      icon: 'share-outline',
      hgasToggle: false,
    },
    // {
    //   id: 'emailNotification',
    //   title: 'Email Notification',
    //   icon: 'mail-outline',
    //   hasToggle: true,
    //   togleValue: emailNotificationEnabled,
    //   toggleText: emailNotificationEnabled ? 'On' : 'Off',
    // },
    {
      id: 'termsAndConditions',
      title: 'Terms and Conditions',
      icon: 'document-text-outline',
      hasToggle: false,
    },
    {
      id: 'privacyPolicy',
      title: 'Privacy Policy',
      icon: 'shield-checkmark-outline',
      hasToggle: false,
    },
    {
      id: 'deleteAccount',
      title: 'Delete account',
      icon: 'person-remove-outline',
      hasToggle: false,
      isDestructive: true,
    },
  ];

  // Fetch user data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchFamilySubscription();
  }, []);

  async function fetchData() {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      const familyAdmin = await coreService.getFamily(
        loggedUser.token,
        loggedUserData.FamilyID
      );
      common.setAsyncVal("FamilyAdminData", familyAdmin.data[0]);
      console.log("------------------------FamilyAdminData:",  familyAdmin.data[0]);
      setToken(loggedUser.token);
      setUserData(loggedUserData);
      setAdminData(familyAdmin.data[0]);
      
      // Set notification status
      setNotificationStatus(loggedUserData.EmailOptOut);
      setEmailNotificationEnabled(!loggedUserData.EmailOptOut);
    } catch (error) {
      console.log("Error fetching data:", error);
    }
  }

  const fetchFamilySubscription = async () => {
        const userData = await common.getAsyncVal("LoggedUser");
        const userDetails = await common.getAsyncVal("LoggedUserData");
        
        const subs = await coreService.getFamilyTokensCountOnSubs(
          userData.token,
          userDetails.FamilyID
        );
        //console.log("-------------------------SETTINGS Subs ---------", subs.data[0]);
        if(subs.data){
        setFamilySubscription(subs.data[0]);
        await common.setAsyncVal("FamilySubscription", subs.data[0]);
        }
      };

  const handleSettingAction = (action) => {
    switch (action) {
      case 'changePassword':
        navigation.navigate('ChangePasswordScreen');
        break;
      case 'contactUs':
        handleContactUs();
        break;
      case 'share':
        handleShare();
        break;
      case 'emailNotification':
        changeNotificationSettings(token, userData.UserID, notificationStatus);
        break;
      case 'termsAndConditions':
        handleTermsAndConditions();
        break;
      case 'privacyPolicy':
        handlePrivacyPolicy();
        break;
      case 'deleteAccount':
      validateUser();
        // handleDeleteAccount();
        // setShowDeleteDialog(true);
        break;
      default:
        break;
    }
  };

  const handleContactUs = () => {
    setOpeStatus(4);
    setExitModalVisible(true);
  };

  const handleShare = () => {
    setOpeStatus(1);
    setExitModalVisible(true);
  };

  const handleTermsAndConditions = () => {
    setOpeStatus(2);
    setExitModalVisible(true);
  };

  const handlePrivacyPolicy = () => {
    setOpeStatus(3);
    setExitModalVisible(true);
  };

  const executePendingAction = () => {
    if (opeStatus === 1) {
      setExitModalVisible(false);
      handleShareAction();
    } else if (opeStatus === 2) {
      setExitModalVisible(false);
      Linking.openURL("http://hearmeread.com/TermsOfService.html");
    } else if (opeStatus === 3) {
      setExitModalVisible(false);
      Linking.openURL("https://hearmeread.com/PrivacyPolicy.html");
    } else if (opeStatus === 4) {
      setExitModalVisible(false);
      handleContactUsAction();
    }else {
      return null;
      setExitModalVisible(false);
    }
  };

  const OnExitModalClosed = () => {
    setExitModalVisible(false);
    setOpeStatus(0);
  };

  const OnShowComplianceModal = () => {
    executePendingAction();
  };

  const handleShareAction = async () => {
    try {
      common.shareMessage();
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleContactUsAction = () => {
    Linking.openURL("mailto:support@storytimeowls.com");
  };

  async function getLoggedInUserData() {
    try {
      await coreService.getLoggedInUserData(token).then(async (resUserData) => {
        console.log("New UserData- ", resUserData.data[0]);
        common.setAsyncVal("LoggedUserData", resUserData.data[0]);
        setNotificationStatus(resUserData.data[0].EmailOptOut);
        setEmailNotificationEnabled(!resUserData.data[0].EmailOptOut);
      });
    } catch (error) {
      common.callWriteLog(error, "getLoggedInUserData");
    }
  }

  async function changeNotificationSettings(token, userId, nftStatus) {
    const newNftNo = nftStatus ? 0 : 1;
    console.log(
      "PRE NFT_Status- ",
      nftStatus + "    " + userId + "    " + token
    );
    try {
      await coreService
        .userEmailOptOut(token, userId, newNftNo)
        .then(async (resNftData) => {
          setEmailNotificationEnabled(!emailNotificationEnabled);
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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      Strings.deleteAccount.description,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            validateUser();
          },
        },
      ]
    );
  };

 async function validateUser() {
    if (userData.UserTypeID == "2") {
      console.log("I AM ADMIN ");
      try {
        await callSuitableMethod();
        
        const famSubs = await common.getAsyncVal("FamilySubscription");
        const familyAdmin = await common.getAsyncVal("FamilyAdminData");

        console.log("famSubs data:", famSubs);
        console.log("familyAdmin data:", familyAdmin);
        console.log("userData.UserID:", userData.UserID);

        let isSubscriptionOwner = false;

        if (
          famSubs &&
          Number(famSubs.UserID) === Number(userData.UserID) &&
          famSubs.SubscriptionStatus == "Active" &&
          familyAdmin.SubscriptionStatus == "Active" // familyAdmin.SubscriptionStatus is for double check
        ) {
          console.log(
            "-------------INSIDE IF CONDITION validateUser - USER HAS ACTIVE SUBSCRIPTION-------------"
          );
          isSubscriptionOwner = true;
          isOwned = true;
          setIsOwned(true);
        } else {
          console.log(
            "-------------INSIDE ELSE CONDITION validateUser - NO ACTIVE SUBSCRIPTION-------------"
          );
          isSubscriptionOwner = false;
          isOwned = false;
          setIsOwned(false);
        }        
        console.log("-------------isSubscriptionOwner-------------", isSubscriptionOwner);
        
        // Move the decision logic inside the async callback
        if (isSubscriptionOwner) {
          console.log("I AM SUBSCRIPTION OWNER - SHOWING CANCEL SUBSCRIPTION ALERT");
          CancelSubscription();
        } else {
          if (familyReaders.length > 0) {
            console.log("ADMIN WITH FAMILY MEMBERS - SHOWING CHANGE ADMIN ALERT");
            changeAdminAlert(familyAdmin);
          } else {
            console.log("I AM ADMIN WITH NO MEMBER - SHOWING DELETE ADMIN ALERT");
            deleteAdminAlert(); // Delete Admin with all data
          }
        }
      } catch (error) {
        console.log("Error in validateUser:", error);
        // Fallback to showing delete admin alert if there's an error
        //deleteAdminAlert();
      }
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
          onPress: () => navigation.navigate("FamilyTreeProfiles"),
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => navigation.navigate("FamilySubscritpionScreen"),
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
            navigation.navigate("EditFamilyProfile", {
              userItem: admin,
              flag: "EDIT",
              AvatarID: admin.FamilyAvatarID,
            //  FamilyReaders: familyReaders, // Reader count is required for authority change permission.
            });
          },
        },
      ]
    );

  // const changeAdminAlert = () =>
  // {
  //   //  console.log("familyReaders- ", familyReaders);
  //     navigation.navigate("EditFamilyProfile", 
  //         {
  //           adminData, 
  //           AvatarID: adminData.FamilyAvatarID, 
  //           FamilyReaders: familyReaders, // Reader count is required for authority change permission.
  //           flag : "EDIT"});            
  // };
  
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
              // console.log("family Reader- ", readerdata.data);
              // console.log("family Reader length- ", readerdata.data.length);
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
          await common.removeKey("CartData", []);
          await common.removeKey("SubscriptionCartData", []);
          await common.removeKey("FamilySubscription", []);
          await common.removeKey("IncomingGifts");
          await common.removeKey("IncomingRedeemedGifts");
          await common.removeKey("UnSendGifts");
          await common.removeKey("UnredeemedPurchasedGifts");
          await common.removeKey("RedeemedPurchasedGifts");
          await common.removeKey("familySetupReminderTime");
          await common.removeKey("AllAvatars");
          await common.removeKey("AllFamilyAvatars");
          await common.removeKey("ChildAvatars");
          await common.removeKey("FamilyAvatars");
          await cleanStorage();
// Reset navigation stack to prevent back navigation
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: "UserType" }],
            })
          );
      } catch (err) {
        console.log("Error-", err);
      }
    };
  
  var cleanStorage = async () => {
    await coreService.getAllBooks().then((res) => {
      res.filter(async (obj) => {
        var pagesLocalFolder =
          "file://" +
          RNBackgroundDownloader.directories.documents +
          configure.BookPhotos +
          obj.ImagePath +
          "/" +
          obj.Name;
        // console.log(pagesLocalFolder);
        await RNFS.exists(pagesLocalFolder).then((exists) => {
          //console.log("searchin for this", exists);
          if (exists) {
            RNFS.unlink(pagesLocalFolder);
          }
        });
      });
    });
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.home_background}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <SafeAreaView style={styles.safe_area}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <CustomIonicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Settings Items */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            !isLandscape
              ? !isTablet()
                ? styles.container
                : styles.containerTablet
              : !isTablet()
              ? styles.containerLandscape
              : styles.containerLandscapeTablet,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.settingsContainer}>
            {settingsItems.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.settingsItem,
                  index === settingsItems.length - 1 && styles.lastSettingsItem,
                ]}
                onPress={() => handleSettingAction(item.id)}
                activeOpacity={0.7}
                disabled={item.hasToggle}
              >
                <View style={styles.settingsItemContent}>
                  <View style={styles.settingsItemLeft}>
                    <View style={styles.iconContainer}>
                      <CustomIonicons
                        name={item.icon}
                        size={20}
                        color={item.isDestructive ? '#FF4444' : COLORS.text}
                      />
                    </View>
                    <Text
                      style={[
                        styles.settingsItemText,
                        item.isDestructive && styles.destructiveText,
                      ]}
                    >
                      {item.title}
                    </Text>
                  </View>
                  <View style={styles.settingsItemRight}>
                    {item.hasToggle ? (
                      <View style={styles.toggleContainer}>
                        <Text style={styles.toggleText}>{item.toggleText}</Text>
                        <Switch
                          value={item.toggleValue}
                          onValueChange={(value) => {
                            if (item.id === 'emailNotification') {
                              handleSettingAction('emailNotification');
                            }
                          }}
                          trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
                          thumbColor={item.toggleValue ? '#FFFFFF' : '#FFFFFF'}
                        />
                      </View>
                    ) : (
                      <CustomIonicons
                        name="chevron-forward"
                        size={20}
                        color={COLORS.lightGray}
                      />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        </SafeAreaView>
        {/* Header */}
        
      </ImageBackground>

      {/* Parental Control Modals */}
      {exitModalVisible && adminData?.PIN && adminData.PIN.length > 0 ? (
        <ParentalGateway
          onCorrectPIN={executePendingAction}
          onPurchaseClick={executePendingAction}
          userSelectedOffer={null}
          selectedData={null}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
          Purchase={false}
        />
      ) : (
        <ParentalControlMathChallengeModal
          onCorrectPIN={executePendingAction}
          userSelectedOffer={null}
          selectedData={null}
          onPurchaseClick={executePendingAction}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      )}
      {/* Delete Account Dialog */}
      {/* <DeleteDialog
        visible={showDeleteDialog}
        title= {Strings.deleteAccount.title}
        description={Strings.deleteAccount.description}
        onCancel={() => setShowDeleteDialog(false)}
        onDelete={validateUser()}
        cancelText="No"
        deleteText="Yes"
      /> */}
      {/* <ConfirmationDialog
        visible={showConfirmDialog}
        title={Strings.deleteAccount.title2}
        description={Strings.deleteAccount.adminChangeDesc}
        onContinue={changeAdminAlert()}
        onCancel={() => deleteAdminAlert()}
      /> */}
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    // backgroundColor: '#E3F2FD', // Light blue header background
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  containerTablet: {
    paddingHorizontal: 40,
    paddingTop: 40,
    paddingBottom: 100,
    width: '70%',
    alignSelf: 'center',
  },
  containerLandscape: {
    paddingHorizontal: 40,
    paddingTop: 20,
    paddingBottom: 100,
  },
  containerLandscapeTablet: {
    paddingHorizontal: 60,
    paddingTop: 40,
    paddingBottom: 100,
    width: '60%',
    alignSelf: 'center',
  },
  settingsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingsItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  lastSettingsItem: {
    borderBottomWidth: 0,
  },
  settingsItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingsItemText: {
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.text,
    flex: 1,
  },
  destructiveText: {
    color: '#FF4444',
  },
  settingsItemRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: COLORS.lightGray,
  },
});

export default SettingsScreen;
