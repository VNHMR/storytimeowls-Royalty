import React from "react";
import { useEffect, useState } from "react";
import { Avatar, Badge, Icon, withBadge } from "react-native-elements";
import Share from "react-native-share";
import { share_icon } from "../constants/icons";
import {
  CommonActions,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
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
  BackHandler,
  ImageBackground,
  //Modal,
  Alert,
} from "react-native";
import Modal from "react-native-modal";
//import { BackHandler } from "react-native";
import RNFS, { exists } from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { em, hm } from "../constants/uivar";
import _, { size } from "underscore";
import ProfileManagement from "./ProfileManagement";
import BookCategory from "./BookCategory";
import Library from "./Library";
import ReadRequest from "./ReadRequest";
import common from "../services/common";
import config from "../config.json";
import SelectListModal from "./SelectListModal";
import Cart from "./Cart";
import { showMessage } from "react-native-flash-message";
import { zip } from "react-native-zip-archive";
import { PermissionsAndroid } from "react-native";
import FamilyPINModal from "./FamilyPINModal";
import Wishlist from "./Wishlist";
//import BookShelfTab from "./BookShelfTab";
// var bookLocalPath, recDataPath;

const WishListParent = ({ route, navigation }) => {
  // const navigation = useNavigation();
  const [selectedHeader, setSelectedHeader] = useState(1);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  // const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  // const [childModalVisible, setChildModalVisible] = useState(false);
  var [menuModalVisible, setMenuModalVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);

  var [userloggedout, setUserLogout] = useState(false);
  const [bookList, setBookList] = useState([]);
  // var [wishList, setWishList] = useState([]);
  // var [readRequestList, setReadRequestList] = useState([]);
  // var [inWishList, setInWishList] = useState([]);
  // var [outWishList, setOutWishList] = useState([]);
  // var [inReadRequestList, setInReadRequestList] = useState([]);
  // var [outReadRequestList, setOutReadRequestList] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  // var [requestee, setRequestee] = useState([]);
  // var [reqId, setReqId] = useState([]);
  // var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  // const [bookDir, setBookDir] = React.useState("");
  // var [bookPageList, setBookPages] = useState([]);
  var [cartCount, setCartCount] = useState([]);
  // var [isRecorded, setIsRecorded] = useState(false);
  const [adminView, setAdminView] = useState(false);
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
  var [latestBooks, setLatestBooks] = React.useState([]);
  var [upcomingBooks, setUpcomingBooks] = React.useState([]);
  var [bestSellerBooks, setBestSellerBooks] = React.useState([]);
  // const [headers, setHeaders] = useState(headersData);
  const [familyDetails, setFamilyDetails] = useState([]);
  var [childItems, setChildItems] = React.useState([0]);
  var [connFamilyIDs, setConnFamilyIDs] = useState();
  // var [reqFlow, setReqFlow] = useState("");
  // var [recFlow, setRecFlow] = useState("");
  // //  const [purchasedBooks, setPurchasedBooks] = useState([]);
  // var [BSFamList, setBSFamList] = useState([]);
  // var [criteria, setCriteria] = useState("");
  const isFocused = useIsFocused();

  useEffect(() => {
    async function fetchData() {
      // const routes = navigation.getState()?.routes;
      // const prevRoute = routes[routes.length - 3];
      console.log("Route--", route.params);
      //  console.log("Route length--", prevRoute);
      if (route.params && route.params.defaultHeader)
        setSelectedHeader(route.params.defaultHeader);
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);

      // console.log("USER LOGOUT- ", userloggedout);
      if (isFocused) {
        if (!loggedUser || !loggedUserData) navigation.navigate("Login");
        else if (loggedUser && loggedUserData) {
          setUserLogout(false);
          console.log("INSIDE LOAD REQUESTS");
          console.log("User Data--  ", loggedUserData);
          await coreService.getAllBooks().then((res) => {
            setBookList(res);
            setFilterData(res);
            // getAllWishlist();
            // getAllReadRequest();
            // Filter Book Category on Tags
            //  getBookstoreFamilyList(loggedUserData.FamilyID, loggedUser.token);
            var bsBooks = res.filter((obj) => obj.Tags.includes("Best Seller"));
            setBestSellerBooks(bsBooks);

            var newBooks = res.filter((obj) => obj.Tags.includes("The Latest"));
            setLatestBooks(newBooks);

            // var ucBooks = res.filter((obj) => obj.Tags.includes("Coming Soon"));
            // setUpcomingBooks(ucBooks);
          });
          var res = await common.getAsyncVal("RESOLUTION");
          setDeviceResolution(() => {
            return res;
          });

          var exitedChild = await common.getAsyncVal("Loggedchild");
          if (exitedChild) {
            navigation.navigate("ChildrenHome", {
              childData: exitedChild,
              AvatarID: exitedChild.AvatarID,
            });
          }

          var adminData = await common.getAsyncVal("FamilyAdminData");
          if (loggedUserData.UserID == adminData.FamilyAdminID) {
            setAdminView(true);
          }

          const familyinfo = await common.getAsyncVal("FamilyDetails");
          setFamilyDetails(familyinfo);

          // const childIinfo = familyinfo.filter(
          //   (familyDetails) =>
          //     familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
          // );
          const childIinfo = await common.getAsyncVal("ChildrenData"); // Children of logged-in's family for Modal
          setChildItems(childIinfo);
          // console.log("Child ITEM ---  ", childIinfo);
          const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
          console.log("FamilyConnections- ", connFamilyInfo[0]);
          // setConnFamily(connFamilyInfo);

          if (connFamilyInfo.length > 0) {
            const familyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
            setConnFamilyIDs(familyIDs);
            getBookshelfData(familyIDs, loggedUser.token); // Using it on ChildrenHome
          }
          var cartData = await common.getAsyncVal("SubscriptionCartData");
          if (cartData) {
            var count = cartData.length;
            setCartCount(count);
            console.log("Cart Count-- ", count);
          } else {
            setCartCount(0);
          }
        }
      }
      if (
        loggedUserData &&
        loggedUser &&
        loggedUserData.FamilyID &&
        loggedUser.token
      ) {
        // getBookstoreFamilyList(loggedUserData.FamilyID, loggedUser.token);
      }
    }
    fetchData();
  }, [isFocused]);

  const UpdateCartCount = async () => {
    var cartData = await common.getAsyncVal("SubscriptionCartData");
    if (cartData) {
      var count = cartData.length;
      setCartCount(count);
      console.log("Cart Count-- ", count);
    } else {
      setCartCount(0);
    }
  };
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
          //  console.log("getFamilyBookshelf WLP--  ", res.data);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  function OnClickShare() {
    console.log("OnClickShare");
    setExitModalVisible(false);
    common.shareMessage();
    // setTimeout(() => {
    //   common.shareMessage(); // Show the share options after a short delay.
    // }, 1000);
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  var logout = async () => {
    setUserLogout(true);
    common.showAlertMsg("Logout", "You are Logged out", "info", 3000);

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
          onSwipeComplete={() => setMenuModalVisible(false)}
          swipeDirection="right"
          onBackdropPress={() => setMenuModalVisible(false)}
          animationIn="slideInRight"
          animationOut="slideOutRight"
          style={{
            marginTop: 0,
            marginRight: 0,
            marginBottom: 0,
            color: "white",
            borderColor: "white",
            border: "2px",
          }}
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

              {/* <TouchableOpacity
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
                    <Text style={[styles.modalText]}>Sync Books</Text>
                  </View>
                </View>
              </TouchableOpacity> */}
              <TouchableOpacity
                onPress={() => {
                  // common.shareMessage();
                  console.log("wishlistparent");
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

  const refreshBookData = async () => {
    if (logUser && userData) {
      await coreService.getAllBooksForce().then((res) => {
        setBookList(res);
        setFilterData(res);
      });
      // getAllWishlist();
      if (connFamilyIDs.length > 0) {
        getBookshelfData(connFamilyIDs, logUser.token);
      }
      // getAllReadRequest();
    } else common.showAlertMsg("Error", "No User Data", "Error", 3000);
  };

  function renderHeaders() {
    // const renderItem = ({ item }) => {
    //   return (
    //     <TouchableOpacity
    //       style={{ flex: 1, marginRight: SIZES.padding }}
    //       onPress={() => setSelectedHeader(item.id)}
    //     >
    //       {selectedHeader == item.id && (
    //         <Text style={{ ...FONTS.h2, color: COLORS.white }}>
    //           {item.Title}
    //         </Text>
    //       )}
    //       {selectedHeader != item.id && (
    //         <Text style={{ ...FONTS.h2, color: COLORS.lightGray }}>
    //           {item.Title}
    //         </Text>
    //       )}
    //     </TouchableOpacity>
    //   );
    // };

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
            Wishlist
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

  if (userloggedout)
    return <View style={{ flex: 1, backgroundColor: COLORS.black }}></View>;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* {renderTitle()}          */}
      <View style={{ height: 80 * hm, marginTop: SIZES.paddingLow }}>
        {renderHeaders()}
        {bindModals()}
      </View>
      <ScrollView>
        {/* {listByHeaders(selectedHeader)} */}
        <Wishlist
          bookList={bookList}
          searchView={searchView}
          callback={UpdateCartCount}
        />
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

export default WishListParent;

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
//   // {
//   //   id: 1,
//   //   Title: "Book Store",
//   //   Data: bookList,
//   // },
//   // {
//   //   id: 2,
//   //   Title: "Wishlist",
//   //   Data: bookList,
//   // },
//   // {
//   //   id: 3,
//   //   Title: "Book Shelf",
//   //   Data: [],
//   // },
//   // {
//   //   id: 4,
//   //   Title: "Reading Corner",
//   //   Data: bookList,
//   // },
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
//         navigation.navigate("SubscriptionCart", {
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
//             </View>
//           </View>
//         </View>
//       ))}
//     </View>
//   );
// }

// currentlySelectedItem can be used locally also.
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
// const goToNextScreen = async (item, fromName, toName) => {
//   console.log(
//     "goToNExtScreen => METHOD DATA IS => " + familyDetails,
//     fromName,
//     toName
//   );

//   //var childItem = familyDetails.filter((o) => o.FullName == toName);
//   //console.log("CHIDREN DATA", JSON.stringify(childItem));
//   //common.setAsyncVal("RequestData", item);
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
//           childItem: null,
//           mode: "READ",
//           wishList: null,
//           familyID: userData.FamilyID,
//           parentScreen: "ParentHome",
//         });
//     setSearchView(false);
//   });
// };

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

// const getAllPagesNavigate = async (bookID, bookName, fromName, toName) => {
//   try {
//     //console.log("BOOK ITEM IS " + bookID, bookName);
//     await coreService.getAllBookPages(bookID).then((resp) => {
//       setBookPages(resp.data);
//       navigation.navigate("BookContent", {
//         bookItem: bookList.filter((bookList) => bookList.Name == bookName)[0],
//         bookPages: resp.data,
//         loggedUser,
//         loggedUserData,
//         //childItem: childItem,
//         recordFromName: fromName,
//         recordToName: toName,
//         recFlag: true,
//         mode: "READ",
//       });
//       setSearchView(false);
//     });
//   } catch (err) {
//     console.log("ERROR : " + err);
//   }
// };

// const getAllBookPages = async (bookID, bookName) => {
//   try {
//     await coreService.getAllBookPages(bookID).then((resp) => {
//       bookPageList = resp.data;
//     });
//   } catch (err) {
//     console.log("ERROR : " + err);
//   }
// };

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
