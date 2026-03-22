import React from "react";
import { useEffect, useState,useRef } from "react";
import { useIsFocused, useRoute } from "@react-navigation/native";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Platform,
  ImageBackground,
  //Modal,
  Alert,
  Dimensions,
  AppState,
} from "react-native";
import Modal from "react-native-modal";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { em, hm, W, H, recalculateLayoutConstants } from "../constants/uivar";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import _ from "underscore";
import common from "../services/common";
import config from "../config.json";
import HomeBG from "../assets/images/home2960x1440.jpg";
import { sub_icon } from "../constants/icons";
import FamilyPINModal from "./FamilyPINModal";
import FamilySelectModal from "./FamilySelectModal";
import InstructionModal from "./InstructionModal";
import HelpFamilyAdminModal from "./HelpFamilyAdminModal";
import BooksUpdate from "../components/BooksUpdate";
import BooksDownload from "../components/BooksDownload";
import Orientation from "react-native-orientation-locker";
import Strings from "../services/strings";
import { ScreenWidth } from "react-native-elements/dist/helpers";

const ParentHome = ({ route, navigation }) => {
  // const navigation = useNavigation();
  // const [headers, setHeaders] = useState(headersData);
  const router = useRoute();
  const isFocused = useIsFocused();
  const [DND, setDND] = useState(false);
  const [rerender, setRerender] = useState(0);
  const [bookList, setBookList] = useState([]);
  const [connFamily, setConnFamily] = useState([]);
  const [adminView, setAdminView] = useState(false);
  const [filteredBooks, setFilterData] = useState([]);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHeader, setSelectedHeader] = useState(1);
  const [deviceResln, setDeviceResolution] = useState("");
  const [familyModalData, setFamilyModalData] = useState("");
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [childModalVisible, setChildModalVisible] = useState(false);
  const [helpFAModalVisible, setHelpFAModalVisible] = useState(false);
  const [familySelectModalVisible, setFamilySelectModalVisible] =
    useState(false);
  const [callBooksUpdate, setCallBooksUpdate] = useState(false);
  const [callBooksDownload, setCallBooksDownload] = useState(false);
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [cartCount, setCartCount] = useState([]);
  var [adminData, setAdminData] = useState([]);
  var [searchView, setSearchView] = useState(false);
  var [userloggedout, setUserLogout] = useState(false);
  var [childItems, setChildItems] = useState([0]);
  var [connFamilyIDs, setConnFamilyIDs] = useState();
  var [defaultFamily, setDefaultFamily] = useState(null);
  var [appDocPath] = useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );
  var [appBookPath] = useState(appDocPath + "book-photos/");
  var [appRecPath] = useState(appDocPath + "Recordings/");
  const appState = useRef(AppState.currentState);
  let lastChecked = 0;
  const handleAppStateChange = (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // App has come to the foreground
        //clearCache();
        console.log("App activated");
        //if (shouldCheckForUpdates())
        {
          console.log("Time for updates Check");
          common.IsBookConfigUpdated();
        }
      }
      appState.current = nextAppState;
      console.log("appState: ", appState.current);
    };

  useEffect(() => {
    _fetchData();
  }, []);

  useEffect(() => {

      console.log("listernerAppStateChange addition");

      // const listernerAppStateChange = AppState.addEventListener(
      // "change",
      // handleAppStateChange
      // );
      // Lock to landscape mode immediately when component mounts
      Orientation.lockToLandscape();
      
      // Cleanup function - unlock all orientations when component unmounts
      return () => {
      
        Orientation.unlockAllOrientations();
        //console.log("listernerAppStateChange cleanup");
        // listernerAppStateChange.remove();
      };

  }, []);
  const [initializingData, setInitializingData] = useState(true); // <--- new flag
  useEffect(() => {    
    // Orientation.lockToLandscape();
    async function fetchData() {
      try {
      if (!isFocused) return;
      await common.getBestResolution();
      if (route.params && route.params.defaultHeader)
        // TODO: remove unnecessary code
        setSelectedHeader(route.params.defaultHeader);
      const loggedUser = await common.getAsyncVal("LoggedUser");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      const dnd = await common.getAsyncVal("DND"); // Do Not Disturb
      setLogUser(loggedUser);
      userData = loggedUserData;
      setUserData(loggedUserData);
      setDND(dnd);
      await getFamilyAdmin(loggedUser.token, loggedUserData.FamilyID);

      if (isFocused) {
        if (!loggedUser || !loggedUserData) navigation.navigate("Login");
        else if (loggedUser && loggedUserData) {
          setUserLogout(false);
          console.log("INSIDE LOAD REQUESTS isFocused- ", isFocused);
          console.log("User Data--  ", loggedUserData);
          console.log("User --  ", loggedUser);
          const exitedChild = await common.getAsyncVal("Loggedchild");
          const familyinfo = await common.getAsyncVal("FamilyDetails");
          const childIinfo = await common.getAsyncVal("ChildrenData"); // Children of logged-in's family for Modal
          const cartData = await common.getAsyncVal("SubscriptionCartData");
          const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
          const familyAdmin = await common.getAsyncVal("FamilyAdminData"); // Required for Admin-View
          const defaultFamilyData = await common.getAsyncVal(
            "DefaultFamilyData"
          );
          setAdminData(familyAdmin);
          defaultFamily = defaultFamilyData;
          setDefaultFamily(defaultFamilyData);
          console.log(
            "----------------------------defaultFamilyData- ",
            defaultFamilyData
          );
          if (
            familyAdmin &&
            loggedUserData.UserID == familyAdmin.FamilyAdminID
          ) {
            // TODO: Check and Shift this code inside getFamilyAdmin()
            setAdminView(true);
          }
          const res = await common.getAsyncVal("RESOLUTION");
          setDeviceResolution(() => {
            return res;
          });
          if (exitedChild) {
            navigation.navigate("ChildrenHome", {
              childData: exitedChild,
              AvatarID: exitedChild.AvatarID,
            });
          }

          // // LOAD AND SETUP BOOKS
          // const everLaunched = await common.getAsyncVal("HAS_LAUNCHED");
          // console.log(
          //   "----------------------------------------------PARENT HOME everLaunched - ",
          //   everLaunched
          // );

          // if (!everLaunched) {
          //   setCallBooksDownload(true);
          // } else {
          //   setCallBooksUpdate(true);
          // }
          // else

          setFamilyDetails(familyinfo);
          // const childIinfo = familyinfo.filter(
          //   (familyDetails) =>
          //     familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
          // );
          childItems = childIinfo;
          setChildItems(childIinfo);

          setConnFamily(connFamilyInfo);
          if (connFamilyInfo && connFamilyInfo.length > 0) {
            // Added fix for IAP
            const familyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
            console.log("familyIDs- ", familyIDs);
            await getSubscribedConnFamilies(familyIDs, loggedUser.token); // myFamily[0].FamilyID,
            await getBookshelfData(
              familyIDs,
              loggedUser.token,
              loggedUserData.FamilyID
            ); // Using it on ChildrenHome, WL
          } else {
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

          if (cartData) {
            var count = cartData.length;
            setCartCount(count);
            console.log("Cart Count-- ", count);
          } else {
            setCartCount(0);
          }

          var result =
            userData.UserTypeID == "2" &&
            (dnd == false || dnd == null) &&
            childItems.length <= 0;

          console.log("DND-- ", dnd);
          console.log("RESULT-- ", result);

          if (result) {
            // setHelpFAModalVisible(true);          // Modal code
            console.log("Conditions matched");

            await this.showHelpAlert(
              "Family Setup!",
              "You have created a family but have not created your children's profiles. Would you like help getting started?"
            );
            return true;
          } else {
            console.log("Conditions do not match");
            //  return false;
          }

          // Added fix for Item 57 from client sheet.
          // var condition =
          //   userData.UserTypeID == "3" &&
          //   userData.FamilyID == defaultFamily.FamilyID &&
          //   (dnd == false || dnd == null);

          // console.log("DND-- ", dnd);
          // console.log("condition-- ", condition);

          // if (condition) {
          //   // setHelpFAModalVisible(true);          // Modal code
          //   console.log("Conditions matched");

          //   await this.showReaderHelpAlert(
          //     "Create own Family!",
          //     "You have created your account but have not created your own family profile. Would you like help getting started?"
          //   );
          //   return true;
          // } else {
          //   console.log("Conditions do not match");
          //   return false;
          // }
        }
      }

      // if (
      //   loggedUserData &&
      //   loggedUser &&
      //   loggedUserData.FamilyID &&
      //   loggedUser.token
      // ) {
      //   // getBookstoreFamilyList(loggedUserData.FamilyID, loggedUser.token);
      // }

      //Handling of the Android Phone Back Button Press/Click
      //  if(route.name !="ParentHome")
      //  {
      //   return false;
      //   // navigation.goBack();
      //  }
      //  else
      //  {
      //    const backAction = () => {
      //     console.log("You can not go back PH");
      //     return true;
      //    };

      //   const backHandler = BackHandler.addEventListener(
      //     "hardwareBackPress",
      //     backAction
      //   );

      //   return () => backHandler.remove();
      //  }
    }
    finally {
      setInitializingData(false); // <--- mark finished
    }
  } 
    fetchData();    
    // return () => {
    //   Orientation.unlockAllOrientations();
    // };
  }, [isFocused]);

  async function _fetchData() {
    // const onChange = () => {
    //   recalculateLayoutConstants();
    //   setRerender((v) => v + 1); // force re-render
    // };
    // const sub = Dimensions.addEventListener("change", onChange);

    // LOAD AND SETUP BOOKS
    const everLaunched = await common.getAsyncVal("HAS_LAUNCHED");
    console.log(
      "----------------------------------------------PARENT HOME everLaunched - ",
      everLaunched
    );
    if (!everLaunched) {
      setCallBooksDownload(true);
    } else {
      setCallBooksUpdate(true);
    }
  }

  showHelpAlert = (helpHeaderText, message) => {
    return Alert.alert(
      helpHeaderText,
      message,
      [
        {
          text: "Don't Ask Again",
          onPress: async () => {
            await common.setAsyncVal("DND", true);
          },
        },
        {
          text: "Remind Me Later",
          onPress: () => {
            console.log("Remind Me Later");
          },
        },
        {
          text: "Yes",
          onPress: () => {
            navigation.navigate("ProfileManagement");
          },
        },
      ],
      { cancelable: true }
    );
  };

  // showReaderHelpAlert = (helpHeaderText, message) => {
  //   return Alert.alert(
  //     helpHeaderText,
  //     message,
  //     [
  //       {
  //         text: "Check the gift status",
  //         onPress: async () => {
  //           console.log("List of all the Gifts with status");
  //           common.showAlertMsg(
  //             "Info",
  //             "Screen Underconstruction",
  //             "info",
  //             3000
  //           );
  //         },
  //       },
  //       {
  //         text: "Create a family",
  //         onPress: () => {
  //           navigation.navigate("FamilyProfile", {
  //             userItem: userData,
  //             flag: "ADD",
  //           });
  //         },
  //       },
  //       {
  //         text: "Buy a gift",
  //         onPress: async () => {
  //           const params = {
  //             goToGiftPurchaseDetails: false,
  //           };
  //           navigation.navigate("MultiStepperGift", params);
  //         },
  //       },
  //     ],
  //     { cancelable: true }
  //   );
  // };

  // const handleLandscape = async () => {
  //   // ORIENTATION CHANGES CODE.
  //   //  const handleOrientationChange = (newOrientation) => {
  //   //     console.log("---------------------------------------------newOrientation-  ", newOrientation);
  //   //      Orientation.unlockAllOrientations();
  //   //   };
  //   //  Orientation.removeDeviceOrientationListener(PORTRAIT);
  //   //  Orientation.unlockAllOrientations();
  //   Orientation.lockToLandscape();
  // };
  const getFamilyAdmin = async (Token, FamilyID) => {
    try {
      console.log(
        "********************* Get FamilyAdminData ******************"
      );
      await coreService.getFamily(Token, FamilyID).then(async (res) => {
        adminData = res.data[0];
        setAdminData(res.data[0]);
        if (res.data[0]) {
          await common.setAsyncVal("FamilyAdminData", res.data[0]);
        }
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "LOGIN - getFamilyAdmin");
    }
  };

  const getBookshelfData = async (familyIDs, token, myFamily) => {
    try {
      coreService
        .getFamilyBookshelfSubs(familyIDs, token)
        .then(async (res) => {
          const sortedBookShelf = _.sortBy(res.data, "Name");
          const myBookshelf = sortedBookShelf.filter((obj) =>
            obj.FamilyID.includes(myFamily)
          );
          await common.setAsyncVal("FamilyBookshelf", myBookshelf);
          // console.log("myBookshelf--  ", myBookshelf);
          await common.setAsyncVal("BookshelfData", sortedBookShelf);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getSubscribedConnFamilies = async (familyIDs, token) => {
    try {
      await coreService
        .getSubscribedConnectedFamiliesStatus(token, familyIDs)
        .then(async (res) => {
          //  console.log("Family Status Response- ", res.data);
          setFamilyModalData(res.data);
          setConnFamilyIDs(familyIDs);
          if (res.data.subscribed.length > 0) {
            const subscribedFam = res.data.subscribed;
            const myFamily = subscribedFam.filter(
              (family) => family.FamilyID == userData.FamilyID
            );
            await common.setAsyncVal("SubscribedFamilies", myFamily); // TODO: remove this data and usage. Use FamilySubscription
            await common.setAsyncVal("FamilySubscription", myFamily[0]);
          }
          await common.setAsyncVal(
            "NotSubscribedFamilies",
            res.data.notSubscribed
          );
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }
  function OnHelpFAModalClosed() {
    console.log("OnHelpFAModalClosed");
    setHelpFAModalVisible(false);
  }
  var logout = async () => {
    setUserLogout(true);
    common.showAlertMsg("Logout", "You are Logged out", "info", 3000);

    // await navigation.navigate("Home");
    // navigation.dispatch(
    //   CommonActions.reset({
    //     index: 1,
    //     routes: [{ name: "Home" }],
    //   })
    // );

    try {
      await common.removeKey("FamilyDetails");
      await common.removeKey("FamilyAdminData");
      await common.removeKey("FamilyConnections");
      await common.removeKey("ChildrenData");
      await common.removeKey("LoggedUser");
      await common.removeKey("LoggedUserData");
      await common.removeKey("DND");
      await common.removeKey("SubscriptionCartData", []);
      await common.removeKey("FamilySubscription", []);
      await common.removeKey("FamilyTokens", []);
      Orientation.unlockAllOrientations();
      await cleanStorage();
      setChildItems([0]);
      await navigation.navigate("UserType");
    } catch (err) {
      console.log("Error-", err);
    }
  };
  const sleep = (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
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

  function bindModals() {
    // Single method for Both Child and Menu modals
    var pic = null,
      userPhoto;
    if (userData) {
      if (userData.AvatarID != 1 && userData.AvatarID != null) {
        pic = userImagePath + userData.AvatarID;
        userPhoto = { uri: pic };
      } else {
        userPhoto = icons.user_icon;
      }
    }

    return (
      <>
        <Modal
          isVisible={childModalVisible}
          // deviceWidth={(SIZES.width)/4}
          // deviceHeight={SIZES.height}
          onSwipeComplete={() => setChildModalVisible(false)}
          swipeDirection="right"
          onBackdropPress={() => setChildModalVisible(false)}
          animationIn="slideInRight"
          animationOut="slideOutRight"
          // customBackdrop={<View style={{ flex: 1 }} />}
          // animationInTiming ="500"
          // animationOutTiming ="500"
          // onRequestClose={() => {
          //   setChildModalVisible(!childModalVisible);
          // }}
          style={{
            // ...Platform.select({
            //   ios: { zIndex: 480 },
            //   android: { elevation: 400 },
            // }),
            marginTop: 0,
            marginRight: 0,
            marginBottom: 0,
            color: "white",
            // backgroundColor:"gray",
            //left : SIZES.width - 30 * em,
            // height: SIZES.height / 2,
            borderColor: "white",
            border: "2px",
            // width:SIZES.width/2
          }}
          // animationType="fade"
          // transparent={true}
          // supportedOrientations={["portrait", "landscape"]}
        >
          <View style={styles.rightMenuView}>
            <ScrollView style={styles.modalView}>
              {childItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    setChildModalVisible(false);
                    //console.log("SELECTED MODAL ITEM--  ", item)
                    if (adminView) {
                      navigation.navigate("ChildrenHome", {
                        childData: item, //,
                        //AvatarID: item.AvatarID,
                      });
                      setSearchView(false);
                    }
                  }}
                >
                  <View
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      flexDirection: "column",
                      // width: SIZES.width / 3,
                    }}
                  >
                    <View
                      key={item.MemberUserID}
                      style={[
                        styles.modalItem,
                        // { backgroundColor: COLORS.primary },
                      ]}
                    >
                      <Image
                        source={
                          item.AvatarID == null || item.AvatarID == "1"
                            ? icons.child3_icon
                            : { uri: userImagePath + item.AvatarID }
                        }
                        style={{
                          marginLeft: 4 * em,
                          marginTop: 0 * hm,
                          width: 45 * em,
                          height: 45 * em,
                          // backgroundColor: COLORS.white,
                          borderRadius: (45 * em) / 2,
                        }}
                      />
                      <Text
                        style={[styles.modalText]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {item.NickName}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              <View style={{ marginBottom: 24 }}></View>
            </ScrollView>
          </View>
        </Modal>

        <Modal
          isVisible={menuModalVisible}
          // deviceWidth={(SIZES.width)/4}
          // deviceHeight={SIZES.height}
          onSwipeComplete={() => setMenuModalVisible(false)}
          swipeDirection="right"
          onBackdropPress={() => setMenuModalVisible(false)}
          animationIn="slideInRight"
          animationOut="slideOutRight"
          // customBackdrop={<View style={{ flex: 1 }} />}
          // animationInTiming ="500"
          // animationOutTiming ="500"
          // onRequestClose={() => {
          //   setChildModalVisible(!childModalVisible);
          // }}
          style={{
            // ...Platform.select({
            //   ios: { zIndex: 480 },
            //   android: { elevation: 400 },
            // }),
            marginTop: 0,
            marginRight: 0,
            marginBottom: 0,
            color: "white",
            // backgroundColor:"gray",
            //left : SIZES.width - 30 * em,
            // height: SIZES.height / 2,
            borderColor: "white",
            border: "2px",
            // width:SIZES.width/2
          }}
          // animationType="fade"
          // transparent={true}
          // supportedOrientations={["portrait", "landscape"]}
        >
          <View style={styles.rightMenuView}>
            <ScrollView style={styles.modalView}>
              <TouchableOpacity
                onPress={() => {
                  setMenuModalVisible(false);
                  //setSearchView(false);
                }}
              >
                <View
                  style={[
                    styles.modalBtn,
                    {
                      display: "flex",
                      flexWrap: "wrap",
                      flexDirection: "column",
                      backgroundColor: COLORS.black,
                      height: 20 * hm,
                    },
                  ]}
                ></View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setMenuModalVisible(false);
                  navigation.navigate("FamilyDetails");
                  //setSearchView(false);
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
                    // width: SIZES.width / 3,
                  }}
                >
                  <View style={[styles.modalBtn]}>
                    <Image
                      source={icons.my_family_icon}
                      style={{
                        marginLeft: 6 * em,
                        width: 40 * em,
                        height: 40 * em,
                        backgroundColor: COLORS.white,
                        borderRadius: (40 * em) / 2,
                        // tintColor: COLORS.white,
                      }}
                    />
                    <Text
                      style={[styles.modalText]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      Family Details
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setMenuModalVisible(false);
                  navigation.navigate("Settings", {
                    AvatarID: userData.AvatarID,
                  });
                  setSearchView(false);
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
                    // width: SIZES.width / 3,
                  }}
                >
                  <View style={[styles.modalBtn]}>
                    <Image
                      source={userPhoto}
                      style={{
                        marginLeft: 6 * em,
                        width: 40 * em,
                        height: 40 * em,
                        backgroundColor: "#0600d7", //COLORS.royalBlue,
                        borderRadius: (40 * em) / 2,
                      }}
                    />
                    <Text
                      style={[styles.modalText]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      My Details
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  refreshBookData();
                  setMenuModalVisible(false);
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
                    // width: SIZES.width / 3,
                  }}
                >
                  <View style={[styles.modalBtn]}>
                    <Image
                      source={icons.refresh_icon}
                      style={{
                        marginTop: 4 * em,
                        paddingLeft: 15 * em,
                        marginLeft: 7 * em,
                        width: 35 * em,
                        height: 35 * em,
                        // backgroundColor: COLORS.white,
                        // borderRadius: 43 / 2,
                        tintColor: COLORS.white,
                      }}
                    />
                    <Text
                      style={[styles.modalText]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      Sync Books
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  setMenuModalVisible(false);
                  await sleep(500); // Adding sleep as Exit Modal gets before the menu disappears leading to Modal conflict in IoS
                  setExitModalVisible(true);
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
                    // width: SIZES.width / 3,
                  }}
                >
                  <View style={[styles.modalBtn]}>
                    <Image
                      source={icons.share_icon}
                      style={{
                        marginTop: 3 * em,
                        paddingLeft: 15 * em,
                        marginLeft: 7 * em,
                        width: 37 * em,
                        height: 37 * em,
                        // backgroundColor: COLORS.white,
                        // borderRadius: 43 / 2,
                        tintColor: COLORS.white,
                      }}
                    />
                    <Text
                      style={[styles.modalText]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      Share
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
              {/* <TouchableOpacity
                onPress={() => {
                  setMenuModalVisible(false);
                  common.showAlertMsg(
                    "Sorry!!!",
                    "Settings is Under-Construction...  ;-)",
                    "info",
                    3000
                  );
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
                    // width: SIZES.width / 3,
                  }}
                >
                  <View style={[styles.modalBtn]}>
                    <Image
                      source={icons.settings_icon}
                      style={{
                        marginLeft: 4 * em,
                        width: 44 * em,
                        height: 44 * em,
                        //  backgroundColor: COLORS.white,
                        borderRadius: (44 * em) / 2,
                      }}
                    />
                    <Text style={[styles.modalText, { paddingBottom: 4 * hm }]}>
                      Settings
                    </Text>
                  </View>
                </View>
              </TouchableOpacity> */}
              <TouchableOpacity
                onPress={() => {
                  setMenuModalVisible(false);
                  logoutAlert();
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
                    // width: SIZES.width / 3,
                  }}
                >
                  <View style={[styles.modalBtn]}>
                    <Image
                      source={icons.shutdown_icon}
                      style={{
                        marginTop: 3 * em,
                        width: 39 * em,
                        height: 39 * em,
                        marginLeft: 7 * em,
                        borderRadius: (39 * em) / 2,
                        tintColor: COLORS.white,
                      }}
                    />
                    <Text
                      style={[styles.modalText]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      Log Out
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              <View style={{ marginBottom: 24 }}></View>
            </ScrollView>
          </View>
        </Modal>
      </>
    );
  }

  {
    /* {searchView ? (
              <Searchbar
                value={filteredBooks}
                updateSearch={updateSearch}
                onChangeText={onChangeSearch}
                style={{
                  marginright: 10 * em,
                  width: 250 * em,
                  alignSelf: "flex-start",
                }}
                //  style={{ marginBottom: 8 * hm, alignSelf: "flex-start" }}
              />
            ) : (
              <TouchableOpacity
                style={styles.vwSearch}
                onPress={() => setSearchView(true)}
              >
                <Image
                  style={styles.icSearch}
                  source={require("../assets/icons/search_icon.png")}
                />
              </TouchableOpacity>
            )} */
  }

  {
    /* <Searchbar
              value={filteredBooks}
              updateSearch={updateSearch}
              onChangeText={onChangeSearch}
              style={{ marginright: 10 * em, width: 250 * em }}
            /> */
  }

  {
    /* <View style={{ flex: 1,flexDirection:"row",justifyContent:"flex-end"}}>
              
              <TouchableOpacity
                style={{ alignSelf: "flex-end" }}
                onPress={() => {
                  navigation.navigate("Search");
                }}
              >
                <Image
                  source={icons.search_icon}
                  style={{
                    //  marginLeft: SIZES.radius,
                    width: 30,
                    height: 30,
                    backgroundColor: COLORS.black,
                    //  tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity> */
  }

  const refreshBookData = async () => {
    if (logUser && userData) {
      await coreService.getAllBooksForce().then((res) => {
        setBookList(res);
        setFilterData(res);
      });
      if (connFamilyIDs && connFamilyIDs.length > 0) {
        await getBookshelfData(connFamilyIDs, logUser.token, userData.FamilyID);
      }
      await getFamilyDetails(logUser.token, userData.FamilyID);
      // getAllReadRequest();
    } else common.showAlertMsg("Error", "No User Data", "Error", 3000);
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      await coreService
        .getFamilyDetails(Token, FamilyID)
        .then(async (apiResponse) => {
          await common.setAsyncVal("CompleteFamilyDetail", apiResponse.data);
          const familyDetails = apiResponse.data.filter(
            (obj) => obj.IsACTIVE == 1
          );
          await common.setAsyncVal("FamilyDetails", familyDetails);
          setFamilyDetails(familyDetails);
        });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  function renderHeaders() {
    var pic = null,
      userPhoto;
    if (userData) {
      if (userData.AvatarID != 1 && userData.AvatarID != null) {
        pic = userImagePath + userData.AvatarID;
        userPhoto = { uri: pic };
      } else {
        userPhoto = icons.user_icon;
      }
    }
    // Tab View Code
    /*  const renderItem = ({ item }) => {
      return (
        <TouchableOpacity
          style={{ flex: 1, marginRight: SIZES.padding }}
          onPress={() => setSelectedHeader(item.id)}
        >
          {selectedHeader == item.id && (
            <Text style={{ ...FONTS.h2, color: COLORS.white }}>
              {item.Title}
            </Text>
          )}
          {selectedHeader != item.id && (
            <Text style={{ ...FONTS.h2, color: COLORS.lightGray }}>
              {item.Title}
            </Text>
          )}
        </TouchableOpacity>
      );
    };
 */

    return (
      <View
        style={{
          flex: 1,
          paddingLeft: SIZES.padding,
          flexDirection: "row",
          alignItems: "flex-end",
          justifyContent: "flex-end",
          
        }}
      >
        {adminData && adminData.isSubscribed == 0 ? (
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.white,
              alignSelf: "flex-start",
              marginRight: 16 * em,
              backgroundColor: COLORS.grouponGreen, // paddingVertical: 4 * em,
              paddingHorizontal: 8 * em,
            }}
          >
            Subscribe to access the full library
          </Text>
        ) : (
          <></>
        )}
        <TouchableOpacity
          style={{
            marginTop: SIZES.radiusLow,
            marginBottom: 2 * em,
            marginHorizontal: 8 * em,
            width: 37 * em,
            height: 37 * em,
            borderRadius: (37 * em) / 2,
            //  alignSelf: "flex-start",
            backgroundColor: COLORS.white,
            ...Platform.select({
              ios: { zIndex: 350 },
            }),
          }}
          onPress={() => setModalVisible(true)}
        >
          <Image
            source={icons.info_icon}
            style={{
              width: 37 * em,
              height: 37 * em,
              borderRadius: (37 * em) / 2,
              tintColor: COLORS.lightBlue,
              ...Platform.select({
                ios: { zIndex: 350 },
                //   android: { elevation: 300 },
              }),
            }}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={async () => {
            {
              connFamily && connFamily.length > 0
                ? setFamilySelectModalVisible(true)
                : common.showAlertMsg(
                    "No Family Found",
                    "Please create family or join other family by accepting invite.",
                    "warning",
                    3000
                  );
            }
          }}
        >
          <Image
            source={sub_icon}
            resizeMode="cover"
            style={{
              marginRight: 8 * em,
              marginBottom: 2 * em,
              width: 37 * em,
              height: 37 * em,
              borderRadius: (37 * em) / 2,
              // backgroundColor: COLORS.black,
              //tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity>
        {/*  <FlatList
          data={headers}
          showsHorizontalScrollIndicator={false}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          horizontal
        /> */}

        {/* <TouchableOpacity onPress={() => refreshBookData()}>
          <Image
            source={icons.refresh_icon}
            resizeMode="cover"
            style={{
              marginRight: 17 * em,
              width: 23 * em,
              height: 23 * em,
              backgroundColor: COLORS.black,
              //tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity> */}

        {/* <TouchableOpacity
          //style={{ alignSelf: "flex-end" }}
          onPress={() => {
            setSearchView(!searchView);
            console.log("SearchView- ", searchView);
            // navigation.navigate("Search");
          }}
        >
          <Image
            source={icons.search_icon}
            style={{
              marginRight: 9 * em,
              marginBottom: 1* em,
              width: 29,
              height: 29,
              backgroundColor: COLORS.black,
              tintColor: "#3933ff",
            }}
          />
        </TouchableOpacity>

        {childItems.length > 0 ? (
          <TouchableOpacity
            onPress={() => {
             // setChildModalVisible(true);
            }}
          >
            <Image
              source={icons.child_switch}
              style={{
                marginRight: 9 * em,
                width: 35,
                height: 35,
                backgroundColor: COLORS.black,
                // borderRadius: 41 / 2,
              }}
            />
          </TouchableOpacity>
        ) : (
          <></>
        )}
        <TouchableOpacity
          onPress={() => {
            // common.showAlertMsg(
            //   "Sorry!!!",
            //   "Cart is Under-Construction...  ;-)",
            //   "info",
            //   3000
            // );
            navigation.navigate("Cart", {
              token: logUser.token,
              currentlySelectedItem: "",
            });
            setSearchView(false);
          }}
        >

          <ImageBackground
            source={icons.cart_icon}
            resizeMode="cover"
            style={{
              marginRight: 13 * em,
              width: 33,
              height: 33,
              marginBottom: 2,
              backgroundColor: COLORS.black,
              //tintColor: COLORS.white,
            }}
          >
          <Badge containerStyle={{ position: 'absolute', top: -4, left: 16 }}
          value={cartCount} status="success" />
          </ImageBackground>
        </TouchableOpacity> */}
        <Image
          source={userPhoto}
          resizeMode="cover"
          style={{
            marginRight: 8 * em,
            marginBottom: 2 * em,
            width: 37 * em,
            height: 37 * em,
            borderRadius: (37 * em) / 2,
            // backgroundColor: COLORS.black,
            //tintColor: COLORS.white,
          }}
        />

        <TouchableOpacity
          onPress={() => {
            setMenuModalVisible(true);
          }}
        >
          <Image
            source={icons.menu_icon}
            resizeMode="cover"
            style={{
              marginTop: 5 * em,
              marginRight: 17 * em,
              width: 45 * em,
              height: 45 * em,
              // backgroundColor: COLORS.black,
              //tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity>
      </View>
    );
  }

  var cleanStorage = async () => {
    console.log("CLEANING IMAGES");
    await coreService.getAllBooks().then((res) => {
      res.filter(async (obj) => {
        var pagesLocalFolder = appBookPath + obj.ImagePath + "/" + obj.Name;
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

  function renderImgButtons() {
    if (initializingData) return null;
      return (
        <View style={{ alignItems: "center" }}>
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("BookStore");
              }}
            >
              <Image
                source={icons.bookPreviews_icon}
                style={{
                  width: 120 * em,
                  height: 120 * em,
                  borderRadius: (120 * em) / 2,
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("BookShelfParent", {
                  bookList: { bookList },
                  searchView: { searchView },
                });
              }}
            >
              <Image
                source={icons.familyBookshelves_icon}
                style={{
                  marginLeft: SIZES.padding4,
                  width: 120 * em,
                  height: 120 * em,
                  borderRadius: (120 * em) / 2,
                }}
              />
            </TouchableOpacity>
            {userData && userData.UserTypeID != "3" && childItems.length > 0 ? (
              <TouchableOpacity
                onPress={() => {
                  setChildModalVisible(true);
                  // navigation.navigate("BookShelf", { childData: childData });
                }}
              >
                <Image
                  source={icons.childSwitch_icon}
                  style={{
                    marginLeft: SIZES.padding4,
                    width: 120 * em,
                    height: 120 * em,
                    borderRadius: (120 * em) / 2,
                  }}
                />
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={{ flexDirection: "row", marginVertical: 30 * hm }}>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("WishListParent", {
                  bookList: { bookList },
                  searchView: { searchView },
                  // callback:{UpdateCartCount}
                });
              }}
            >
              <Image
                source={icons.wishlist_icon1}
                style={{
                  width: 120 * em,
                  height: 120 * em,
                  borderRadius: (120 * em) / 2,
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("ReadRequestParent", {
                  bookList: { bookList },
                  searchView: { searchView },
                });
              }}
            >
              <Image
                source={icons.recordingStudio_icon}
                style={{
                  marginLeft: SIZES.padding4,
                  width: 120 * em,
                  height: 120 * em,
                  borderRadius: (120 * em) / 2,
                }}
              />
            </TouchableOpacity>
            {
              // Commented this icon for beta release as per HMR-760
              /* <TouchableOpacity
              onPress={() => {
                common.showAlertMsg(
                  "Info",
                  "Little Voices is Under-Construction",
                  "info",
                  3000
                );
                // navigation.navigate("BookShelf", { childData: childData });
              }}
            >
              <Image
                source={icons.listen_icon}
                style={{
                  marginLeft: SIZES.padding4,
                  width: 120 * em,
                  height: 120 * em,
                  borderRadius: (120 * em) / 2,
                }}
              />
            </TouchableOpacity> */
            }
          </View>
        </View>
      );
  }

  async function OnClickShare() {
    setExitModalVisible(false);
    console.log("OnClickShare");
    //await sleep(500);
    common.shareMessage();
  }
  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }
  function OnlistModalClosed() {
    console.log("OnModalClosed");
    setFamilySelectModalVisible(false);
  }
  if (userloggedout)
    return <View style={{ flex: 1, backgroundColor: COLORS.black }}></View>;

  return (
    <View
      style={{
        flex: 1, // backgroundColor: COLORS.black
      }}
    >
      <ImageBackground
        source={HomeBG}
        resizeMode="cover"
        style={{
          width: W,
          height: H,
          // borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <View style={{ height: 30 * em, marginTop: SIZES.paddingLow }}>
          {renderHeaders()}
          {bindModals()}
        </View>
        {/* Body Section */}
        <View style={{ marginTop: 20 * em }}>{renderImgButtons()}</View>
      </ImageBackground>
      {familySelectModalVisible ? (
        <FamilySelectModal
          ModalClosed={OnlistModalClosed}
          isVisible={familySelectModalVisible}
          familyModalData={familyModalData}
        />
      ) : null}
      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={OnClickShare}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
      <InstructionModal ModalClosed={OnModalClosed} isVisible={modalVisible} />
      {/* userData.UserTypeID == "2" &&               // Modal code
      (DND == false || DND == null) &&
      childItems.length <= 0 ? (
        <HelpFamilyAdminModal
          ModalClosed={OnHelpFAModalClosed}
          isVisible={helpFAModalVisible}
          // currentlySelectedItem={currentlySelectedItem}
        />
      ) : null */}
      {callBooksUpdate ? <BooksUpdate /> : <></>}
      {callBooksDownload ? <BooksDownload /> : <></>}
    </View>
  );
};

export default ParentHome;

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
    marginTop: SIZES.radius,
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
  acceptedStatus: {
    ...FONTS.body3,
    color: COLORS.grouponGreen,
    fontWeight: "bold",
    alignSelf: "flex-start",
    marginLeft: SIZES.paddingL,
    marginTop: 20 * hm,
  },
  // MODAL STYLE
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    fontSize: 20,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
    textAlign: "right",
    flex: 1,
  },
  modalBtn: {
    width: 220 * em,
    backgroundColor: "#0600d7", //#3933ff - Another color choice we have
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
    height: 100 * hm,
  },
  modalItem: {
    width: 220 * em,
    backgroundColor: "#0600d7", //#3933ff - Another color choice we have
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
    height: 110 * hm,
  },
  centeredView: {
    flex: 1,
    justifyContent: "flex-start",
    alignSelf: "center",
    alignItems: "center",
    marginTop: SIZES.radiusLow,
    marginEnd: SIZES.padding3,
  },
  rightMenuView: {
    flex: 1,
    justifyContent: "flex-end",
    alignSelf: "flex-end",
    alignItems: "center",
    marginTop: 0,
    marginEnd: 0,
  },
  modalView: {
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 11,
    backgroundColor: COLORS.black,
    borderRadius: 0,
    paddingRight: 11,
    paddingLeft: 11,
    paddingTop: 11,
    paddingBottom: 11,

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
  vwSearch: {
    // flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
    //marginRight: 8 * em,
    // backgroundColor: COLORS.primary,
    height: 30,
    width: 30,
  },
  icSearch: {
    alignSelf: "center",
    justifyContent: "center",
    padding: 2,
    marginTop: 4 * hm,
    // height: 35*hm,
    // width: 19*em,
    height: 20,
    width: 20,
    backgroundColor: COLORS.black,
  },
});

// const headersData = [
//   {
//     id: 1,
//     Title: "Book Store",
//     Data: bookList,
//   },
//   {
//     id: 2,
//     Title: "Wishlist",
//     Data: bookList,
//   },
//   {
//     id: 3,
//     Title: "Book Shelf",
//     Data: [],
//   },
//   {
//     id: 4,
//     Title: "Reading Corner",
//     Data: bookList,
//   },
// ];

// const getCurrentDate = () => {
//   var date = new Date().getDate();
//   var month = new Date().getMonth() + 1;
//   var year = new Date().getFullYear();

//   return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
// };

// function renderPurchaseButton(item) {
//   return (
//     <TouchableOpacity
//       style={[styles.button, { backgroundColor: COLORS.lightGreen }]}
//       onPress={() => {
//         // console.log("ITEM--  ", item);
//         //  updateSearch("");
//         onChangeSearch("");
//         navigation.navigate("Cart", {
//           token: logUser.token,
//           currentlySelectedItem: item,
//         });
//         setSearchView(false);
//       }}
//     >
//       <Text style={{ ...FONTS.h3, color: COLORS.white }}>Purchase</Text>
//     </TouchableOpacity>
//   );
// }

// function renderCancelButton(obj) {
//   return (
//     <TouchableOpacity
//       style={[styles.button, { backgroundColor: COLORS.royalBlue }]}
//       onPress={() => {
//         setReqFlow("OUTGOING");
//         var req1 = obj.REQUESTEE.split(", ");
//         if (req1.length > 1) {
//           // setChildModalVisible(true);
//           setupKeyValue(obj, "OUTGOING");
//         } else {
//           updateRequestStatus(obj.RequestId, "8", "Cancelled");
//         }
//       }}
//     >
//       <Text style={{ ...FONTS.h3, color: COLORS.white }}>Cancel</Text>
//     </TouchableOpacity>
//   );
// }

// function renderWishlistView(wishList) {
//   return (
//     <View
//       style={{
//         flex: 1,
//         marginTop: SIZES.radius,
//         paddingLeft: SIZES.padding,
//       }}
//     >
//       {wishList.map((item, index) => (
//         <View style={{ marginVertical: SIZES.base }} key={index}>
//           <View style={{ flex: 1, flexDirection: "row" }}>
//             {/* Book Cover */}
//             <Image
//               // No BooKID in this item
//               source={
//                 bookList.find((key) => key.Name == item.BookName)
//                   ? //images.bookImages.find((key) => key.name == item.BookName)?
//                     {
//                       uri:
//                         appBookPath +
//                         bookList.find((key) => key.Name == item.BookName)
//                           .ImagePath +
//                         //images.bookImages.find((key) => key.name == item.BookName).UID
//                         "/COVERFRONT.jpg",
//                     }
//                   : {
//                       uri: appBookPath + "defaultBook.jpg",
//                     }
//               }
//               resizeMode="cover"
//               style={{
//                 width: 180,
//                 height: 180,
//                 borderRadius: 20,
//               }}
//             />

//             <View style={{ flex: 1, marginLeft: SIZES.radius }}>
//               {/* Book name */}
//               <View>
//                 <Text
//                   style={{
//                     paddingRight: SIZES.padding,
//                     ...FONTS.h2,
//                     color: COLORS.white,
//                   }}
//                 >
//                   {item.BookName}
//                 </Text>

//                 <View style={{ flexDirection: "row" }}>
//                   <Text
//                     style={{
//                       ...FONTS.h3,
//                       color: COLORS.lightGray,
//                       marginHorizontal: 8,
//                     }}
//                   >
//                     {item.REQUESTOR}
//                     <Text>
//                       {item.REQUESTOR && item.REQUESTEE ? " to " : ""}
//                     </Text>
//                     {item.REQUESTEE}
//                   </Text>
//                 </View>
//               </View>

//               {/* Button Logic */}
//               <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
//                 {item.TYPE == "INCOMING"
//                   ? renderPurchaseButton(item)
//                   : renderCancelButton(item)}
//               </View>
//             </View>
//           </View>
//         </View>
//       ))}
//     </View>
//   );
// }

// const checkFileExists = async (filePath, fileName, extension) => {
//   var retVal;
//   await RNFS.exists(filePath + "/" + fileName + "." + extension).then(
//     (res) => {
//       //console.log("CHECKING -", fileName+"."+extension +" RESULT => EXISTS - "+ res );
//       retVal = res ? "" : fileName;
//     }
//   );
//   return retVal;
// };

// const uploadBundle = async (item, userName) => {
//    console.log("UploadBundle");
//   // VALIDATE whether all pages with text are recorded
//   console.log("THIS IS THE ITEM ", item);
//   var fromList = (item.TYPE == "INCOMING"
//     ? item.REQUESTOR
//     : item.REQUESTEE
//   ).split(", ");
//   var reqList = (item.TYPE == "INCOMING"
//     ? item.RequestId
//     : item.RequestId
//   ).split(", ");
//   // console.log(fromList);
//   // console.log(reqList);
//   for (var i = 0; i < fromList.length; i++) {
//     var presentreq = reqList[i];
//     // console.log(presentreq);
//     var toName = fromList[i];
//     var missingPages = await validateBundle(item, userName, toName);
//     if (missingPages == "") {
//       //NO FILES ARE MISSING FROM RECORDING

//       await zipBundle(item, userName, toName);
//       await updateRequestStatus(presentreq, "7", "Completed");
//       await refreshBookData();
//       await RNFS.unlink(
//         RNBackgroundDownloader.directories.documents +
//           "/Recordings/" +
//           item.BookName +
//           "-" +
//           userName +
//           "-" +
//           toName +
//           ".zip"
//       );
//       common.showAlertMsg(
//         "SUCCESS: (" + toName + ")",
//         "UPLOAD SUCCESSFUL ",
//         "success",
//         3000
//       );
//     }
//   }
// };

// var uploadBegin = (response) => {
//   // var jobId = response.jobId;
//   // console.log('UPLOAD HAS BEGUN! JobId: ' + jobId);
// };

// var uploadProgress = (response) => {
//   // var percentage = Math.floor((response.totalBytesSent/response.totalBytesExpectedToSend) * 100);
//   // console.log('UPLOAD IS ' + percentage + '% DONE!');
// };

// saveFileOnServer = async (item, userName, toName) => {
//   console.log("Inside saveFileOnServer");
//   var fileFullPath =
//     appRecPath + item.BookName + "-" + userName + "-" + toName + ".zip";
//   var form = new FormData();
//   if (await RNFS.exists(fileFullPath)) {
//     if (Platform.OS === "android") {
//       const grants = await PermissionsAndroid.requestMultiple([
//         PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//         PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
//       ]);
//     }
//     RNFS.readFile(fileFullPath, "base64").then((file) => {
//       form.append("file", file);
//       coreService.SaveRecordings(
//         form,
//         item.BookName + "-" + userName + "-" + toName + ".zip",
//         "Recordings"
//       );
//     });
//   } else {
//     console.log("file doesnt exists");
//   }
// };

// zipBundle = async (item, userName, toName) => {
//   console.log("INSIDE ZIP BUNDLE");
//   var recPath =
//     RNBackgroundDownloader.directories.documents +
//     "/Recordings/" +
//     item.BookName +
//     "/" +
//     userName +
//     "/" +
//     toName +
//     "/";
//   zip(
//     recPath,
//     RNBackgroundDownloader.directories.documents +
//       "/Recordings/" +
//       item.BookName +
//       "-" +
//       userName +
//       "-" +
//       toName +
//       ".zip"
//   )
//     .then((path) => {
//       //setProcessView("PLAY");
//       console.log(path);
//       saveFileOnServer(item, userName, toName);
//     })
//     .catch((error) => {
//       console.error(error);
//       //setProcessView("DOWNLOAD");
//     });
// };

// validateBundle = async (item, userName, toName) => {
//   console.log("INSIDE validateBundle");
//   // console.log(RNBackgroundDownloader.directories.documents);

//   var missingPages = "";
//   var fromName = item.TYPE == "INCOMING" ? item.REQUESTOR : item.REQUESTEE;
//   var retVal = 0;
//   var recPath =
//     RNBackgroundDownloader.directories.documents +
//     "/Recordings/" +
//     item.BookName +
//     "/" +
//     userName +
//     "/" +
//     toName +
//     "/";
//   //console.log(recPath);
//   var recPages = await getAllBookPages(
//     bookList.find((key) => key.Name == item.BookName).BookID
//     //images.bookImages.find((book) => book.name == item.BookName).id
//   );
//   recPages = bookPageList.filter((obj) => obj.BookText.length > 0);

//   //FOR LOOP HERE
//   for (var i = 0; i < recPages.length; i++) {
//     var result = await checkFileExists(
//       recPath,
//       recPages[i].PageName,
//       "m4a"
//       //Platform.select({ ios: "m4a", android: "mp3" })
//     );
//     missingPages += result ? result + ", " : "";
//   }
//   console.log("MISSING RECORDING ("+ toName+ "):", missingPages);
//   if (missingPages) {
//     common.showCustomMsg(
//       "MISSING RECORDING (" + toName + "):",
//       missingPages,
//       "warning",
//       4500,
//       500,
//       20,
//       "center"
//     );
//   }
//   return missingPages;
// };

// var processPercent = 0;
// downloadBundle = async (item, fromName, toName) => {
//   var recFileName = item.BookName + "-" + fromName + "-" + toName;
//   var downloadFileName =
//     item.BookName + "-" + fromName + "-" + toName + ".zip"; // name of the file on server
//   console.log(recFileName);
//   var retVal = 0;
//   var recSavePath =
//     appRecPath + item.BookName + "/" + fromName + "/" + toName;
//   var folderPath =
//     RNBackgroundDownloader.directories.documents + "/Recordings/";
//   var bundleDownloadURL = config.rapidServerPath + config.DownloadFile;
//   var downloadFilePath = config.Recordings + downloadFileName; // path of the file on server
//   console.log(downloadFilePath);
//   var task = RNBackgroundDownloader.download({
//     id: item.RequestId,
//     url: bundleDownloadURL,
//     headers: {
//       Apikey: "XYZ",
//       Authorization: logUser ? logUser.token : "",
//       path: downloadFilePath,
//     },
//     destination:
//       folderPath +
//       "/" +
//       item.BookName +
//       "/" +
//       fromName +
//       "/" +
//       toName +
//       ".zip",
//   })
//     .begin((expectedBytes) => {
//       console.log(`DOWNLOADING RECORDING - ${expectedBytes} bytes!`);
//     })
//     .progress((percent) => {
//       processPercent = Number(percent * 100);
//       console.log("DOWNLOAD PERCENT -: " + processPercent + "%");
//     })
//     .done(() => {
//       console.log("Download is done!");
//       unzip(
//         folderPath +
//           "/" +
//           item.BookName +
//           "/" +
//           fromName +
//           "/" +
//           toName +
//           ".zip",
//         folderPath + "/" + item.BookName + "/" + fromName + "/" + toName,
//         "UTF-8"
//       )
//         .then((path) => {
//           console.log(`UnZip completed at ${path}`);
//           RNFS.unlink(
//             folderPath +
//               "/" +
//               item.BookName +
//               "/" +
//               fromName +
//               "/" +
//               toName +
//               ".zip"
//           );
//         })
//         .catch((error) => {
//           console.error(error);
//         });
//     })
//     .error((error) => {
//       console.log("Download canceled due to error: ", error);
//     });
// };

// takeReqAction = (reqItem) => {
//   //console.log(JSON.stringify(reqItem));
//   setReqFlow(reqItem.TYPE);
//   var req1 =
//   //  reqItem.TYPE == "OUTGOING"  ? reqItem.REQUESTEE.split(", ") :
//     reqItem.REQUESTOR.split(", ");

//   if (req1.length > 1) {
//     setChildModalVisible(true);
//     setupKeyValue(reqItem, reqItem.TYPE);
//   } else {
//     if (reqItem.TYPE == "OUTGOING" && reqItem.ReqStatusText == "Created")
//       updateRequestStatus(reqItem.RequestId, "8", "Cancelled");
//     else if (
//       reqItem.TYPE == "OUTGOING" &&
//       reqItem.ReqStatusText == "Completed"
//     ) {
//       //console.log("file:///"+RNBackgroundDownloader.directories.documents+"/Recordings/"+reqItem.BookName+"/"+reqItem.REQUESTEE+"/"+userData.FullName);

//       RNFS.exists(
//         appRecPath +
//           reqItem.BookName +
//           "/" +
//           reqItem.REQUESTEE +
//           "/" +
//           userData.FullName
//       ).then((exists) => {
//         //console.log("searchin for this", exists);
//         if (exists) {
//           console.log("if");
//           goToRelevantScreen(reqItem, reqItem.REQUESTEE, reqItem.REQUESTOR);
//         } else {
//           console.log("else");
//           downloadBundle(reqItem, reqItem.REQUESTEE, reqItem.REQUESTOR);
//           goToRelevantScreen(reqItem, reqItem.REQUESTEE, reqItem.REQUESTOR);
//         }
//       });
//     } else if (
//       reqItem.TYPE == "INCOMING" &&
//       reqItem.ReqStatusText == "Created"
//     ) {
//       updateRequestStatus(reqItem.RequestId, "2", "Accepted");
//       //TODO:use new method - INCOING REQUEST - STRUCTURE IS BookName/Current User(SENDER) /REQUESTOR(RECEIVER)
//       //goToNextScreen(reqItem, reqItem.REQUESTOR);
//       goToRelevantScreen(reqItem, userData.FullName, reqItem.REQUESTOR);
//     } else if (
//       reqItem.TYPE == "INCOMING" &&
//       reqItem.ReqStatusText == "Accepted"
//     )
//       //updateRequestStatus(reqItem.RequestId,"7","Completed");
//       //goToNextScreen(reqItem, reqItem.REQUESTOR);
//       goToRelevantScreen(reqItem, userData.FullName, reqItem.REQUESTOR);
//     //TODO: Add more status handling here as code matures - e.g. rejected etc
//   }
//   getAllReadRequest();
// };

// function renderListView(readReqList) {
//   return (
//     <View
//       style={{
//         flex: 1,
//         marginTop: SIZES.radius,
//         paddingLeft: SIZES.padding,
//       }}
//     >
//       <Text
//         style={{
//           paddingRight: SIZES.padding,
//           ...FONTS.h3,
//           color: COLORS.white,
//           maxWidth: 500 * em,
//         }}
//       >
//         {" "}
//         My Family{" "}
//       </Text>
//       {readReqList.map((item, index) => (
//         <View style={{ marginVertical: SIZES.base }} key={index}>
//           <View style={{ flex: 1, flexDirection: "column" }}>
//             {/* Book Cover */}
//             <Image
//               source={
//                 bookList.find((key) => key.Name == item.BookName)
//                   ? //images.bookImages.find((key) => key.name == item.BookName)?
//                     {
//                       uri:
//                         appBookPath +
//                         bookList.find((key) => key.Name == item.BookName)
//                           .ImagePath +
//                         //images.bookImages.find((key) => key.name == item.BookName).UID
//                         "/COVERFRONT.jpg",
//                     }
//                   : {
//                       uri: appBookPath + "defaultBook.jpg",
//                     }
//               } // Or use require call directly
//               resizeMode="cover"
//               style={{
//                 width: 180,
//                 height: 180,
//                 borderRadius: 20,
//               }}
//             />

//             <View style={{ flex: 1, marginLeft: SIZES.radius }}>
//               {/* Book name */}
//               <View>
//                 {/* <Text
//                   style={{
//                     paddingRight: SIZES.padding,
//                     ...FONTS.h2,
//                     color: COLORS.white,
//                     maxWidth: 500 * em,
//                   }}
//                 >
//                   {item.BookName}
//                 </Text> */}

//                 <View style={{ flexDirection: "row" }}>
//                   <Text
//                     style={{
//                       ...FONTS.h3,
//                       color: COLORS.lightGray,
//                       marginHorizontal: 8,
//                     }}
//                   >
//                     {item.REQUESTOR}
//                     <Text>
//                       {item.REQUESTOR && item.REQUESTEE ? " to " : ""}
//                     </Text>
//                     {item.REQUESTEE}
//                   </Text>
//                 </View>
//               </View>

//               {/* Button Logic */}

//               {item.TYPE == "OUTGOING" &&
//               item.ReqStatus !== "1" &&
//               item.ReqStatus !== "7" ? (
//                 <Text style={styles.acceptedStatus}>Request Accepted</Text>
//               ) : (
//                 <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
//                   <TouchableOpacity
//                     style={[
//                       styles.button,
//                       {
//                         backgroundColor:
//                           item.TYPE == "INCOMING"
//                             ? item.ReqStatus == "1"
//                               ? COLORS.royalBlue
//                               : COLORS.grouponGreen
//                             : item.ReqStatus == "7"
//                             ? COLORS.lightGreen
//                             : COLORS.primary,
//                       },
//                     ]}
//                     onPress={() => takeReqAction(item)}
//                   >
//                     <Text style={{ ...FONTS.h3, color: COLORS.white }}>
//                       {item.TYPE == "INCOMING"
//                         ? item.ReqStatus == "1"
//                           ? "Record Now"
//                           : "Resume"
//                         : item.ReqStatus == "7"
//                         ? "Hear Now"
//                         : "Cancel"}
//                     </Text>
//                   </TouchableOpacity>
//                   {item.ReqStatus == "2" && (
//                     <TouchableOpacity
//                       style={[
//                         styles.button,
//                         {
//                           backgroundColor: COLORS.lightBlue,
//                         },
//                       ]}
//                       onPress={() => uploadBundle(item, userData.FullName)}
//                     >
//                       <Text style={{ ...FONTS.h3, color: COLORS.white }}>
//                         Upload
//                       </Text>
//                     </TouchableOpacity>
//                   )}
//                 </View>
//               )}
//               {/* Book Info */}
//               {/*  <View style={{ flexDirection: "row", marginTop: SIZES.radius }}>
//               <Image
//                 source={icons.page_filled_icon}
//                 resizeMode="center"
//                 style={{
//                   width: 20,
//                   height: 20,
//                   tintColor: COLORS.lightGray,
//                 }}
//               />
//               <Text
//                 style={{
//                   ...FONTS.body4,
//                   color: COLORS.lightGray,
//                   paddingHorizontal: SIZES.radius,
//                 }}
//               >
//                 {item.CreateDate}
//               </Text>

//               <Image
//                 source={icons.read_icon}
//                 resizeMode="contain"
//                 style={{
//                   width: 20,
//                   height: 20,
//                   tintColor: COLORS.lightGray,
//                 }}
//               />
//               <Text
//                 style={{
//                   ...FONTS.body4,
//                   color: COLORS.lightGray,
//                   paddingHorizontal: SIZES.radius,
//                 }}
//               >
//                 {item.Comments}
//               </Text>
//             </View> */}

//               {/* Genre */}
//               {/*  <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
//               <View
//                 style={{
//                   justifyContent: "center",
//                   alignItems: "center",
//                   padding: SIZES.base,
//                   marginRight: SIZES.base,
//                   backgroundColor: COLORS.darkGreen,
//                   height: 40,
//                   borderRadius: SIZES.radius,
//                 }}
//               >
//                 <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
//                   {item.Comments}
//                 </Text>
//               </View>

//             </View> */}
//             </View>
//           </View>

//           {/* Bookmark Button */}
//           {/* item.TYPE=="INCOMING"?
//         <View style={{ position: "absolute", top: 5, right: 5 }}>
//           <TouchableOpacity
//           style={{ position: "absolute", top: 5, right: 50 }}
//           onPress={() => console.log("Upload")}
//         >
//           <Image
//             source={icons.upload_icon}
//             resizeMode="contain"
//             style={{
//               width: 30,
//               height: 30,
//               tintColor: COLORS.royalBlue,
//             }}
//           />
//         </TouchableOpacity>
//         <TouchableOpacity
//         style={{ position: "absolute", top: 5, right: 15, marginLeft:4 }}
//         onPress={() => console.log("Share")}
//       >
//         <Image
//           source={icons.share_icon}
//           resizeMode="contain"
//           style={{
//             width: 30,
//             height: 30,
//             tintColor: COLORS.royalBlue,
//           }}
//         />
//       </TouchableOpacity>
//       </View>
//       :
//       null */}
//         </View>
//       ))}
//     </View>
//   );
// }

// return (
//   <View style={{ flex: 1, backgroundColor: COLORS.black }}>
//     <View style={{ height: 30, marginTop: SIZES.paddingLow }}>
//       {renderHeaders()}
//       {bindModals()}
//     </View>
//     <ScrollView style={{ marginTop: 1 }}>
//       {listByHeaders(selectedHeader)}
//     </ScrollView>
//   </View>
// );

// function renderTopBar(){
//   return(
//        <View
//           style={{
//             flex: 1,
//             paddingHorizontal: SIZES.padding,
//             flexDirection: "row",
//             justifyContent: "space-between",
//           }}
//         >
//           <View
//             style={{
//               flexDirection: "row", //marginRight:60*em
//             }}
//           >
//             {/* Modal for child Exit */}
//            {/*  <Modal
//               isVisible={exitModalVisible}
//               onSwipeComplete={() => {
//                 setExitModalVisible(!exitModalVisible);
//                 setFinalKeyValuePair([]);
//               }}
//               swipeDirection="right"
//               onBackdropPress={() => {
//                 setExitModalVisible(!exitModalVisible);
//                 setFinalKeyValuePair([]);
//               }}
//               animationIn="slideInRight"
//               animationOut="slideOutRight"
//               // backgroundColor="gray"
//               style={{
//                 position: "absolute",
//                 marginTop: 0,
//                 marginRight: 0,
//                 marginBottom: 0,
//                 color: "white",
//                 borderColor: "white",
//                 border: 2 * em,
//                 right: 0,
//               }}
//             >
//               <View style={styles.rightMenuView}>
//                 <View style={styles.exitModalView}>
//                   <View>
//                     <Text
//                       //placeholder="Story Line"
//                       style={[
//                         styles.modalText,
//                         {
//                           fontSize: SIZES.body3,
//                           color: COLORS.white,
//                           fontSize: 24,
//                           color: "#e33843",
//                           paddingBottom: 10 * hm,
//                         },
//                       ]}
//                     >
//                       {validationText}
//                     </Text>
//                   </View>
//                   <View style={styles.exitModalItem}>
//                     <TextInput
//                       style={styles.textInput}
//                       placeholder="PIN"
//                       // editable={false}
//                       textContentType="oneTimeCode"
//                       disableFullscreenUI={true}
//                       placeholderTextColor={COLORS.lightGray4}
//                       maxLength={8}
//                       keyboardType="numeric"
//                       onChangeText={(value) => {
//                         setReadCaptcha(String(value));
//                         if (String(adminData.PIN).length == value.length)
//                           Keyboard.dismiss();
//                       }}
//                     />
//                   </View>
//                   <View
//                     style={[styles.modalItem, { backgroundColor: "#3933ff" }]}
//                   >
//                     <TouchableOpacity
//                       style={[
//                         styles.button,
//                         {
//                           width: "100%",
//                           alignItems: "center",
//                           marginTop: 13 * hm,
//                         },
//                       ]}
//                       onPress={() => {
//                         validatePIN(readCaptcha);
//                       }}
//                     >
//                       <Text
//                         style={[styles.modalText, { fontSize: SIZES.body3 }]}
//                       >
//                         OK
//                       </Text>
//                     </TouchableOpacity>
//                   </View>
//                   <View
//                     style={[styles.modalItem, { backgroundColor: "#e33843" }]}
//                   >
//                     <TouchableOpacity
//                       style={[
//                         styles.button,
//                         {
//                           width: "100%",
//                           alignItems: "center",
//                           marginTop: 13 * hm,
//                         },
//                       ]}
//                       onPress={() => {
//                         setExitModalVisible(false);
//                       }}
//                     >
//                       <Text
//                         style={[styles.modalText, { fontSize: SIZES.body3 }]}
//                       >
//                         CANCEL
//                       </Text>
//                     </TouchableOpacity>
//                   </View>
//                   <View style={[{ opacity: 1, height: 80 * hm }]} />
//                 </View>
//               </View>
//             </Modal>
//             <TouchableOpacity
//             style={{
//               marginLeft: SIZES.paddingLow,
//               marginRight: SIZES.paddingLow,
//             }}
//             onPress={() =>{
//                 setExitModalVisible(true);
//                 setNavMode("PARENTVIEW");
//                 setValidationText("Enter Family PIN");
//             }}
//           >
//             <Image
//               source={icons.back_arrow_icon}
//               resizeMode="contain"
//               style={{
//                  width: 77 * em,
//                  height: 77 * em,
//                // tintColor: COLORS.white,
//               }}
//             />
//           </TouchableOpacity> */}

//            {/* <Image
//               source={
//                 childData.AvatarID == null || childData.AvatarID == "1"
//                   ? icons.child3_icon
//                   : { uri: userImagePath + childData.AvatarID }
//               }
//               style={{
//                 marginTop: 4 * em,
//                 width: 35 * em,
//                 height: 35 * em,
//                 backgroundColor: COLORS.royalBlue,
//                 borderRadius: 30 / 2,
//               }}
//             />
//              <Text
//               style={{
//                 ...FONTS.h2,
//                 color: COLORS.white,
//                 marginLeft: SIZES.radiusLow,
//                 marginTop: 2 * em,
//               }}
//             >
//               {childData.NickName}
//             </Text> */}
//           </View>

//           {/* Child Switch Modal */}
//           <View
//             style={{
//               flexDirection: "row", //marginRight:60*em
//              // backgroundColor: COLORS.primary,
//             }}
//           >
//            {/*  <Modal
//               isVisible={childModalVisible}
//               onSwipeComplete={() => {
//                 setChildModalVisible(!childModalVisible);
//               }}
//               swipeDirection="right"
//               onBackdropPress={() => {
//                 setChildModalVisible(!childModalVisible);
//               }}
//               animationIn="slideInRight"
//               animationOut="slideOutRight"
//               backdropOpacity={0.1}
//               style={{
//                 position: "absolute",
//                 marginTop: 0,
//                 marginRight: 0,
//                 marginBottom: 0,
//                 color: "white",
//                 borderColor: "white",
//                 border: 2 * em,
//                 right: 0,
//               }}
//             >
//               <View style={styles.rightMenuView}>
//                 <ScrollView style={styles.modalView}>
//                   {childItems.map((item, index) => (
//                     <TouchableOpacity
//                       key={index}
//                       onPress={() => {
//                         setChildModalVisible(!childModalVisible);
//                          console.log("SELECTED MODAL ITEM--  ", item)
//                         setNavMode("CHILDVIEW");
//                         setCurrentlySelectedItem(item);
//                         navigation.navigate("ChildrenHome", { childData: item, AvatarID: item.AvatarID });
//                       }}
//                     >
//                       <View
//                         style={{
//                           display: "flex",
//                           flexWrap: "wrap",
//                           flexDirection: "column",
//                         }}
//                       >
//                         <View
//                           key={item.MemberUserID}
//                           style={styles.modalItem}
//                         >
//                           <Image
//                             source={
//                               item.AvatarID == null || item.AvatarID == "1"
//                                 ? icons.child3_icon
//                                 : { uri: userImagePath + item.AvatarID }
//                             }
//                             style={{
//                               alignSelf: "flex-end",
//                               marginLeft: 8 * em,
//                               width: 37 * em,
//                               height: 37 * em,
//                               borderRadius: 37 / 2,
//                               zIndex: 1000,
//                             }}
//                           />
//                           <Text style={[styles.modalText]}>
//                             {item.NickName}
//                           </Text>
//                         </View>
//                       </View>
//                     </TouchableOpacity>
//                   ))}
//                   <View style={{ marginBottom: 24 }}></View>
//                 </ScrollView>
//               </View>
//             </Modal> */}
//             <TouchableOpacity
//               onPress={() => {
//                 setChildModalVisible(true);
//                 // setModalVisible(true);
//               }}
//             >
//               <Image
//                 source={icons.child_switch}
//                 style={{
//                   //  marginLeft: SIZES.radius,
//                   width: 80 * em,
//                   height: 80 * em,
//                  // backgroundColor: COLORS.lightBlue,
//                    borderRadius: 80 / 2,
//                 }}
//               />
//             </TouchableOpacity>
//           </View>
//         </View>
//   )
// }

// function listByHeaders(selectedHeader) {
//   switch (selectedHeader) {
//     case 1:
//       return (
//         <BookCategory
//           // bookList={filteredBooks}
//           bookList={bookList}
//           loggedUser={logUser}
//           loggedUserData={userData}
//           latestBooks={latestBooks}
//           upcomingBooks={upcomingBooks}
//           bestSellerBooks={bestSellerBooks}
//           // purchasedBooks={purchasedBooks}
//           //  BSFamList={BSFamList}
//           searchView={searchView}
//         />
//       );
//       break;
//     case 2:
//       // return <View>{renderWishlistData(wishList, filteredBooks)}</View>;
//       return (
//         <View>
//           <Wishlist
//             bookList={bookList}
//             searchView={searchView}
//             callback={UpdateCartCount}
//           />
//         </View>
//       );
//       break;
//     case 4:
//       // return (
//       //   <View>{renderReadRequestData(readRequestList, filteredBooks)}</View>
//       // );
//       return (
//         <View>
//           <ReadRequest bookList={bookList} searchView={searchView} />
//         </View>
//       );
//       break;
//     case 3:
//       return (
//         <View>
//           <BookShelfTab bookList={bookList} searchView={searchView} />
//         </View>
//       );
//       //  return(
//       //        <View>
//       //          <Library bookList={bookList} />
//       //        </View>
//       //       );

//       break;
//     default:
//       return (
//         <BookCategory
//           bookList={filteredBooks}
//           latestBooks={latestBooks}
//           upcomingBooks={upcomingBooks}
//           bestSellerBooks={bestSellerBooks}
//           // purchasedBooks={purchasedBooks}
//           // BSFamList={BSFamList}
//           searchView={searchView}
//         />
//       );
//       break;
//   }
// }

// var updateRequestStatus = async (requestID, reqStatus, reqStatusText) => {
//   try {
//     console.log(
//       "INSIDE UPDATE STATUS  -- ",
//       requestID,
//       reqStatus,
//       reqStatusText
//     );
//     if (requestID) {
//       var apiResponse = await coreService.updateRequestStatus(
//         logUser.token,
//         requestID,
//         reqStatus,
//         reqStatusText
//       );

//       if (apiResponse.data.isSuccess === true) {
//         // common.showAlertMsg("Success", "Request Cancelled", "info", 3000);
//         //  getAllReadRequest();
//         //  getAllWishlist();
//       }
//     }
//   } catch (error) {
//     if (!(error.response.status == 200)) {
//       common.showAlertMsg(
//         "ERROR",
//         error.response.data.error,
//         "warning",
//         3000
//       );
//     }
//   }
// };

// function OnModalClosed() {
//   setChildModalVisible(false);
// }

// getAllReadRequest = async () => {
//   try {
//     //  console.log("GET ALL READ REQUEST" + userData.UserID);
//     await coreService
//       .getAllReadRequest(userData.UserID, userData.FamilyID, logUser.token)
//       .then((res) => {
//         setReadRequestList(res.data);
//         // const filteredIncomingReq = res.data.INCOMINGREADREQUEST.filter(
//         //   (obj) => obj.ReqStatus != "8" && obj.ReqStatus != "7"
//         // );
//         // setInReadRequestList(filteredIncomingReq);
//         // // console.log(
//         // //   "GET ALL INCOMING READ REQUEST---   ",
//         // //   filteredIncomingReq
//         // // );
//         // const filteredOutgoingReq = res.data.OUTGOINGREADREQUEST.filter(
//         //   (obj) => obj.ReqStatus !== "8"
//         // );

//         // setOutReadRequestList(filteredOutgoingReq);
//         // var comboRR = [
//         //   ...res.data.INCOMINGREADREQUEST,
//         //   ...res.data.OUTGOINGREADREQUEST,
//         // ];

//         // console.log(
//         //   "GET ALL OUTGOING READ REQUEST -   ",
//         //   filteredOutgoingReq
//         // );
//       })
//       .catch((err) => console.log(err));
//   } catch (err) {
//     console.log("ERROR :" + err);
//   }
// };

// getAllWishlist = async () => {
//   try {
//     //console.log("GET ALL WISHLIST");
//     await coreService
//       .getAllWishlist(userData.UserID, userData.FamilyID, logUser.token)
//       .then((res) => {
//         const filteredIncomingReq = res.data.INCOMINGWISHLIST.filter(
//           (obj) => obj.ReqStatus != "8" && obj.ReqStatus != "9" // Status 9 for Purchased
//         );
//         setInWishList(filteredIncomingReq);

//         // const filteredOutgoingReq = res.data.OUTGOINGWISHLIST.filter(
//         //   (obj) => obj.ReqStatus !== "8" && obj.ReqStatus != "9"
//         // );
//         // setOutWishList(filteredOutgoingReq);
//         // var comboWL = [
//         //   ...res.data.INCOMINGWISHLIST,
//         //   ...res.data.OUTGOINGWISHLIST,
//         // ];
//         // // console.log("RESPONSE DATA - GET WISH LIST DATA -" + JSON.stringify(comboWL));
//         // setWishList(comboWL);
//       })
//       .catch((err) => console.log(err));
//   } catch (err) {
//     console.log("ERROR :" + err);
//   }
// };

// loadRecPath = async (bookItem) => {
//   var retVal;
//   await RNFS.exists(
//     RNBackgroundDownloader.directories.documents +
//       config.Recordings +
//       "/" +
//       bookItem.BookName
//   ).then((res) => {
//     retVal = res;
//     //isRecorded = res;
//   });
//   //console.log(bookItem.BookName + " FOLDER EXISTS = " + retVal);
//   return retVal;
// };

// loadBookPath = (bookItem) => {
//   var dir =
//     config.BookPhotos + bookItem.ImagePath + "/" + bookItem.Name + "/";
//   // console.log(RNBackgroundDownloader.directories.documents);
//   bookLocalPath = RNBackgroundDownloader.directories.documents; //BASE DIRECTORY
//   bookLocalPath += dir; //CUSTOM FOLDERS
//   bookLocalPath += deviceResln; // FOR NOT LOGGED USER - SERVER ZIPS WHOLE FOLDER (RESOLUTION) VS FILES
//   // ABOVE LINE CREATES RESOLUTION FOLDER WHEN ONLY FEW FILES ZIPPED AND SENT TO CLIENT

//   // setBookLocalFolder(bookLocalPath);
// };

// function setupKeyValue(keyObj, flag) {
//   var requestee, reqId;
//   setCurrentlySelectedItem(keyObj);
//   // flag == "OUTGOING" ? (requestee = keyObj.REQUESTEE.split(", ")) :
//   requestee = keyObj.REQUESTOR.split(", ");
//   reqId = keyObj.RequestId.split(", ").map(Number);
//   const pair = reqId.map((RequestId, index) => {
//     return {
//       Key: RequestId,
//       Value1: requestee[index],
//     };
//   });
//   setFamilyKeyValuePair(pair);
//   setRequestee(requestee);
//   setReqId(reqId);
// }

// // currentlySelectedItem can be used locally also.
// function callSuitableMethod(reqObj, currentlySelectedItem) {
//   if (reqFlow == "INCOMING") {
//     console.log(
//       "CALLING SELECT CHANGE reqFlow is " +
//         reqFlow +
//         " RE OBJ IS " +
//         JSON.stringify(reqObj) +
//         " AND currentlySelectedItem IS " +
//         JSON.stringify(currentlySelectedItem)
//     );
//     // console.log("familyDetails---  ",familyD- etails);
//     if (
//       reqFlow == "INCOMING" &&
//       currentlySelectedItem.ReqStatusText == "Created"
//     ) {
//       updateRequestStatus(reqObj.Key, "2", "Accepted");
//       goToRelevantScreen(
//         currentlySelectedItem,
//         userData.FullName,
//         reqObj["Value"]
//       );
//     } else if (
//       reqFlow == "INCOMING" &&
//       currentlySelectedItem.ReqStatusText == "Accepted"
//     ) {
//       goToRelevantScreen(
//         currentlySelectedItem,
//         userData.FullName,
//         reqObj["Value"]
//       );
//     }
//     //TODO: Add more status handling here as code matures - e.g. rejected etc

//     //var childItem= familyDetails.filter((o) => o.FullName == obj.Value);

//     //var bookItem= bookList.filter((bookList) => bookList.Name == currentlySelectedItem.BookName)[0];
//     //goToNextScreen(currentlySelectedItem, reqObj["Value"]);
//   } else if (reqFlow == "OUTGOING") {
//     updateRequestStatus(reqObj.Key, "8", "Cancelled");
//   }
// }

//This method is used for INCOMING REQUEST
//  const goToNextScreen = async (item, fromName, toName) => {
//     console.log(
//       "goToNExtScreen => METHOD DATA IS => " + familyDetails,
//       fromName,
//       toName
//     );

//     //var childItem = familyDetails.filter((o) => o.FullName == toName);
//     //console.log("CHIDREN DATA", JSON.stringify(childItem));
//     //common.setAsyncVal("RequestData", item);
//     var bookPath =
//       appBookPath +
//       bookList.find((key) => key.Name == item.BookName).ImagePath +
//       //images.bookImages.find((key) => key.name == item.BookName).UID +
//       "/" +
//       item.BookName +
//       "/" +
//       deviceResln;
//     var bookID = bookList.find((key) => key.Name == item.BookName).BookID;
//     //bookID = images.bookImages.find((key) => key.name == item.BookName).id;

//     //console.log("BOOK PATH IS -"+ bookPath);
//     await RNFS.exists(bookPath).then(async (resp) => {
//       //console.log("resp  ", resp);
//       resp
//         ? getAllPagesNavigate(bookID, item.BookName, fromName, toName)
//         : navigation.navigate("BookDetail", {
//             bookItem: bookList.filter(
//               (bookList) => bookList.Name == item.BookName
//             )[0],
//             bookList,
//             logUser,
//             userData,
//             recordFromName: fromName,
//             recordToName: toName,
//             childItem: null,
//             mode: "READ",
//             wishList: null,
//             familyID: userData.FamilyID,
//             parentScreen: "ParentHome",
//           });
//       setSearchView(false);
//     });
//   };

//This method is used for OUTGOING REQUEST -
// const goToRelevantScreen = async (item, fromName, toName) => {
//   // console.log(
//   //   " goToRelevantScreen => METHOD DATA IS - " + item,
//   //   fromName,
//   //   toName
//   // );

//   var bookPath =
//     appBookPath +
//     bookList.find((key) => key.Name == item.BookName).ImagePath +
//     //images.bookImages.find((key) => key.name == item.BookName).UID +
//     "/" +
//     item.BookName +
//     "/" +
//     deviceResln;
//   var bookID = bookList.find((key) => key.Name == item.BookName).BookID;
//   //bookID = images.bookImages.find((key) => key.name == item.BookName).id;

//   //console.log("BOOK PATH IS -"+ bookPath);
//   await RNFS.exists(bookPath).then(async (resp) => {
//     //console.log("resp  ", resp);
//     resp
//       ? getAllPagesNavigate(bookID, item.BookName, fromName, toName)
//       : navigation.navigate("BookDetail", {
//           bookItem: bookList.filter(
//             (bookList) => bookList.Name == item.BookName
//           )[0],
//           bookList,
//           logUser,
//           userData,
//           recordFromName: fromName,
//           recordToName: toName,
//           childItem: "",
//           mode: "READ",
//           wishList: null,
//           familyID: userData.FamilyID,
//           parentScreen: "ParentHome",
//         });
//     setSearchView(false);
//   });
// };

//  const getAllPagesNavigate = async (bookID, bookName, fromName, toName) => {
//     try {
//       //console.log("BOOK ITEM IS " + bookID, bookName);
//       await coreService.getAllBookPages(bookID).then((resp) => {
//         setBookPages(resp.data);
//         navigation.navigate("BookContent", {
//           bookItem: bookList.filter((bookList) => bookList.Name == bookName)[0],
//           bookPages: resp.data,
//           loggedUser,
//           loggedUserData,
//           //childItem: childItem,
//           recordFromName: fromName,
//           recordToName: toName,
//           recFlag: true,
//           mode: "READ",
//         });
//         setSearchView(false);
//       });
//     } catch (err) {
//       console.log("ERROR : " + err);
//     }
//   };

//  const getAllBookPages = async (bookID, bookName) => {
//     try {
//       await coreService.getAllBookPages(bookID).then((resp) => {
//         bookPageList = resp.data;
//       });
//     } catch (err) {
//       console.log("ERROR : " + err);
//     }
//   };
