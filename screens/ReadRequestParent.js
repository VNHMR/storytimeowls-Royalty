// THIS SCREEN IS REPLICA OF OLD PARENTHOME CREATED ON 01/02/2023

import React from "react";
import { useEffect, useState } from "react";
import { Badge } from "react-native-elements";
import { useIsFocused } from "@react-navigation/native";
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
} from "react-native";
import Modal from "react-native-modal";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { em, hm } from "../constants/uivar";
// import Searchbar from "../components/Searchbar";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import _ from "underscore";
//import { showMessage, hideMessage } from "react-native-flash-message";
import ReadRequest from "./ReadRequest";
import common from "../services/common";
import config from "../config.json";
import FamilyPINModal from "./FamilyPINModal";
import InstructionRequestModal from "./InstructionRequestModal";

const ReadRequestParent = ({ route, navigation }) => {
  // const navigation = useNavigation();
  // const [selectedHeader, setSelectedHeader] = useState(1);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  // const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  // const [childModalVisible, setChildModalVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  var [userloggedout, setUserLogout] = useState(false);
  const [bookList, setBookList] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  // var [requestee, setRequestee] = useState([]);
  // var [reqId, setReqId] = useState([]);
  // var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);

  // const [deviceResln, setDeviceResolution] = useState("");
  // const [bookDir, setBookDir] = React.useState("");
  // var [bookPageList, setBookPages] = useState([]);
  var [cartCount, setCartCount] = useState([]);
  // const [adminView, setAdminView] = useState(false);
  var [appDocPath] = useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );
  var [appBookPath] = React.useState(appDocPath + "book-photos/");
  var [appRecPath] = React.useState(appDocPath + "Recordings/");

  var [searchView, setSearchView] = useState(false);
  const [filteredBooks, setFilterData] = useState([]);
  // var [latestBooks, setLatestBooks] = React.useState([]);
  // var [upcomingBooks, setUpcomingBooks] = React.useState([]);
  // var [bestSellerBooks, setBestSellerBooks] = React.useState([]);
  // // const [headers, setHeaders] = useState(headersData);
  // const [familyDetails, setFamilyDetails] = useState([]);
  var [childItems, setChildItems] = React.useState([0]);
  var [connFamilyIDs, setConnFamilyIDs] = useState();
  // var [reqFlow, setReqFlow] = useState("");
  // var [recFlow, setRecFlow] = useState("");
  // const [purchasedBooks, setPurchasedBooks] = useState([]);
  // var [BSFamList, setBSFamList] = useState([]);
  // var [criteria, setCriteria] = useState("");
  const isFocused = useIsFocused();

  useEffect(() => {
    async function fetchData() {
      // const routes = navigation.getState()?.routes;
      // const prevRoute = routes[routes.length - 3];
      // console.log("Route--", route.name);
      //  console.log("Route length--", prevRoute);
      // if (route.params && route.params.defaultHeader)
      //   setSelectedHeader(route.params.defaultHeader);
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);

      if (isFocused) {
        if (!loggedUser || !loggedUserData) navigation.navigate("Login");
        else if (loggedUser && loggedUserData) {
          setUserLogout(false);
          await coreService.getAllBooks().then((res) => {
            console.log("getAllBooks");
            setBookList(res);
            setFilterData(res);
          });
          var cartData = await common.getAsyncVal("SubscriptionCartData");
          if (cartData) {
            var count = cartData.length;
            setCartCount(count);
            console.log("Cart Count-- ", count);
          } else {
            setCartCount(0);
          }
          // var res = await common.getAsyncVal("RESOLUTION");
          // setDeviceResolution(() => {
          //   return res;
          // });

          // var exitedChild = await common.getAsyncVal("Loggedchild");
          // if (exitedChild) {
          //   navigation.navigate("ChildrenHome", {
          //     childData: exitedChild,
          //     AvatarID: exitedChild.AvatarID,
          //   });
          // }

          // var adminData = await common.getAsyncVal("FamilyAdminData");
          // if (loggedUserData.UserID == adminData.FamilyAdminID) {
          //   setAdminView(true);
          // }

          // const familyinfo = await common.getAsyncVal("FamilyDetails");
          // setFamilyDetails(familyinfo);

          // // const childIinfo = familyinfo.filter(
          // //   (familyDetails) =>
          // //     familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
          // // );
          // const childIinfo = await common.getAsyncVal("ChildrenData"); // Children of logged-in's family for Modal
          // setChildItems(childIinfo);
          // // console.log("Child ITEM ---  ", childIinfo);
          // const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
          // console.log("FamilyConnections- ", connFamilyInfo[0]);
          // // setConnFamily(connFamilyInfo);

          // if (connFamilyInfo) {
          //   const familyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
          //   setConnFamilyIDs(familyIDs);
          // //  getBookshelfData(familyIDs, loggedUser.token); // Using it on ChildrenHome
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
    }
    fetchData();
  }, [isFocused]);

  const getBookshelfData = (familyIDs, token) => {
    try {
      coreService
        .getFamilyBookshelf(familyIDs, token)
        .then(async (res) => {
          // const filteredPurchasedBooks = res.data.filter(
          //   (obj) => obj.ReqStatus == "9" // Status 9 for Purchased
          // );
          const sortedBookShelf = _.sortBy(res.data, "BookName");
          //setPurchasedBooks(res.data);
          await common.setAsyncVal("BookshelfData", sortedBookShelf);
          //  console.log("getFamilyBookshelf in RR--  ", res.data);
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

  function OnClickShare() {
    console.log("OnClickShare");
    setExitModalVisible(false);
    common.shareMessage();
    // setTimeout(() => {
    //   common.shareMessage(); // Show the second modal after a short delay.
    // }, 1000); // Adjust delay based on modal animation duration.
    //common.shareMessage();
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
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
      //  await common.setAsyncVal("CartData", []);
      await common.setAsyncVal("SubscriptionCartData", []);
      await cleanStorage();
      setChildItems([0]);
      //await navigation.navigate("Home");
      await navigation.navigate("UserType");
    } catch (err) {
      console.log("Error-", err);
    }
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
        {/* <Modal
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
        </Modal> */}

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
                onPress={() => {
                  // common.shareMessage();
                  setMenuModalVisible(false);
                  setTimeout(() => {
                    setExitModalVisible(true); // Show the second modal after a short delay.
                  }, 1000); // Adjust delay based on modal animation duration.
                  //setExitModalVisible(true);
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
      // getAllWishlist();
      getBookshelfData(connFamilyIDs, logUser.token);
      // getAllReadRequest();
    } else common.showAlertMsg("Error", "No User Data", "Error", 3000);
  };

  function renderHeaders() {
    return (
      <View
        style={{
          flex: 1,
          paddingLeft: SIZES.padding,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          height: 50 * hm,
          // backgroundColor: COLORS.primary
        }}
      >
        <View
          style={{
            flex: 1,
            //  paddingLeft: SIZES.padding,
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "flex-start",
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
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.white,
              textTransform: "capitalize",
              marginLeft: 16 * hm,
              alignSelf: "center",
              // marginTop: 8 * hm,
              // marginBottom: -8 * hm,
            }}
          >
            Recording Studio
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            paddingLeft: SIZES.padding,
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "flex-end",
          }}
        >
          <TouchableOpacity
            style={{
              marginTop: SIZES.radiusLow,
              marginHorizontal: 8 * em,
              marginRight: 13 * em,
              width: 35,
              height: 35,
              //  marginBottom: 1 * em,
              borderRadius: 35 / 2,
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
                marginRight: 13 * em,
                width: 35,
                height: 35,
                //  marginBottom: 1 * em,
                borderRadius: 35 / 2,
                tintColor: COLORS.lightBlue,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                }),
              }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setSearchView(!searchView);
              console.log("SearchView- ", searchView);
            }}
          >
            <Image
              source={icons.search_icon}
              style={{
                marginRight: 9 * em,
                marginBottom: 1 * em,
                width: 29,
                height: 29,
                backgroundColor: COLORS.black,
                tintColor: "#3933ff",
              }}
            />
          </TouchableOpacity>

          {/* {childItems.length > 0 ? (
          <TouchableOpacity
            onPress={() => {
              setChildModalVisible(true);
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
        )} */}
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("SubscriptionCart", {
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
                marginBottom: 1 * em,
                backgroundColor: COLORS.black,
                //tintColor: COLORS.white,
              }}
            >
              <Badge
                containerStyle={{ position: "absolute", top: -4, left: 16 }}
                value={cartCount}
                status="success"
              />
            </ImageBackground>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setMenuModalVisible(true);
            }}
          >
            <Image
              source={icons.menu_icon}
              resizeMode="cover"
              style={{
                marginRight: 17 * em,
                width: 41,
                height: 41,
                backgroundColor: COLORS.black,
              }}
            />
          </TouchableOpacity>
        </View>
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

  if (userloggedout)
    return <View style={{ flex: 1, backgroundColor: COLORS.black }}></View>;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <InstructionRequestModal
        ModalClosed={OnModalClosed}
        isVisible={modalVisible}
      />
      <View style={{ height: 80 * hm, marginTop: SIZES.paddingLow }}>
        {renderHeaders()}
        {bindModals()}
      </View>
      <ScrollView>
        <View>
          <Text
            style={{
              color: COLORS.white,
              marginLeft: 75 * em,
            }}
          >
            Add books for recording from your “Family bookshelves”, on the home
            page.
          </Text>
        </View>
        <View>
          <ReadRequest bookList={bookList} searchView={searchView} />
        </View>
      </ScrollView>
      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={OnClickShare}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
    </View>
  );
};

export default ReadRequestParent;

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

// currentlySelectedItem can be used locally also.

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

//  const getAllBookPages = async (bookID) => {
//     try {
//       await coreService.getAllBookPages(bookID).then((resp) => {
//         bookPageList = resp.data;
//       });
//     } catch (err) {
//       console.log("ERROR : " + err);
//     }
//   };
