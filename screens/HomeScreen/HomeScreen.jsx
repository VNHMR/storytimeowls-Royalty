import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Alert,
  Pressable,
  BackHandler,
  Platform,
} from "react-native";
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { ScrollView } from "react-native-gesture-handler";
import { COLORS, icons } from "../../constants";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import {
  CommonActions,
  useNavigation,
  useFocusEffect,
} from "@react-navigation/native";
import { typography } from "../../constants/theme/theme";
import common from "../../services/common";
import coreService from "../../services/coreService";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { configure } from "@react-native-community/netinfo";
import RNFS from "react-native-fs";
import config from "../../config.json";
import { isTablet } from "../../utils/responsive";
import { BlurView } from "@react-native-community/blur";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Image } from "react-native-elements";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import InfoPopoverModal from "../../components/InfoModal";
import FamilySetupModal from "./components/FamilySetupModal";
import SelectChildModal from "./components/SelectChildModal";
import Strings from "../../services/strings";
import { showGlobalLoader } from "../../components/GlobalLoader";
import DeleteInvitationDialog from "../../components/DeleteInvitationDialog";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import DownloadBookCoverModal from "../../components/DownloadBookCoverModal";
import { unzip } from "react-native-zip-archive";
import {
  checkAndUpdateBooks,
  BOOK_UPDATE_EVENTS,
} from "../../services/booksUpdateService";
import { DeviceEventEmitter } from "react-native";

