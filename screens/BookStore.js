// THIS SCREEN IS REPLICA OF OLD PARENTHOME CREATED ON 01/02/2023

import React from "react";
import { useEffect, useState } from "react";
import { Avatar, Badge, Icon, withBadge } from "react-native-elements";
import { share_icon } from "../constants/icons";
import {
  CommonActions,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import Share from "react-native-share";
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
// import Searchbar from "../components/Searchbar";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import _, { size } from "underscore";
//import { showMessage, hideMessage } from "react-native-flash-message";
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
import Wishlist from "./Wishlist";
import BookShelfTab from "./BookShelf";
import FamilyPINModal from "./FamilyPINModal";
import HomeBG from "../assets/images/home2960x1440.jpg";
var bookLocalPath, recDataPath;

const BookStore = ({ route, navigation }) => {
  // const navigation = useNavigation();
  const [selectedHeader, setSelectedHeader] = useState(1);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [childModalVisible, setChildModalVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [menuModalVisible, setMenuModalVisible] = useState(false);

  var [userloggedout, setUserLogout] = useState(false);
  const [bookList, setBookList] = useState([]);
  var [wishList, setWishList] = useState([]);
  var [readRequestList, setReadRequestList] = useState([]);
  var [inWishList, setInWishList] = useState([]);
  var [outWishList, setOutWishList] = useState([]);
  var [inReadRequestList, setInReadRequestList] = useState([]);
  var [outReadRequestList, setOutReadRequestList] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [requestee, setRequestee] = useState([]);
  var [reqId, setReqId] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  // const [bookDir, setBookDir] = React.useState("");
  var [bookPageList, setBookPages] = useState([]);
  var [cartCount, setCartCount] = useState([]);
  var [isRecorded, setIsRecorded] = useState(false);
  const [adminView, setAdminView] = useState(false);
  const [adminData, setAdminData] = useState([]);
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

  const headersData = [
    {
      id: 1,
      Title: "Book Store",
      Data: bookList,
    },
    {
      id: 2,
      Title: "Wishlist",
      Data: bookList,
    },
    {
      id: 3,
      Title: "Book Shelf",
      Data: [],
    },
    {
      id: 4,
      Title: "Reading Corner",
      Data: bookList,
    },
  ];
  var [searchView, setSearchView] = useState(false);
  const [filteredBooks, setFilterData] = useState([]);
  var [latestBooks, setLatestBooks] = React.useState([]);
  var [upcomingBooks, setUpcomingBooks] = React.useState([]);
  var [bestSellerBooks, setBestSellerBooks] = React.useState([]);
  const [headers, setHeaders] = useState(headersData);
  const [familyDetails, setFamilyDetails] = useState([]);
  var [childItems, setChildItems] = React.useState([0]);
  var [connFamilyIDs, setConnFamilyIDs] = useState();
  var [reqFlow, setReqFlow] = useState("");
  var [recFlow, setRecFlow] = useState("");
  // const [purchasedBooks, setPurchasedBooks] = useState([]);
  var [BSFamList, setBSFamList] = useState([]);
  var [criteria, setCriteria] = useState("");
  const isFocused = useIsFocused();

  useEffect(() => {
    async function fetchData() {
      if (route.params && route.params.defaultHeader)
        setSelectedHeader(route.params.defaultHeader);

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
      setDeviceResolution(resolution);

      if (isFocused) {
        if (!loggedUser || !loggedUserData) navigation.navigate("Login");
        else if (loggedUser && loggedUserData) {
          setUserLogout(false);
          setAdminData(familyAdmin);
          setFamilyDetails(familyInfo);
          setChildItems(childInfo);
          console.log("INSIDE LOAD REQUESTS");
          console.log("User Data--  ", loggedUserData);
          await coreService.getAllBooks().then((res) => {
            //  const sortedBookList = res.sort((a, b) => a.Name.localeCompare(b.Name));
            const sortedBookList = _.sortBy(res, "Name");
            setBookList(sortedBookList);
            setFilterData(sortedBookList);

            const sortedBSBooks = _.sortBy(
              res.filter((obj) => obj.Tags.includes("Best Seller")),
              "Name"
            );
            setBestSellerBooks(sortedBSBooks);

            const sortedNewBooks = _.sortBy(
              res.filter((obj) => obj.Tags.includes("The Latest")),
              "Name"
            );
            setLatestBooks(sortedNewBooks);

            // var ucBooks = res.filter((obj) => obj.Tags.includes("Coming Soon"));
            // const sortedUCBooks = _.sortBy(ucBooks, "Name");
            // setUpcomingBooks(sortedUCBooks);
          });
          if (exitedChild) {
            navigation.navigate("ChildrenHome", {
              childData: exitedChild,
              AvatarID: exitedChild.AvatarID,
            });
          }

          if (loggedUserData.UserID == familyAdmin.FamilyAdminID) {
            setAdminView(true);
          }
          // const childIinfo = familyinfo.filter(
          //   (familyDetails) =>
          //     familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
          // );

          if (connFamilyInfo.length > 0) {
            // TODO: Remove Bookshelf code
            const familyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
            setConnFamilyIDs(familyIDs);
            getBookshelfData(familyIDs, loggedUser.token); // Using it on ChildrenHome
          }
          if (cartData) {
            var count = cartData.length;
            setCartCount(count);
            console.log("Cart Count-- ", count);
          } else {
            setCartCount(0);
          }
        }
      }
      // if (
      //   loggedUserData &&
      //   loggedUser &&
      //   loggedUserData.FamilyID &&
      //   loggedUser.token
      // ) {
      //    getBookstoreFamilyList(loggedUserData.FamilyID, loggedUser.token);
      // }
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
          const sortedBookList = _.sortBy(res.data, "BookName");
          //setPurchasedBooks(sortedBookList);
          await common.setAsyncVal("BookshelfData", sortedBookList);
          //  console.log("getFamilyBookshelf BS--  ", res.data);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  var updateRequestStatus = async (requestID, reqStatus, reqStatusText) => {
    try {
      console.log(
        "INSIDE UPDATE STATUS  -- ",
        requestID,
        reqStatus,
        reqStatusText
      );
      if (requestID) {
        var apiResponse = await coreService.updateRequestStatus(
          logUser.token,
          requestID,
          reqStatus,
          reqStatusText
        );

        if (apiResponse.data.isSuccess === true) {
          // common.showAlertMsg("Success", "Request Cancelled", "info", 3000);
          //  getAllReadRequest();
          //  getAllWishlist();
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

  function OnClickShare() {
    console.log("OnClickShare");
    setExitModalVisible(false);
    //common.sleep(500);
    common.shareMessage();
    // setTimeout(() => {
    //   common.shareMessage(); // Show the share message after a short delay.
    // }, 1000); // Adjust delay based on modal animation duration
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }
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

  function setupKeyValue(keyObj, flag) {
    var requestee, reqId;
    setCurrentlySelectedItem(keyObj);
    // flag == "OUTGOING" ? (requestee = keyObj.REQUESTEE.split(", ")) :
    requestee = keyObj.REQUESTOR.split(", ");
    reqId = keyObj.RequestId.split(", ").map(Number);
    const pair = reqId.map((RequestId, index) => {
      return {
        Key: RequestId,
        Value1: requestee[index],
      };
    });
    setFamilyKeyValuePair(pair);
    setRequestee(requestee);
    setReqId(reqId);
  }

  // currentlySelectedItem can be used locally also.
  function callSuitableMethod(reqObj, currentlySelectedItem) {
    if (reqFlow == "INCOMING") {
      console.log(
        "CALLING SELECT CHANGE reqFlow is " +
          reqFlow +
          " RE OBJ IS " +
          JSON.stringify(reqObj) +
          " AND currentlySelectedItem IS " +
          JSON.stringify(currentlySelectedItem)
      );
      // console.log("familyDetails---  ",familyD- etails);
      if (
        reqFlow == "INCOMING" &&
        currentlySelectedItem.ReqStatusText == "Created"
      ) {
        updateRequestStatus(reqObj.Key, "2", "Accepted");
        goToRelevantScreen(
          currentlySelectedItem,
          userData.FullName,
          reqObj["Value"]
        );
      } else if (
        reqFlow == "INCOMING" &&
        currentlySelectedItem.ReqStatusText == "Accepted"
      ) {
        goToRelevantScreen(
          currentlySelectedItem,
          userData.FullName,
          reqObj["Value"]
        );
      }
      //TODO: Add more status handling here as code matures - e.g. rejected etc

      //var childItem= familyDetails.filter((o) => o.FullName == obj.Value);

      //var bookItem= bookList.filter((bookList) => bookList.Name == currentlySelectedItem.BookName)[0];
      //goToNextScreen(currentlySelectedItem, reqObj["Value"]);
    } else if (reqFlow == "OUTGOING") {
      updateRequestStatus(reqObj.Key, "8", "Cancelled");
    }
  }

  //This method is used for INCOMING REQUEST
  const goToNextScreen = async (item, fromName, toName) => {
    console.log(
      "goToNExtScreen => METHOD DATA IS => " + familyDetails,
      fromName,
      toName
    );

    //var childItem = familyDetails.filter((o) => o.FullName == toName);
    //console.log("CHIDREN DATA", JSON.stringify(childItem));
    //common.setAsyncVal("RequestData", item);
    var bookPath =
      appBookPath +
      bookList.find((key) => key.Name == item.BookName).ImagePath +
      //images.bookImages.find((key) => key.name == item.BookName).UID +
      "/" +
      item.BookName +
      "/" +
      deviceResln;
    var bookID = bookList.find((key) => key.Name == item.BookName).BookID;
    //bookID = images.bookImages.find((key) => key.name == item.BookName).id;

    //console.log("BOOK PATH IS -"+ bookPath);
    await RNFS.exists(bookPath).then(async (resp) => {
      //console.log("resp  ", resp);
      resp
        ? getAllPagesNavigate(bookID, item.BookName, fromName, toName)
        : navigation.navigate("BookDetail", {
            bookItem: bookList.filter(
              (bookList) => bookList.Name == item.BookName
            )[0],
            bookList,
            logUser,
            userData,
            recordFromName: fromName,
            recordToName: toName,
            childItem: null,
            mode: "READ",
            wishList: null,
            familyID: userData.FamilyID,
            parentScreen: "ParentHome",
          });
      setSearchView(false);
    });
  };

  //This method is used for OUTGOING REQUEST -
  const goToRelevantScreen = async (item, fromName, toName) => {
    // console.log(
    //   " goToRelevantScreen => METHOD DATA IS - " + item,
    //   fromName,
    //   toName
    // );

    var bookPath =
      appBookPath +
      bookList.find((key) => key.Name == item.BookName).ImagePath +
      //images.bookImages.find((key) => key.name == item.BookName).UID +
      "/" +
      item.BookName +
      "/" +
      deviceResln;
    var bookID = bookList.find((key) => key.Name == item.BookName).BookID;
    //bookID = images.bookImages.find((key) => key.name == item.BookName).id;

    //console.log("BOOK PATH IS -"+ bookPath);
    await RNFS.exists(bookPath).then(async (resp) => {
      //console.log("resp  ", resp);
      resp
        ? getAllPagesNavigate(bookID, item.BookName, fromName, toName)
        : navigation.navigate("BookDetail", {
            bookItem: bookList.filter(
              (bookList) => bookList.Name == item.BookName
            )[0],
            bookList,
            logUser,
            userData,
            recordFromName: fromName,
            recordToName: toName,
            childItem: "",
            mode: "READ",
            wishList: null,
            familyID: userData.FamilyID,
            parentScreen: "ParentHome",
          });
      setSearchView(false);
    });
  };

  const getAllPagesNavigate = async (bookID, bookName, fromName, toName) => {
    try {
      //console.log("BOOK ITEM IS " + bookID, bookName);
      await coreService.getAllBookPages(bookID).then((resp) => {
        setBookPages(resp.data);
        navigation.navigate("BookContent", {
          bookItem: bookList.filter((bookList) => bookList.Name == bookName)[0],
          bookPages: resp.data,
          logUser,
          userData,
          //childItem: childItem,
          recordFromName: fromName,
          recordToName: toName,
          recFlag: true,
          mode: "READ",
        });
        setSearchView(false);
      });
    } catch (err) {
      console.log("ERROR : " + err);
    }
  };

  const getAllBookPages = async (bookID, bookName) => {
    try {
      await coreService.getAllBookPages(bookID).then((resp) => {
        bookPageList = resp.data;
      });
    } catch (err) {
      console.log("ERROR : " + err);
    }
  };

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
      //  await common.removeKey("CartData", []);
      await common.removeKey("SubscriptionCartData", []);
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

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  function renderPurchaseButton(item) {
    return (
      <TouchableOpacity
        style={[styles.button, { backgroundColor: COLORS.lightGreen }]}
        onPress={() => {
          // console.log("ITEM--  ", item);
          //  updateSearch("");
          onChangeSearch("");
          navigation.navigate("SubscriptionCart");
          setSearchView(false);
        }}
      >
        <Text style={{ ...FONTS.h3, color: COLORS.white }}>Purchase</Text>
      </TouchableOpacity>
    );
  }

  function renderCancelButton(obj) {
    return (
      <TouchableOpacity
        style={[styles.button, { backgroundColor: COLORS.royalBlue }]}
        onPress={() => {
          setReqFlow("OUTGOING");
          var req1 = obj.REQUESTEE.split(", ");
          if (req1.length > 1) {
            // setChildModalVisible(true);
            setupKeyValue(obj, "OUTGOING");
          } else {
            updateRequestStatus(obj.RequestId, "8", "Cancelled");
          }
        }}
      >
        <Text style={{ ...FONTS.h3, color: COLORS.white }}>Cancel</Text>
      </TouchableOpacity>
    );
  }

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
      if (connFamilyIDs.length > 0) {
        getBookshelfData(connFamilyIDs, logUser.token);
      }
      // getAllReadRequest();
    } else common.showAlertMsg("Error", "No User Data", "Error", 3000);
  };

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
          paddingLeft: SIZES.padding,
          flexDirection: "row",
          alignItems: "flex-end",
          justifyContent: "flex-end",
          height: 50 * hm,
          // backgroundColor: COLORS.primary
        }}
      >
        <FlatList
          removeClippedSubviews={true}
          data={headers}
          showsHorizontalScrollIndicator={false}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          horizontal
        />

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

        <TouchableOpacity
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
              marginBottom: 1 * em,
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
        )}
        <TouchableOpacity
          onPress={() => {
            // common.showAlertMsg(
            //   "Sorry!!!",
            //   "Cart is Under-Construction...  ;-)",
            //   "info",
            //   3000
            // );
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
              marginBottom: 2,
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
          // onPress={() => {
          //   logoutAlert();
          // }}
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

  function renderWishlistView(wishList) {
    return (
      <View
        style={{
          flex: 1,
          marginTop: SIZES.radius,
          paddingLeft: SIZES.padding,
        }}
      >
        {wishList.map((item, index) => (
          <View style={{ marginVertical: SIZES.base }} key={index}>
            <View style={{ flex: 1, flexDirection: "row" }}>
              {/* Book Cover */}
              <Image
                // No BooKID in this item
                source={
                  bookList.find((key) => key.Name == item.BookName)
                    ? //images.bookImages.find((key) => key.name == item.BookName)?
                      {
                        uri:
                          appBookPath +
                          bookList.find((key) => key.Name == item.BookName)
                            .ImagePath +
                          //images.bookImages.find((key) => key.name == item.BookName).UID
                          "/COVERFRONT.jpg",
                      }
                    : {
                        uri: appBookPath + "defaultBook.jpg",
                      }
                }
                resizeMode="cover"
                style={{
                  width: 180,
                  height: 180,
                  borderRadius: 20,
                }}
              />

              <View style={{ flex: 1, marginLeft: SIZES.radius }}>
                {/* Book name */}
                <View>
                  <Text
                    style={{
                      paddingRight: SIZES.padding,
                      ...FONTS.h2,
                      color: COLORS.white,
                    }}
                  >
                    {item.BookName}
                  </Text>

                  <View style={{ flexDirection: "row" }}>
                    <Text
                      style={{
                        ...FONTS.h3,
                        color: COLORS.lightGray,
                        marginHorizontal: 8,
                      }}
                    >
                      {item.REQUESTOR}
                      <Text>
                        {item.REQUESTOR && item.REQUESTEE ? " to " : ""}
                      </Text>
                      {item.REQUESTEE}
                    </Text>
                  </View>
                </View>

                {/* Button Logic */}
                <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
                  {item.TYPE == "INCOMING"
                    ? renderPurchaseButton(item)
                    : renderCancelButton(item)}
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  }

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

  function renderListView(readReqList) {
    return (
      <View
        style={{
          flex: 1,
          marginTop: SIZES.radius,
          paddingLeft: SIZES.padding,
        }}
      >
        <Text
          style={{
            paddingRight: SIZES.padding,
            ...FONTS.h3,
            color: COLORS.white,
            maxWidth: 500 * em,
          }}
        >
          {" "}
          My Family{" "}
        </Text>
        {readReqList.map((item, index) => (
          <View style={{ marginVertical: SIZES.base }} key={index}>
            <View style={{ flex: 1, flexDirection: "column" }}>
              {/* Book Cover */}
              <Image
                source={
                  bookList.find((key) => key.Name == item.BookName)
                    ? //images.bookImages.find((key) => key.name == item.BookName)?
                      {
                        uri:
                          appBookPath +
                          bookList.find((key) => key.Name == item.BookName)
                            .ImagePath +
                          //images.bookImages.find((key) => key.name == item.BookName).UID
                          "/COVERFRONT.jpg",
                      }
                    : {
                        uri: appBookPath + "defaultBook.jpg",
                      }
                } // Or use require call directly
                resizeMode="cover"
                style={{
                  width: 180,
                  height: 180,
                  borderRadius: 20,
                }}
              />

              <View style={{ flex: 1, marginLeft: SIZES.radius }}>
                {/* Book name */}
                <View>
                  {/* <Text
                    style={{
                      paddingRight: SIZES.padding,
                      ...FONTS.h2,
                      color: COLORS.white,
                      maxWidth: 500 * em,
                    }}
                  >
                    {item.BookName}
                  </Text> */}

                  <View style={{ flexDirection: "row" }}>
                    <Text
                      style={{
                        ...FONTS.h3,
                        color: COLORS.lightGray,
                        marginHorizontal: 8,
                      }}
                    >
                      {item.REQUESTOR}
                      <Text>
                        {item.REQUESTOR && item.REQUESTEE ? " to " : ""}
                      </Text>
                      {item.REQUESTEE}
                    </Text>
                  </View>
                </View>

                {/* Button Logic */}

                {item.TYPE == "OUTGOING" &&
                item.ReqStatus !== "1" &&
                item.ReqStatus !== "7" ? (
                  <Text style={styles.acceptedStatus}>Request Accepted</Text>
                ) : (
                  <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
                    <TouchableOpacity
                      style={[
                        styles.button,
                        {
                          backgroundColor:
                            item.TYPE == "INCOMING"
                              ? item.ReqStatus == "1"
                                ? COLORS.royalBlue
                                : COLORS.grouponGreen
                              : item.ReqStatus == "7"
                              ? COLORS.lightGreen
                              : COLORS.primary,
                        },
                      ]}
                      onPress={() => takeReqAction(item)}
                    >
                      <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                        {item.TYPE == "INCOMING"
                          ? item.ReqStatus == "1"
                            ? "Record Now"
                            : "Resume"
                          : item.ReqStatus == "7"
                          ? "Hear Now"
                          : "Cancel"}
                      </Text>
                    </TouchableOpacity>
                    {item.ReqStatus == "2" && (
                      <TouchableOpacity
                        style={[
                          styles.button,
                          {
                            backgroundColor: COLORS.lightBlue,
                          },
                        ]}
                        onPress={() => uploadBundle(item, userData.FullName)}
                      >
                        <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                          Upload
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
                {/* Book Info */}
                {/*  <View style={{ flexDirection: "row", marginTop: SIZES.radius }}>
                <Image
                  source={icons.page_filled_icon}
                  resizeMode="center"
                  style={{
                    width: 20,
                    height: 20,
                    tintColor: COLORS.lightGray,
                  }}
                />
                <Text
                  style={{
                    ...FONTS.body4,
                    color: COLORS.lightGray,
                    paddingHorizontal: SIZES.radius,
                  }}
                >
                  {item.CreateDate}
                </Text>
 
                <Image
                  source={icons.read_icon}
                  resizeMode="contain"
                  style={{
                    width: 20,
                    height: 20,
                    tintColor: COLORS.lightGray,
                  }}
                />
                <Text
                  style={{
                    ...FONTS.body4,
                    color: COLORS.lightGray,
                    paddingHorizontal: SIZES.radius,
                  }}
                >
                  {item.Comments}
                </Text>
              </View> */}

                {/* Genre */}
                {/*  <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
                <View
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                    padding: SIZES.base,
                    marginRight: SIZES.base,
                    backgroundColor: COLORS.darkGreen,
                    height: 40,
                    borderRadius: SIZES.radius,
                  }}
                >
                  <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
                    {item.Comments}
                  </Text>
                </View>
               
              </View> */}
              </View>
            </View>

            {/* Bookmark Button */}
            {/* item.TYPE=="INCOMING"?
          <View style={{ position: "absolute", top: 5, right: 5 }}>
            <TouchableOpacity
            style={{ position: "absolute", top: 5, right: 50 }}
            onPress={() => console.log("Upload")}
          >
            <Image
              source={icons.upload_icon}
              resizeMode="contain"
              style={{
                width: 30,
                height: 30,
                tintColor: COLORS.royalBlue,
              }}
            />
          </TouchableOpacity>
          <TouchableOpacity
          style={{ position: "absolute", top: 5, right: 15, marginLeft:4 }}
          onPress={() => console.log("Share")}
        >
          <Image
            source={icons.share_icon}
            resizeMode="contain"
            style={{
              width: 30,
              height: 30,
              tintColor: COLORS.royalBlue,
            }}
          />
        </TouchableOpacity>
        </View>
        :
        null */}
          </View>
        ))}
      </View>
    );
  }

  function listByHeaders(selectedHeader) {
    switch (selectedHeader) {
      case 1:
        return (
          <BookCategory
            // bookList={filteredBooks}
            bookList={bookList}
            loggedUser={logUser}
            loggedUserData={userData}
            latestBooks={latestBooks}
            upcomingBooks={upcomingBooks}
            bestSellerBooks={bestSellerBooks}
            // purchasedBooks={purchasedBooks}
            //  BSFamList={BSFamList}
            searchView={searchView}
          />
        );
        break;
      case 2:
        // return <View>{renderWishlistData(wishList, filteredBooks)}</View>;
        return (
          <View>
            <Wishlist
              bookList={bookList}
              searchView={searchView}
              callback={UpdateCartCount}
            />
          </View>
        );
        break;
      case 4:
        // return (
        //   <View>{renderReadRequestData(readRequestList, filteredBooks)}</View>
        // );
        return (
          <View>
            <ReadRequest bookList={bookList} searchView={searchView} />
          </View>
        );
        break;
      case 3:
        return (
          <View>
            <BookShelfTab bookList={bookList} searchView={searchView} />
          </View>
        );
        //  return(
        //        <View>
        //          <Library bookList={bookList} />
        //        </View>
        //       );

        break;
      default:
        return (
          <BookCategory
            bookList={filteredBooks}
            latestBooks={latestBooks}
            upcomingBooks={upcomingBooks}
            bestSellerBooks={bestSellerBooks}
            // purchasedBooks={purchasedBooks}
            // BSFamList={BSFamList}
            searchView={searchView}
          />
        );
        break;
    }
  }

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          height: 50 * hm,
          justifyContent: "space-evenly",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            paddingRight: 8 * em,
          }}
        >
          <TouchableOpacity
            style={{
              marginHorizontal: SIZES.paddingLow,
              alignSelf: "center",
            }}
            onPress={() => navigation.goBack()}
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
              // marginTop: 8 * hm,
              // marginBottom: -8 * hm,
            }}
          >
            Book Store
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
                paddingLeft: SIZES.base,
                flexDirection: "row",
                // alignItems: "center",
                // justifyContent: "center",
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
            style={{ alignSelf: "center" }}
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
                // marginBottom: 1* em,
                width: 29,
                height: 29,
                backgroundColor: COLORS.black,
                tintColor: "#3933ff",
              }}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={{ alignSelf: "center" }}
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
                //  marginBottom: 2,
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
            style={{ alignSelf: "center" }}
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
                //tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (userloggedout)
    return <View style={{ flex: 1, backgroundColor: COLORS.black }}></View>;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 80 * hm, marginTop: SIZES.paddingLow }}>
        {renderTitle()}
        {/* {renderHeaders()} */}
        {bindModals()}
      </View>
      <ScrollView>
        <BookCategory
          // bookList={filteredBooks}
          bookList={bookList}
          loggedUser={logUser}
          loggedUserData={userData}
          latestBooks={latestBooks}
          upcomingBooks={upcomingBooks}
          bestSellerBooks={bestSellerBooks}
          // purchasedBooks={purchasedBooks}
          //  BSFamList={BSFamList}
          searchView={searchView}
        />
        {/* {listByHeaders(selectedHeader)} */}
        {/*   <SelectListModal
          ModalClosed={OnModalClosed}
          isVisible={childModalVisible}
          item={familyKeyValuePair}
          OnSelectionChanged={callSuitableMethod}
          currentlySelectedItem={currentlySelectedItem}
        /> */}
        {/*   <Cart
        ModalClosed={OnP_ModalClosed}
        isVisible={p_modalVisible}
        item={subs}
        OnSelectionChanged={setPurchaseData}
        currentlySelectedItem={currentlySelectedItem}
      /> */}
        {exitModalVisible ? (
          <FamilyPINModal
            onCorrectPIN={OnClickShare}
            ModalClosed={OnExitModalClosed}
            isVisible={exitModalVisible}
          />
        ) : null}
      </ScrollView>
    </View>
  );
};

export default BookStore;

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

// var [bookLocalFolder, setBookLocalFolder] = React.useState("");
// var imgDir = "book-photos/" + item.ImagePath + "/" + "COVERFRONT.jpg";
// var imageLocalPath =
//   Platform.select({ ios: "", android: "file://" }) +
//   RNBackgroundDownloader.directories.documents +
//   "/" +
//   imgDir;

// function CustomDrawerContent(props) {
//   return (
//     <DrawerContentScrollView {...props}>
//       <DrawerItemList {...props} />
//       <DrawerItem
//         label="Close drawer"
//         onPress={() => props.navigation.closeDrawer()}
//       />
//       <DrawerItem
//         label="Toggle drawer"
//         onPress={() => props.navigation.toggleDrawer()}
//       />
//     </DrawerContentScrollView>
//   );
// }

// const onChangeSearch = (retVal) => {
//   setFilterData(retVal);
// };

// const getBookstoreFamilyList = async (familyIDs, token) => {
//   try {
//     await coreService
//       .getBookstoreFamilyList(familyIDs, token)
//       .then((res) => {
//         setBSFamList(res.data);
//         //console.log("BSFamList in PH--  ", res.data[0]);
//       })
//       .catch((err) => console.log(err));
//   } catch (err) {
//     console.log("ERROR :" + err);
//   }
// };

// var isFocused=false;
// useEffect(() => {

//   return () => backHandler.remove();
// }, []);

// useEffect(() => {
//   const isFocused =navigation.addListener ("focus", () => {
//     return true
//   });

//    var ifExit = false;
// }, [navigation]);

// var disableBackButton=()=>{
//   BackHandler.exitApp();
//   return true;
// }

// To Prevent go back
// BackHandler.addEventListener('hardwareBackPress', () => true);
// navigation.goBack(null);

// function renderReadRequestData(myBooks, bookList) {
//   var books = { myBooks };
//   var allBooks = { bookList };

//   let selectedHeaders = headers.filter((a) => a.id == selectedHeader);

//   if (selectedHeaders.length > 0) {
//     books = selectedHeaders[0].Data;
//   }

//   return (
//     <ScrollView style={{ marginTop: 1 }}>
//       <View style={styles.mainView}>
//         <Text style={styles.headerText}>Incoming Requests</Text>
//       </View>
//       {inReadRequestList.length > 0 ? (
//         <View>{renderListView(inReadRequestList)}</View>
//       ) : (
//         <Text style={styles.bodyText}>No Incoming Requests</Text>
//       )}
//       {adminView ? (
//         <View>
//           <View style={styles.mainView}>
//             <Text style={styles.headerText}>Outgoing Requests</Text>
//           </View>
//           {outReadRequestList.length > 0 ? (
//             <View>{renderListView(outReadRequestList)}</View>
//           ) : (
//             <Text style={styles.bodyText}>No Outgoing Requests</Text>
//           )}
//         </View>
//       ) : null}
//     </ScrollView>
//   );
// }

// function renderWishlistData(myWishList, bookList) {
//   var books = [];
//   var wishListData = { myWishList };

//   if (selectedHeader.length > 0) {
//     wishListData = headers.filter((a) => a.id == selectedHeader)[0].Data;
//   }

//   return (
//     <ScrollView style={{ marginTop: 1 }}>
//       <View style={styles.mainView}>
//         <Text style={styles.headerText}>Incoming Requests</Text>
//       </View>
//       {inWishList.length > 0 ? (
//         <View>{renderWishlistView(inWishList)}</View>
//       ) : (
//         <Text style={styles.bodyText}>No Incoming Requests</Text>
//       )}
//       {adminView ? (
//         <View>
//           <View style={styles.mainView}>
//             <Text style={styles.headerText}>Outgoing Requests</Text>
//           </View>

//           {outWishList.length > 0 ? (
//             <View>{renderListView(outWishList)}</View>
//           ) : (
//             <Text style={styles.bodyText}>No Outgoing Requests</Text>
//           )}
//         </View>
//       ) : null}
//     </ScrollView>
//   );
// }

// SearchBar filter code
// function updateSearch(criteria) {
//   console.log("criteria--  ", criteria);
//   if (criteria) {
//     setCriteria(criteria);
//     setFilterData(
//       bookList.filter(
//         (item) =>
//           item.Name.toUpperCase().includes(criteria.toUpperCase()) ||
//           item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
//           item.Tags.toUpperCase().includes(criteria.toUpperCase())
//       )
//     );
//   } else setFilterData(bookList);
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
