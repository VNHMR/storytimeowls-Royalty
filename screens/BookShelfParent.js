// THIS SCREEN IS REPLICA OF OLD PARENTHOME CREATED ON 01/02/2023

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  FlatList,
  Platform,
  ImageBackground,
  Alert,
} from "react-native";

// Navigation
import {
  CommonActions,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";

// UI Components
import { Avatar, Badge, Icon, withBadge } from "react-native-elements";
import Modal from "react-native-modal";
// Constants
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm } from "../constants/uivar";
import { share_icon } from "../constants/icons";

// Services and Utilities
import coreService from "../services/coreService";
import common from "../services/common";
import config from "../config.json";

// External Libraries
import Share from "react-native-share";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { unzip, unzipAssets, subscribe, zip } from "react-native-zip-archive";
import _ from "underscore";
import { showMessage } from "react-native-flash-message";
import { PermissionsAndroid } from "react-native";

// Components
import ProfileManagement from "./ProfileManagement";
import BookCategory from "./BookCategory";
import Library from "./Library";
import ReadRequest from "./ReadRequest";
import SelectListModal from "./SelectListModal";
import Cart from "./Cart";
import Wishlist from "./Wishlist";
import BookShelf from "./BookShelf";
import FamilyPINModal from "./FamilyPINModal";

// Background Image
import HomeBG from "../assets/images/home2960x1440.jpg";

// Ensure to keep the imports organized and grouped logically for better readability and maintainability of your code.

var bookLocalPath, recDataPath;