const HomeScreen = () => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [loggedUser, setLoggedUser] = useState(null);
  const [userData, setUserData] = useState([]);
  const [defaultFamily, setDefaultFamily] = useState([]);
  const [familyAdminData, setFamilyAdminData] = useState([]);
  //const [isAbandonedUser, setIsAbandonedUser] = useState(false);
  const navigation = useNavigation();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [showInfo, setShowInfo] = useState(false);
  const infoIconRef = React.useRef();
  const isLandscape = width > height;
  const [infoPosition, setInfoPosition] = useState({
    top: 0,
    right: 0,
    left: 0,
  });
  const [showPINDialog, setShowPINDialog] = useState(false);
  const [showGiftDialog, setShowGiftDialog] = useState(false);
  const [familyDialogVisible, setFamilyDialogVisible] = useState(false);
  const [showFamilySetupModal, setShowFamilySetupModal] = useState(false);
  const [hasShownFamilySetupModal, setHasShownFamilySetupModal] =
    useState(false);
  const [showSelectChildModal, setShowSelectChildModal] = useState(false);
  const [selectedChild, setSelectedChild] = useState(null);
  //const [incomingGifts, setIncomingGifts] = useState(null);
  const [showHatch, setShowHatch] = useState(false);
  const [showPersonalizationModal, setShowPersonalizationModal] = useState(false);
 
  // Listen for book update events
  useEffect(() => {
    // Event listener for when update is needed
    const updateNeededListener = DeviceEventEmitter.addListener(
      BOOK_UPDATE_EVENTS.UPDATE_NEEDED,
      (data) => {
        console.log("📥 Received BOOK_UPDATE_NEEDED event:", data);
        setShowPersonalizationModal(true);
      },
    );

    // Event listener for when download is complete
    const downloadCompleteListener = DeviceEventEmitter.addListener(
      BOOK_UPDATE_EVENTS.DOWNLOAD_COMPLETE,
      (data) => {
        console.log("📥 Received BOOK_DOWNLOAD_COMPLETE event:", data);
        setShowPersonalizationModal(false);
      },
    );

    // Event listener for download errors
    const downloadErrorListener = DeviceEventEmitter.addListener(
      BOOK_UPDATE_EVENTS.DOWNLOAD_ERROR,
      (data) => {
        console.log("📥 Received BOOK_DOWNLOAD_ERROR event:", data);
        setShowPersonalizationModal(false);
        // Optionally show error message to user
        common.showAlertMsg(
          "Error",
          "Failed to download book covers. Please restart the app.",
          "warning",
          3000,
        );
      },
    );

    // Cleanup listeners on unmount
    return () => {
      updateNeededListener.remove();
      downloadCompleteListener.remove();
      downloadErrorListener.remove();
    };
  }, []);

  // Check for book updates on mount
  useEffect(() => {
    const checkBooks = async () => {
      try {
        // Don't set modal here - let the event handle it
        await checkAndUpdateBooks();
      } catch (error) {
        console.error("Error checking books:", error);
        setShowPersonalizationModal(false);
      }
    };
    checkBooks();
  }, []);

  useEffect(() => {
    fetchUserData();
    fetchFamilyData();
  }, []);

  // Check for reminders when component mounts or updates
  useEffect(() => {
    const checkReminder = async () => {
      const reminderTimeString = await common.getAsyncVal(
        "familySetupReminderTime",
      );
      if (reminderTimeString) {
        const reminderTime = new Date(reminderTimeString);
        const now = new Date();
        if (now >= reminderTime) {
          // Reminder time has passed, show the modal
          const hasShownModal = await common.getAsyncVal(
            "hasShownFamilySetupModal",
          );
          if (!hasShownModal && !hasShownFamilySetupModal) {
            setShowFamilySetupModal(true);
            setHasShownFamilySetupModal(true);
            await common.removeKey("familySetupReminderTime");
          }
        }
      }
    };

    checkReminder();
  }, [hasShownFamilySetupModal]);

  // Handle back button press
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        logoutAlert();
        return true; // Prevent default back action
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );

      return () => subscription.remove();
    }, []),
  );

  useFocusEffect(
    React.useCallback(() => {
      fetchUserData();
    }, []),
  );

  const fetchUserData = async () => {
    const [loggedUser, loggedUserData] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
    ]);
    console.log("🚀 ~ fetchUserData ~ LoggedUserData:", loggedUserData);
    await common.getBestResolution();
    if (loggedUser) {
      setLoggedUser(loggedUser);
      setUserData(loggedUserData);
    } else navigation.navigate("SignIn");
  };

  const fetchFamilyData = async () => {
    const [logUser, userData, defaultFamilyData, adminData] = await Promise.all(
      [
        common.getAsyncVal("LoggedUser"),
        common.getAsyncVal("LoggedUserData"),
        common.getAsyncVal("DefaultFamilyData"),
        common.getAsyncVal("FamilyAdminData"),
      ],
    );
    setDefaultFamily(defaultFamilyData);
    setFamilyAdminData(adminData);
    // if(adminData.Email == defaultFamilyData.Email)
    // {setIsAbandonedUser(true)}
    console.log("🚀 ~ FamilyAdminData:", adminData);
    if (
      userData &&
      (userData.UserTypeID === "1" || userData.UserTypeID === "2")
    ) {
      //const fCMemberItem = await coreService.getFamilyConnections(
      const fCMemberItem = await coreService.getFamilyDetails(
        logUser.token,
        userData.FamilyID,
      );
      //console.log("FAMILY DETAILS", fCMemberItem.data);
      // Filter for children only (IsChildren === 1) and active members (IsACTIVE === 1)
      const filteredChildList = fCMemberItem.data.filter(
        (_it) => _it.IsChildren === 1 && _it.IsACTIVE === 1,
      );

      console.log("Family members:", fCMemberItem.data.length);
      console.log("Children found:", filteredChildList.length);
      console.log(
        "Should show family setup modal:",
        filteredChildList.length === 0,
      );

      // Check if we should show the family setup modal
      const hasShownModal = await common.getAsyncVal(
        "hasShownFamilySetupModal",
      );
      const reminderTimeString = await common.getAsyncVal(
        "familySetupReminderTime",
      );

      // Check if reminder time has passed
      let shouldShowReminder = false;
      if (reminderTimeString) {
        const reminderTime = new Date(reminderTimeString);
        const now = new Date();
        shouldShowReminder = now >= reminderTime;
      }

      // Only show modal if:
      // 1. No children exist in the family
      // 2. User hasn't seen the modal before
      // 3. Modal isn't already showing
      // 4. Either reminder time has passed or no reminder was set
      if (
        filteredChildList.length === 0 &&
        !hasShownModal &&
        !hasShownFamilySetupModal &&
        (shouldShowReminder || !reminderTimeString) // Show if reminder time passed or no reminder set
      ) {
        setShowFamilySetupModal(true);
        setHasShownFamilySetupModal(true);

        // Clear the reminder time since we're showing the modal
        if (shouldShowReminder) {
          await common.removeKey("familySetupReminderTime");
        }
      }

      await getAllIncomingGiftSubs(logUser.token, userData.Email, adminData); // Added fix to show Gift Modal
    } else {
      console.log(
        "----------------------READER ONLY PROFILE-----------------------------",
      );
      // if (adminData.Email == defaultFamilyData.Email) {
      //   setFamilyDialogVisible(true);
      // }
    }
  };

  const getAllIncomingGiftSubs = async (token, email, familyAdminData) => {
    try {
      const res = await coreService.getReceivedGiftSubs(email, token);
      const giftRecords = res.data;
      const unredeemedGifts = giftRecords.filter(
        (key) => key.RedemptionStatus == "1",
      );
      //setIncomingGifts(unredeemedGifts);

      if (!familyAdminData.isSubscribed && unredeemedGifts.length > 0) {
        console.log("SHOW GIFT ACCEPT MODAL HERE - ");
        setShowGiftDialog(true);
      }
    } catch (err) {
      console.log("ERROR getAllIncomingGiftSubs:", err);
      return [];
    }
  };

  const confirmPINset = () => {
    setShowPINDialog(false);
    navigation.navigate("EditFamilyProfile", {
      familyAdminData,
      AvatarID: familyAdminData.FamilyAvatarID,
      // FamilyReaders: readerItem,                   // Not in use
      flag: "EDIT",
      ParentScreen: "HomeScreen",
    });
  };

  const confirmGift = () => {
    setShowGiftDialog(false);
    navigation.navigate("GiftSubscription");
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

  const logoutAlert = () =>
    Alert.alert("Logout", "Do you really want to logout?", [
      {
        text: "No",
        onPress: () => console.log("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => logout() },
    ]);

  const handleFamilySetupContinue = () => {
    if (familyAdminData.PIN == null || familyAdminData.PIN == "") {
      console.log("SHOW SET PIN MODAL");
      setShowFamilySetupModal(false);
      setShowPINDialog(true);
    } else {
      setShowFamilySetupModal(false);
      const params = { mode: "ADD" };
      navigation.navigate("AddEditChildProfile", params);
    }
  };

  const handleFamilySetupRemindLater = async () => {
    setShowFamilySetupModal(false);
    // Set a reminder to show the modal again after 24 hours
    const reminderTime = new Date();
    reminderTime.setHours(reminderTime.getHours() + 24); // 24 hours from now
    await common.setAsyncVal(
      "familySetupReminderTime",
      reminderTime.toISOString(),
    );

    // Show a confirmation message
    common.showCustomMsg(
      "Reminder Set",
      "We'll remind you to set up your family in 24 hours.",
      "info",
      3000,
      (ScreenWidth * 9) / 10,
      12,
      "center",
    );
  };

  const handleFamilySetupDontAskAgain = async () => {
    setShowFamilySetupModal(false);
    await common.setAsyncVal("hasShownFamilySetupModal", true);
  };

  const handleOpenSelectChildModal = async () => {
    const userData = await common.getAsyncVal("LoggedUserData");
    if (userData?.UserTypeID === "3") {
      setFamilyDialogVisible(true);
    } else {
      setShowSelectChildModal(true);
    }
  };

  const handleCloseSelectChildModal = () => {
    setShowSelectChildModal(false);
  };

  const handleSelectChild = (child) => {
    setSelectedChild(child);
    console.log("Selected child:", child);
    // You can add additional logic here when a child is selected
  };

  // Handle cancel dialog close
  const handleCancel = () => {
    setFamilyDialogVisible(false);
  };

  // Handle continue confirmation
  const handleContinue = () => {
    setFamilyDialogVisible(false);
    navigation.navigate("AddFamilyProfile", {
      userItem: userData,
      flag: "ADD",
    });
  };

  // Get user photo based on userData
  const getUserPhoto = () => {
    if (userData) {
      if (userData.AvatarID != 1 && userData.AvatarID != null) {
        const pic = userImagePath + userData.AvatarID;
        return { uri: pic };
      } else {
        return icons.user_icon;
      }
    }
    return icons.user_icon;
  };

  const logout = async () => {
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
      await common.removeKey("BookCoversVersion");
      await cleanStorage();

      // Reset navigation stack to prevent back navigation
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "UserType" }],
        }),
      );
    } catch (err) {
      console.log("Error-", err);
    } finally {
    }
  };

  return (
    <ImageBackground
      source={icons.home_background}
      resizeMode="cover"
      style={styles.bg_img}
    >
      <View
        style={[
          styles.infoIconSafeArea,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingRight: Math.max(insets.right, 0),
          },
        ]}
      >
        <View
          style={[
            styles.infoIconContainer,
            { paddingRight: isTablet() ? 40 : 20 },
          ]}
          ref={infoIconRef}
          onLayout={(e) => {
            const { y, height, x, width } = e.nativeEvent.layout;
            setInfoPosition({ top: y + height + 5, right: 20, left: 20 });
          }}
        >
          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity
              onPress={() => {
                logoutAlert();
              }}
              style={styles.infoCircle}
            >
              {/* <BlurView style={styles.infoBlur2} blurType="light" blurAmount={5} /> */}
              <Image
                source={icons.shutdown_icon}
                style={{
                  width: 24,
                  height: 24,
                  tintColor: "white",
                  alignSelf: "center",
                }}
              />
              {/* </BlurView> */}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowInfo(true)}
              style={styles.infoCircle}
            >
              {/* <BlurView style={styles.infoBlur2} blurType="light" blurAmount={5} /> */}
              <Image
                source={icons.info_icon2}
                style={styles.infoIcon}
                resizeMode="contain"
              />
              {/* </BlurView> */}
            </TouchableOpacity>
          </View>
        </View>
      </View>
      {showInfo && (
        <InfoPopoverModal
          setShowInfo={setShowInfo}
          infoPosition={infoPosition}
        />
      )}
      <FamilySetupModal
        visible={showFamilySetupModal} // For Admin with no child
        onContinue={handleFamilySetupContinue}
        onRemindLater={handleFamilySetupRemindLater}
        onDontAskAgain={handleFamilySetupDontAskAgain}
      />
      <SelectChildModal
        visible={showSelectChildModal}
        onClose={handleCloseSelectChildModal}
        onSelectChild={handleSelectChild}
        childsView={false}
      />
      {/* Modal used for non-admin profile (Family Creation) */}
      <DeleteInvitationDialog
        visible={familyDialogVisible}
        onClose={handleCancel}
        onConfirm={handleContinue}
        actionType="familyCreation"
      />
      {/* Modal used for Pending Gift reminder  */}
      <ConfirmationDialog
        visible={showGiftDialog}
        title={Strings.homeScreen.giftModal.title}
        description={Strings.homeScreen.giftModal.desc}
        onContinue={confirmGift}
        onCancel={() => setShowGiftDialog(false)}
      />
      {/* Modal used for PIN set reminder before CHILD creation */}
      <ConfirmationDialog
        visible={showPINDialog}
        title={Strings.familyDetailsFlow.familyDetails.text10}
        description={Strings.familyDetailsFlow.familyDetails.text12}
        onContinue={confirmPINset}
        onCancel={() => setShowPINDialog(false)}
      />
      {/* Download Book Cover Modal */}
      <DownloadBookCoverModal visible={showPersonalizationModal} />
      <SafeAreaView style={styles.safe_area}>
        <View style={styles.overlay} />

        <ScrollView
          contentContainerStyle={[
            !isLandscape
              ? !isTablet()
                ? styles.inner_container
                : styles.inner_container_tablet
              : !isTablet()
              ? styles.inner_container_landscape
              : styles.inner_container_landscape_tablet,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* First row: 2 items */}
            <View style={styles.iconRow}>
              <Pressable
                style={[styles.iconItem, { flex: 1 }]}
                onPress={() => {
                  navigation.navigate("Families");
                }}
              >
                <View style={styles.bg}>
                  <Image source={icons.icon_1} style={styles.iconImage2} />
                </View>
                <Text
                  style={styles.iconLabel}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {Strings.homeScreen.text1}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.iconItem, { flex: 1 }]}
                onPress={() => {
                  navigation.navigate("GiftSubscription");
                }}
              >
                <View style={styles.bg}>
                  <Image source={icons.icon_2} style={styles.iconImage} />
                </View>
                <Text
                  style={styles.iconLabel}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {Strings.homeScreen.text2}
                </Text>
              </Pressable>
            </View>
            {/* Second row: 1 item */}
            <View style={styles.iconRowSingle}>
              <Pressable
                style={styles.iconItem}
                onPress={handleOpenSelectChildModal}
              >
                <View style={styles.bg}>
                  <Image source={icons.icon_3} style={styles.iconImage3} />
                </View>
                <Text style={styles.iconLabel}>{Strings.homeScreen.text3}</Text>
              </Pressable>
            </View>
            {/* Third row: 2 items */}
            <View style={styles.iconRow}>
              <Pressable
                style={[styles.iconItem, { flex: 1 }]}
                onPress={() => {
                  navigation.navigate({
                    name: "RecordingStudio",
                    key: `RecordingStudio-${Date.now()}`,
                  });
                }}
              >
                <View style={styles.bg}>
                  <Image source={icons.icon_4} style={styles.iconImage} />
                </View>
                <Text
                  style={styles.iconLabel}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {Strings.homeScreen.text4}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.iconItem, { flex: 1 }]}
                onPress={() => {
                  navigation.navigate("Bookshelves");
                }}
              >
                <View style={styles.bg}>
                  <Image source={icons.icon_5} style={styles.iconImage} />
                </View>
                <Text
                  style={styles.iconLabel}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {Strings.homeScreen.text5}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
      <View style={styles.bottomMenuContainer} pointerEvents="box-none">
        <SafeAreaView edges={["bottom"]}>
          <View style={styles.bottomMenuRow}>
            <TouchableOpacity
              style={styles.menuIconCircle}
              onPress={() => navigation.navigate("MenuScreen")}
            >
              {/* <BlurView
                style={[
                  styles.infoBlur,
                  {
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                  },
                ]}
                blurType="light"
                blurAmount={3}
              > */}
              {/* <Ionicons name="menu" size={28} color="#fff" /> */}
              <Image
                source={icons.menu}
                style={styles.img}
                resizeMode="contain"
              />
              {/* </BlurView> */}
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.menuIconCircle} onPress={() => {}}>
              <BlurView
                style={[
                  styles.infoBlur,
                  { width: 56, height: 56, borderRadius: 28 },
                ]}
                blurType="light"
                blurAmount={3}
              >
              <Ionicons name="notifications-outline" size={28} color="#fff" />
              </BlurView>
              <Image
                source={icons.notification}
                style={styles.img}
                resizeMode="contain"
              />
              {/* </BlurView> 
            </TouchableOpacity>*/}

            <TouchableOpacity
              style={styles.menuIconCircle}
              onPress={() => navigation.navigate("MyProfile")}
            >
              <Image
                source={getUserPhoto()}
                style={styles.userAvatar}
                resizeMode="cover"
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  bg_img: {
    flex: 1,
    width: "100%",
    marginTop: -20,
  },
  safe_area: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  inner_container: {
    width: "100%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
  },
  inner_container_tablet: {
    width: "70%",
    height: "80%",
    display: "flex",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    justifyContent: "center",
    marginTop: 38,
  },
  inner_container_landscape: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 56,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "70%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  content: {
    justifyContent: "center",
    alignItems: "center",

    flexGrow: 1,
    marginTop: 100,
    width: "100%",
  },
  iconRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    width: "100%",
  },
  iconRowSingle: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 24,
    width: "100%",
  },
  iconItem: {
    alignItems: "center",
    marginHorizontal: 16,
  },
  bg: {
    backgroundColor: COLORS.white,
    width: 96,
    height: 96,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  iconImage: {
    width: 84,
    height: 84,
    resizeMode: "contain",
    resizeMethod: "resize",
  },
  iconImage3: {
    width: 74,
    height: 74,
    resizeMode: "contain",
    resizeMethod: "resize",
  },
  iconImage2: {
    width: 90,
    height: 80,
    resizeMode: "contain",
    resizeMethod: "resize",
  },
  iconLabel: {
    color: COLORS.white,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
  },
  userName: {
    color: COLORS.white,
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
  },
  btn: {
    marginVertical: 8,
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: 270,
    height: 50,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    borderRadius: 12,
    marginTop: 28,
    marginBottom: 20,
  },
  btn_landscape: {
    marginVertical: 8,
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: 270,
    height: 50,
    width: "60%",
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    borderRadius: 12,
    marginTop: 50,
    marginBottom: 20,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  infoIconSafeArea: {
    position: "absolute",
    top: 10,
    right: 0,
    zIndex: 10,
    alignItems: "flex-end",
  },
  infoIconContainer: {},
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  hintDialogBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    width: "80%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  hintText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
    marginBottom: 15,
    lineHeight: 22,
  },
  infoCircle: {
    width: Platform.OS === "ios" ? 44 : 40,
    height: Platform.OS === "ios" ? 44 : 40,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.25)", // more visible semi-transparent white
    justifyContent: "center",
    alignItems: "center",
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.15,
    // shadowRadius: 6,
    // elevation: 4,
  },
  infoBlur2: {
    width: "100%",
    height: "100%",
    // borderRadius: 20,
    // justifyContent: "center",
    // alignItems: "center",
    // display: "flex",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    position: "relative",
  },
  infoBlur: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    display: "flex",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  img: {
    width: 24,
    height: 24,
    alignSelf: "center",
    backgroundColor: COLORS.transparent,
  },
  infoIcon: {
    height: 20,
    width: 20,
    alignSelf: "center",
  },
  bottomMenuContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 16,
    alignItems: "center",
    zIndex: 30,
    pointerEvents: "box-none",
  },
  bottomMenuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  menuIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0, 0, 0, 0.4)", // more visible semi-transparent white
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.15,
    // shadowRadius: 6,
    // elevation: 4,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  hatchOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  hatchBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  hatchContainer: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
});