const BookShelfParent = ({ route, navigation }) => {
  const [selectedHeader, setSelectedHeader] = useState(1);
  // const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  // const [childModalVisible, setChildModalVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [userloggedout, setUserLogout] = useState(false);
  const [bookList, setBookList] = useState([]);
  // const [wishList, setWishList] = useState([]);
  // const [readRequestList, setReadRequestList] = useState([]);
  // const [inWishList, setInWishList] = useState([]);
  // const [outWishList, setOutWishList] = useState([]);
  // const [inReadRequestList, setInReadRequestList] = useState([]);
  // const [outReadRequestList, setOutReadRequestList] = useState([]);
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  // const [requestee, setRequestee] = useState([]);
  // const [reqId, setReqId] = useState([]);
  // const [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  // const [bookPageList, setBookPages] = useState([]);
  const [cartCount, setCartCount] = useState([]);
  // const [isRecorded, setIsRecorded] = useState(false);
  const [adminView, setAdminView] = useState(false);
  const [adminData, setAdminData] = useState([]);
  const [appDocPath] = useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );
  const [appBookPath] = useState(appDocPath + "book-photos/");
  const [appRecPath] = useState(appDocPath + "Recordings/");
  const [searchView, setSearchView] = useState(false);
  const [filteredBooks, setFilterData] = useState([]);
  const [latestBooks, setLatestBooks] = useState([]);
  const [upcomingBooks, setUpcomingBooks] = useState([]);
  const [bestSellerBooks, setBestSellerBooks] = useState([]);
  const [headers, setHeaders] = useState([
    {
      id: 1,
      Title: "Book Store",
      Data: [],
    },
    {
      id: 2,
      Title: "Wishlist",
      Data: [],
    },
    {
      id: 3,
      Title: "Book Shelf",
      Data: [],
    },
    {
      id: 4,
      Title: "Reading Corner",
      Data: [],
    },
  ]);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [childItems, setChildItems] = useState([0]);
  const [connFamilyIDs, setConnFamilyIDs] = useState();
  const [reqFlow, setReqFlow] = useState("");
  const [recFlow, setRecFlow] = useState("");
  const [BSFamList, setBSFamList] = useState([]);
  const [criteria, setCriteria] = useState("");
  const isFocused = useIsFocused();

  // Other Variables
  let bookLocalPath, recDataPath;
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  function OnClickShare() {
    console.log("OnClickShare");
    setExitModalVisible(false);
    common.shareMessage();
    // setTimeout(() => {
    //   common.shareMessage();// Show the share  after a short delay.
    // }, 1000); // Adjust delay based on modal animation duration.
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  // // Rendering Headers Function
  function renderHeaders() {
    const renderItem = ({ item }) => {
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

    return (
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-evenly",
          height: 50 * hm,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            paddingRight: 8 * em,
          }}
        >
          <TouchableOpacity
            style={{ marginHorizontal: SIZES.paddingLow }}
            onPress={() => navigation.navigate("ParentHome")}
          >
            <Image
              source={icons.back_arrow_icon}
              resizeMode="contain"
              style={{
                width: 37 * em,
                height: 37 * em,
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.white,
              textTransform: "capitalize",
              alignSelf: "center",
            }}
          >
            Bookshelf
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            paddingLeft: SIZES.padding,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          {adminData.isSubscribed == 0 ? (
            <View
              style={{
                // paddingLeft: SIZES.padding,
                flexDirection: "row",
              }}
            >
              <Text
                style={{
                  ...FONTS.h2,
                  color: COLORS.white,
                  alignSelf: "flex-start",
                  marginRight: 16 * em,
                  backgroundColor: COLORS.grouponGreen,
                  paddingVertical: 4 * em,
                  // paddingHorizontal: 8 * em
                }}
              >
                Subscribe to access the full library
              </Text>
              <TouchableOpacity
                onPress={async () => {
                  navigation.navigate("ProductScreen", {
                    familyID: adminData.FamilyID,
                  });
                }}
              >
                <Image
                  source={icons.sub_icon}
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
            </View>
          ) : (
            <></>
          )}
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
              navigation.navigate("SubscriptionCart");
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

  // const refreshBookData = async () => {
  //   // Function code
  // };

  // const renderWishlistView = (wishList) => {
  //   // Function code
  // };

  // const cleanStorage = async () => {
  //   // Function code
  // };

  useEffect(() => {
    async function fetchData() {
      if (route.params?.defaultHeader) {
        setSelectedHeader(route.params.defaultHeader);
      }

      const [
        loggedUser,
        loggedUserData,
        resolution,
        exitedChild,
        familyAdmin,
        familyInfo,
        childInfo,
        connFamilyInfo,
        cartData,
      ] = await Promise.all([
        common.getAsyncVal("LoggedUser"),
        common.getAsyncVal("LoggedUserData"),
        common.getAsyncVal("RESOLUTION"),
        common.getAsyncVal("Loggedchild"),
        common.getAsyncVal("FamilyAdminData"),
        common.getAsyncVal("FamilyDetails"),
        common.getAsyncVal("ChildrenData"),
        common.getAsyncVal("FamilyConnections"),
        common.getAsyncVal("SubscriptionCartData"),
      ]);

      setLogUser(loggedUser);
      setUserData(loggedUserData);

      if (isFocused) {
        if (!loggedUser || !loggedUserData) {
          navigation.navigate("Login");
        } else {
          setUserLogout(false);
          setDeviceResolution(resolution);

          if (exitedChild) {
            navigation.navigate("ChildrenHome", {
              childData: exitedChild,
              AvatarID: exitedChild.AvatarID,
            });
          }

          setAdminData(familyAdmin);
          if (loggedUserData.UserID === familyAdmin.FamilyAdminID) {
            setAdminView(true);
          }

          setFamilyDetails(familyInfo);
          setChildItems(childInfo);

          if (connFamilyInfo.length > 0) {
            const familyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
            setConnFamilyIDs(familyIDs);
            getBookshelfData(familyIDs, loggedUser.token);
          }

          if (cartData) {
            setCartCount(cartData.length);
          } else {
            setCartCount(0);
          }

          const books = await coreService.getAllBooks();
          setBookList(books);
          setFilterData(books);

          const bsBooks = books.filter((obj) =>
            obj.Tags.includes("Best Seller")
          );
          setBestSellerBooks(bsBooks);

          const newBooks = books.filter((obj) =>
            obj.Tags.includes("The Latest")
          );
          setLatestBooks(newBooks);
        }
      }
    }

    fetchData();
  }, [isFocused]);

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

  const getBookshelfData = async (familyIDs, token) => {
    try {
      const res = await coreService.getFamilyBookshelf(familyIDs, token);
      //common.showAlertMsg("LOADING PARENT BOOKSHELF", "GET Family Book Shelf", "warning", 2000);

      const sortedBookShelf = _.sortBy(res.data, "BookName");
      await common.setAsyncVal("BookshelfData", sortedBookShelf);

      //common.showAlertMsg("LOADED PARENT BOOKSHELF", "GET Family Book Shelf", "warning", 2000);
    } catch (error) {
      console.error("Error getting bookshelf data: ", error);
    }
  };

  const logout = async () => {
    setUserLogout(true);
    common.showAlertMsg("Logout", "You are Logged out", "info", 3000);

    try {
      await Promise.all([
        common.removeKey("FamilyDetails"),
        common.removeKey("FamilyAdminData"),
        common.removeKey("FamilyConnections"),
        common.removeKey("ChildrenData"),
        common.removeKey("LoggedUser"),
        common.removeKey("LoggedUserData"),
        common.setAsyncVal("CartData", []),
        common.setAsyncVal("SubscriptionCartData", []),
        cleanStorage(),
      ]);
      setChildItems([0]);
      //await navigation.navigate("Home");
      await navigation.navigate("UserType");
    } catch (err) {
      console.error("Error: ", err);
    }
  };

  const logoutAlert = () =>
    Alert.alert("Logout", "Do you really want to logout?", [
      {
        text: "No",
        onPress: () => console.log("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: logout },
    ]);

  const bindModals = () => {
    let userPhoto;
    if (userData) {
      userPhoto =
        userData.AvatarID !== 1 && userData.AvatarID !== null
          ? { uri: `${userImagePath}${userData.AvatarID}` }
          : icons.user_icon;
    }
    return (
      <>
        {/* <Modal
          isVisible={childModalVisible}
          onSwipeComplete={() => setChildModalVisible(false)}
          swipeDirection="right"
          onBackdropPress={() => setChildModalVisible(false)}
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
              {childItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    setChildModalVisible(false);
                    if (adminView) {
                      navigation.navigate("ChildrenHome", {
                        childData: item,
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
                    }}
                  >
                    <View key={item.MemberUserID} style={[styles.modalItem]}>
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
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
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
                  }}
                >
                  <View style={[styles.modalBtn]}>
                    <Image
                      source={userPhoto}
                      style={{
                        marginLeft: 6 * em,
                        width: 40 * em,
                        height: 40 * em,
                        backgroundColor: "#0600d7",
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
                  //common.sleep(500);
                  setTimeout(() => {
                    setExitModalVisible(true); // Show the modal  after a short delay.
                  }, 1000); // Adjust delay based on modal animation duration.
                  // setExitModalVisible(true);
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: "column",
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
  };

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
      <View style={{ height: 80 * hm, marginTop: SIZES.paddingLow }}>
        {renderHeaders()}
        {bindModals()}
      </View>
      <ScrollView>
        <View>
          <Text
            style={{
              color: COLORS.white,
              marginLeft: 62 * em,
            }}
          >
            Select a book to view or add to the Recording Studio
          </Text>
        </View>
        <View>
          <BookShelf bookList={bookList} searchView={searchView} />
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

export default BookShelfParent;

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

// const UpdateCartCount = async () => {
//   try {
//     const cartData = await common.getAsyncVal("CartData");
//     const count = cartData ? cartData.length : 0;
//     setCartCount(count);
//     console.log("Cart Count-- ", count);
//   } catch (error) {
//     console.error("Error updating cart count: ", error);
//   }
// };

// const updateRequestStatus = async (requestID, reqStatus, reqStatusText) => {
//   try {
//     if (requestID) {
//       const apiResponse = await coreService.updateRequestStatus(
//         logUser.token,
//         requestID,
//         reqStatus,
//         reqStatusText
//       );

//       if (apiResponse.data.isSuccess) {
//         // common.showAlertMsg("Success", "Request Cancelled", "info", 3000);
//         // getAllReadRequest();
//         // getAllWishlist();
//       }
//     }
//   } catch (error) {
//     if (error.response?.status !== 200) {
//       common.showAlertMsg(
//         "ERROR",
//         error.response?.data?.error,
//         "warning",
//         3000
//       );
//     } else {
//       console.error("Error updating request status: ", error);
//     }
//   }
// };

// const setupKeyValue = (keyObj, flag) => {
//   setCurrentlySelectedItem(keyObj);

//   const requestee = keyObj.REQUESTOR.split(", ");
//   const reqId = keyObj.RequestId.split(", ").map(Number);
//   const pair = reqId.map((RequestId, index) => ({
//     Key: RequestId,
//     Value1: requestee[index],
//   }));

//   setFamilyKeyValuePair(pair);
//   setRequestee(requestee);
//   setReqId(reqId);
// };

// const callSuitableMethod = async (reqObj, currentlySelectedItem) => {
//   if (reqFlow === "INCOMING") {
//     console.log(
//       `CALLING SELECT CHANGE reqFlow is ${reqFlow}, RE OBJ IS ${JSON.stringify(
//         reqObj
//       )}, AND currentlySelectedItem IS ${JSON.stringify(
//         currentlySelectedItem
//       )}`
//     );

//     if (currentlySelectedItem.ReqStatusText === "Created") {
//       await updateRequestStatus(reqObj.Key, "2", "Accepted");
//       await goToRelevantScreen(
//         currentlySelectedItem,
//         userData.FullName,
//         reqObj.Value
//       );
//     } else if (currentlySelectedItem.ReqStatusText === "Accepted") {
//       await goToRelevantScreen(
//         currentlySelectedItem,
//         userData.FullName,
//         reqObj.Value
//       );
//     }
//   } else if (reqFlow === "OUTGOING") {
//     await updateRequestStatus(reqObj.Key, "8", "Cancelled");
//   }
// };

// const goToNextScreen = async (item, fromName, toName) => {
//   console.log(
//     `goToNExtScreen => METHOD DATA IS => ${familyDetails}`,
//     fromName,
//     toName
//   );

//   const book = bookList.find((key) => key.Name === item.BookName);
//   const bookPath = `${appBookPath}${book.ImagePath}/${item.BookName}/${deviceResln}`;
//   const bookID = book.BookID;

//   const exists = await RNFS.exists(bookPath);
//   if (exists) {
//     await getAllPagesNavigate(bookID, item.BookName, fromName, toName);
//   } else {
//     navigation.navigate("BookDetail", {
//       bookItem: book,
//       bookList,
//       logUser,
//       userData,
//       recordFromName: fromName,
//       recordToName: toName,
//       childItem: null,
//       mode: "READ",
//       wishList: null,
//       familyID: userData.FamilyID,
//       parentScreen: "ParentHome",
//     });
//     setSearchView(false);
//   }
// };

// const goToRelevantScreen = async (item, fromName, toName) => {
//   const book = bookList.find((key) => key.Name === item.BookName);
//   const bookPath = `${appBookPath}${book.ImagePath}/${item.BookName}/${deviceResln}`;
//   const bookID = book.BookID;

//   const exists = await RNFS.exists(bookPath);
//   if (exists) {
//     await getAllPagesNavigate(bookID, item.BookName, fromName, toName);
//   } else {
//     navigation.navigate("BookDetail", {
//       bookItem: book,
//       bookList,
//       logUser,
//       userData,
//       recordFromName: fromName,
//       recordToName: toName,
//       childItem: "",
//       mode: "READ",
//       wishList: null,
//       familyID: userData.FamilyID,
//       parentScreen: "ParentHome",
//     });
//     setSearchView(false);
//   }
// };

// const getAllPagesNavigate = async (bookID, bookName, fromName, toName) => {
//   try {
//     const resp = await coreService.getAllBookPages(bookID);
//     setBookPages(resp.data);
//     navigation.navigate("BookContent", {
//       bookItem: bookList.find((bookList) => bookList.Name === bookName),
//       bookPages: resp.data,
//       loggedUser,
//       loggedUserData,
//       recordFromName: fromName,
//       recordToName: toName,
//       recFlag: true,
//       mode: "READ",
//     });
//     setSearchView(false);
//   } catch (err) {
//     console.error("ERROR: ", err);
//   }
// };

// const getAllBookPages = async (bookID) => {
//   try {
//     const resp = await coreService.getAllBookPages(bookID);
//     bookPageList = resp.data;
//   } catch (err) {
//     console.error("ERROR: ", err);
//   }
// };

// const getCurrentDate = () => {
//   const date = new Date().getDate();
//   const month = new Date().getMonth() + 1;
//   const year = new Date().getFullYear();

//   return `${year}-${month}-${date}`; // format: yyyy-mm-dd
// };

// const renderPurchaseButton = (item) => (
//   <TouchableOpacity
//     style={[styles.button, { backgroundColor: COLORS.lightGreen }]}
//     onPress={() => {
//       onChangeSearch("");
//       navigation.navigate("SubscriptionCart");
//       setSearchView(false);
//     }}
//   >
//     <Text style={{ ...FONTS.h3, color: COLORS.white }}>Purchase</Text>
//   </TouchableOpacity>
// );

// const renderCancelButton = (obj) => (
//   <TouchableOpacity
//     style={[styles.button, { backgroundColor: COLORS.royalBlue }]}
//     onPress={() => {
//       setReqFlow("OUTGOING");
//       const requestees = obj.REQUESTEE.split(", ");
//       if (requestees.length > 1) {
//         setupKeyValue(obj, "OUTGOING");
//       } else {
//         updateRequestStatus(obj.RequestId, "8", "Cancelled");
//       }
//     }}
//   >
//     <Text style={{ ...FONTS.h3, color: COLORS.white }}>Cancel</Text>
//   </TouchableOpacity>
// );

// UI CODE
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

// function listByHeaders(selectedHeader) {
//   switch (selectedHeader) {
//     case 1:
//       return (
//         <BookCategory
//           bookList={bookList}
//           loggedUser={logUser}
//           loggedUserData={userData}
//           latestBooks={latestBooks}
//           upcomingBooks={upcomingBooks}
//           bestSellerBooks={bestSellerBooks}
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
//       return (
//         <View>
//           <ReadRequest bookList={bookList} searchView={searchView} />
//         </View>
//       );
//       break;
//     case 3:
//       return (
//         <View>
//           <BookShelf bookList={bookList} searchView={searchView} />
//         </View>
//       );
//       break;
//     default:
//       return (
//         <BookCategory
//           bookList={filteredBooks}
//           latestBooks={latestBooks}
//           upcomingBooks={upcomingBooks}
//           bestSellerBooks={bestSellerBooks}
//           searchView={searchView}
//         />
//       );
//       break;
//   }
// }

// function renderTitle() {
//   return (
//     <View
//       style={{
//         flex: 1,
//         flexDirection: "row",
//         justifyContent: "space-between",
//       }}
//     >
//       <View
//         style={{
//           flex: 1,
//           flexDirection: "row",
//         }}
//       >
//         <TouchableOpacity
//           style={{
//             marginHorizontal: SIZES.paddingLow,
//           }}
//           onPress={() => navigation.goBack()}
//         >
//           <Image
//             source={icons.back_arrow_icon}
//             resizeMode="contain"
//             style={{
//               width: 37 * em,
//               height: 37 * em,
//             }}
//           />
//         </TouchableOpacity>
//         <Text
//           style={{
//             ...FONTS.h2,
//             color: COLORS.white,
//             textTransform: "capitalize",
//             marginTop: 8 * hm,
//           }}
//         >
//           Bookshelf
//         </Text>
//       </View>

//       <View
//         style={{
//           flex: 1,
//           paddingLeft: SIZES.padding,
//           flexDirection: "row",
//           alignItems: "flex-end",
//           justifyContent: "flex-end",
//         }}
//       >
//         <TouchableOpacity
//           onPress={() => {
//             setSearchView(!searchView);
//             console.log("SearchView- ", searchView);
//           }}
//         >
//           <Image
//             source={icons.search_icon}
//             style={{
//               marginRight: 9 * em,
//               marginBottom: 1 * em,
//               width: 29,
//               height: 29,
//               backgroundColor: COLORS.black,
//               tintColor: "#3933ff",
//             }}
//           />
//         </TouchableOpacity>

//         <TouchableOpacity
//           onPress={() => {
//             navigation.navigate("SubscriptionCart");
//             setSearchView(false);
//           }}
//         >
//           <ImageBackground
//             source={icons.cart_icon}
//             resizeMode="cover"
//             style={{
//               marginRight: 13 * em,
//               width: 33,
//               height: 33,
//               marginBottom: 2,
//               backgroundColor: COLORS.black,
//               //tintColor: COLORS.white,
//             }}
//           >
//             <Badge
//               containerStyle={{ position: "absolute", top: -4, left: 16 }}
//               value={cartCount}
//               status="success"
//             />
//           </ImageBackground>
//         </TouchableOpacity>
//         <TouchableOpacity
//           // onPress={() => {
//           //   logoutAlert();
//           // }}
//           onPress={() => {
//             setMenuModalVisible(true);
//           }}
//         >
//           <Image
//             source={icons.menu_icon}
//             resizeMode="cover"
//             style={{
//               marginRight: 17 * em,
//               width: 41,
//               height: 41,
//               backgroundColor: COLORS.black,
//               //tintColor: COLORS.white,
//             }}
//           />
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// }
