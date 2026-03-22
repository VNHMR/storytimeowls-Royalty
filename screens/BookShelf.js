import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  FlatList,
  StyleSheet,
  Platform,
  ImageBackground,
} from "react-native";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import { Avatar, Badge, withBadge } from "react-native-elements";
import { BackHandler } from "react-native";
import Share from "react-native-share";
import Modal from "react-native-modal";
import _ from "underscore";
import RNFS, { exists } from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import { NavigationContainer } from "@react-navigation/native";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { showMessage } from "react-native-flash-message";
import Icon from "react-native-vector-icons/FontAwesome";

// Constants and Services
import { share_icon } from "../constants/icons";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";

// Components and Services
import Searchbar from "../components/Searchbar";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import common from "../services/common";
import FamilyPINModal from "./FamilyPINModal";

// Custom Components
import Cart from "./Cart";
import RerecordModal from "./RerecordModal";

// Configuration and Assets
import config from "../config.json";

// Constants
const imageURL = config.rapidServerPath + config.BookImagePath;

//const BookShelf = ({ route, navigation }) => {
function BookShelf({ bookList, searchView }) {
  const navigation = useNavigation();
  //  const { bookList } = route.params;
  //  const { searchView } = route.params;
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [filteredBookShelf, setFilteredBookShelf] = useState();
  const [itemIndex, setItemIndex] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  // var [menuModalVisible, setMenuModalVisible] = useState(false);
  var [exitModalVisible, setExitModalVisible] = useState(false);
  var [myFamilyBookshelf, setMyFamilyBookshelf] = useState([]);
  var [FCBookshelf, setFCBookshelf] = useState([]);
  var [myRecBooks, setMyRecBooks] = useState([]);
  var [myRecBooksFC, setMyRecBooksFC] = useState([]);
  var [familyIDs, setFamilyIDs] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  // const [bookDir, setBookDir] = React.useState("");
  var [bookPageList, setBookPages] = useState([]);
  var [cartCount, setCartCount] = useState([]);
  var [isRecorded, setIsRecorded] = useState(false);
  var [adminView, setAdminView] = useState(false);
  var [criteria, setCriteria] = useState("");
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
  const [filteredBooks, setFilterData] = useState([]);
  const [filteredFCBookshelf, setFilteredFCBookshelf] = useState([]);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [connFamily, setConnFamily] = useState([]);
  const [myFamilyName, setMyFamilyName] = useState([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { loggedUser, loggedUserData } = await fetchUserDetails(
          setLogUser,
          setUserData
        );
        await fetchDeviceResolution(setDeviceResolution);

        if (!isFocused) return;

        if (!loggedUser || !loggedUserData) {
          navigation.navigate("Login");
        } else {
          await fetchFamilyInfo(setFamilyDetails);
          const { connFamilyInfo, adminData } = await fetchAdminData(
            setAdminView,
            setConnFamily,
            loggedUserData
          );
          await handleFamilyConnections(
            connFamilyInfo,
            loggedUserData,
            loggedUser,
            setFamilyIDs,
            setMyFamilyName
          );
          //  await fetchCartData(setCartCount);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [isFocused]);

  const fetchUserDetails = async (setLogUser, setUserData) => {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    return { loggedUser, loggedUserData };
  };

  const fetchDeviceResolution = async (setDeviceResolution) => {
    console.log("FETCHING RESOLUTION FROM UI");
    const resolution = await common.getAsyncVal("RESOLUTION");
    setDeviceResolution(resolution);
  };

  const fetchFamilyInfo = async (setFamilyDetails) => {
    const familyInfo = await common.getAsyncVal("FamilyDetails");
    const childData = familyInfo.filter((obj) => obj.IsChildren === 1);
    setFamilyDetails(childData);
  };

  const fetchAdminData = async (setAdminView, setConnFamily, userData) => {
    const adminData = await common.getAsyncVal("FamilyAdminData");
    const connFamilyInfo = await common.getAsyncVal("FamilyConnections");

    //  if (userData.UserID == adminData.FamilyAdminID) {                             // ADMIN VIEW
    //  setAdminView(true);
    if (userData.FamilyID === connFamilyInfo[0].FamilyID) {
      setConnFamily(connFamilyInfo);
    } else {
      const myFamily = connFamilyInfo.filter(
        (obj) => obj.FamilyID == userData.FamilyID
      );
      const onlyFC = connFamilyInfo.filter(
        (obj) => obj.FamilyID !== userData.FamilyID
      );
      var newFamilyArr = [...myFamily, ...onlyFC];
      setConnFamily(newFamilyArr);
    }
    // }

    // OLD CODE: MADE CHANGES FOR HMR-744
    // if (userData.UserID == adminData.FamilyAdminID) {
    //   setAdminView(true);
    //   console.log("------------------------ADMIN VIEW-----------------------");
    //   const onlyFC = connFamilyInfo.filter(
    //     (obj) => obj.FamilyID !== userData.FamilyID
    //   );
    //   setConnFamily(onlyFC);
    // } else {
    //   console.log("-----------------READER ONLY VIEW------------------------");
    //   const onlyFC = connFamilyInfo.filter((obj) => obj.FamilyID);
    //   setConnFamily(onlyFC);
    // }

    return { connFamilyInfo, adminData };
  };

  const handleFamilyConnections = async (
    connFamilyInfo,
    loggedUserData,
    loggedUser,
    setFamilyIDs,
    setMyFamilyName
  ) => {
    if (connFamilyInfo.length > 0) {
      const familyIDs = connFamilyInfo
        .map(({ FamilyID }) => JSON.stringify(FamilyID))
        .join();
      var csvFamilyIDs = connFamilyInfo.map((family) => family.FamilyID);
      // console.log(familyIDs);
      // console.log(csvFamilyIDs);
      setFamilyIDs(csvFamilyIDs);
      const familyAdminData = await common.getAsyncVal("FamilyAdminData");
      setMyFamilyName(familyAdminData.FamilyName);

      await getRecordedBooksForChild(
        csvFamilyIDs,
        loggedUserData,
        loggedUser.token
      );
      await getBookshelfDataFilter(
        csvFamilyIDs,
        loggedUserData,
        loggedUser.token
      );
    } else {
      setTimeout(() => {
        common.showAlertMsg(
          "No Family Found",
          "Please create family or join other family by accepting invite.",
          "warning",
          3000
        );
        navigation.navigate("FamilyProfile", {
          userItem: loggedUserData,
          flag: "ADD",
        });
      }, 3000);
    }
  };

  // const fetchCartData = async (setCartCount) => {
  //   const cartData = await common.getAsyncVal("SubscriptionCartData");
  //   const count = cartData ? cartData.length : 0;
  //   setCartCount(count);
  // };

  const getBookshelfDataFilter = async (familyIDs, userData, token) => {
    try {
      console.log("CALLED getFamilyBookshelfSubs");
      const res = await coreService.getFamilyBookshelfSubs(familyIDs, token);
      const sortedBookList = _.sortBy(res.data, "Name");

      if (adminView) {
        //common.showAlertMsg("LOADING ADMIN VIEW", "Family Shelf", "warning", 2000);

        const bookshelfData = sortedBookList.filter((obj) =>
          obj.FamilyID.includes(userData.FamilyID)
        );
        setMyFamilyBookshelf(bookshelfData);
        setFilterData(bookshelfData);

        const sortedBSObjs = _.sortBy(bookshelfData, "BookID");
        const filterBookList = bookList.filter((bl) =>
          bookshelfData.map((fbs) => fbs.BookID).includes(bl.BookID)
        );
        const AllBookshelfData = filterBookList.map((item, i) =>
          Object.assign({}, item, sortedBSObjs[i])
        );
        setFilteredBookShelf(AllBookshelfData);

        setFCBookshelf(sortedBookList);
        setFilteredFCBookshelf(sortedBookList);

        //common.showAlertMsg("LOADED ADMIN VIEW", "Family Shelf", "warning", 2000);
      } else {
        setFCBookshelf(sortedBookList);
        setFilteredFCBookshelf(sortedBookList);
      }
    } catch (err) {
      console.error(err);
      common.callWriteLog(err, "Wishlist - getBookshelfDataFilter");
    }
  };

  const getRecordedBooksForChild = async (familyIDs, userData, token) => {
    try {
      console.log("CALLED getRecordedBooksForChild");
      await coreService
        .getRecordedBooksForChild(familyIDs, userData.UserID, token)
        .then((res) => {
          //console.log("RES #", res);
          if (adminView) {
            //common.showAlertMsg("LOADING", "Recorded Books", "warning", 2000);
            const filteredRecReq = res.data.filter(
              (obj) => obj.FamilyID == userData.FamilyID
            );
            setMyRecBooks(filteredRecReq);

            const filteredRecReqFC = res.data.filter(
              (obj) => obj.FamilyID !== userData.FamilyID
            );
            setMyRecBooksFC(filteredRecReqFC);

            common.showAlertMsg("LOADED", "Recorded Books", "warning", 2000);
          } else {
            setMyRecBooksFC(res.data);
          }
        })
        .catch((err) => {
          console.log(err);
          common.callWriteLog(err, "Wishlist - getRecordedBooksForChild1");
        });
    } catch (err) {
      console.error(err);
      common.callWriteLog(err, "Wishlist - getRecordedBooksForChild");
    }
  };

  const updateRequestStatus = async (requestID, reqStatus, reqStatusText) => {
    try {
      console.log(
        "INSIDE UPDATE STATUS  -- ",
        requestID,
        reqStatus,
        reqStatusText
      );

      if (requestID) {
        console.log("CALLED updateRequestStatus");
        const resp = await coreService.updateRequestStatus(
          logUser.token,
          requestID,
          reqStatus,
          reqStatusText
        );

        if (resp.data.isSuccess) {
          await getRecordedBooksForChild(familyIDs, userData, logUser.token);
          common.showAlertMsg(
            "Success",
            "Please go to Reading Corner for Re-recording",
            "success",
            3000
          );
        }
      }
    } catch (error) {
      console.error(error);

      if (!(error.response && error.response.status === 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response ? error.response.data.error : "Unknown error occurred",
          "warning",
          3000
        );
        common.callWriteLog(error, "Wishlist - updateRequestStatus");
      }
    }
  };

  //SearchBar filter code
  const onChangeSearch = (retVal) => {
    setFilterData(retVal);
  };

  function updateSearch(criteria) {
    const filterCriteria = criteria.toUpperCase();

    if (criteria) {
      const filteredFamilyBookshelf = myFamilyBookshelf.filter(
        (item) =>
          item.Name.toUpperCase().includes(filterCriteria) ||
          item.Category.toUpperCase().includes(filterCriteria) ||
          item.Tags.toUpperCase().includes(filterCriteria)
      );
      setFilterData(filteredFamilyBookshelf);

      const filteredFCBookshelf = FCBookshelf.filter(
        (item) =>
          item.Name.toUpperCase().includes(filterCriteria) ||
          item.Category.toUpperCase().includes(filterCriteria) ||
          item.Tags.toUpperCase().includes(filterCriteria)
      );
      setFilteredFCBookshelf(filteredFCBookshelf);
    } else {
      setFilterData(myFamilyBookshelf);
      setFilteredFCBookshelf(FCBookshelf);
    }
  }

  function OnModalClosed() {
    setModalVisible(false);
  }

  function OnClickShare() {
    console.log("OnClickShare");
    common.shareMessage();
    setExitModalVisible(false);
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  function readReqInUI(list) {
    const renderItem = ({ item }) => {
      const filterItem = myRecBooks.filter((o) => o.BookID === item.BookID);
      let avatarIDs = [];
      let requestId;

      if (filterItem.length > 0) {
        avatarIDs = filterItem[0].CreatedByID.split(",");
      }

      return (
        <View style={{ marginLeft: 16 * em }}>
          <TouchableOpacity
            style={{
              backgroundColor: COLORS.black,
            }}
            onPress={() => {
              navigation.navigate("ModeSelectionParent", {
                bookItem: bookList.find((key) => key.Name === item.Name),
                bookshelfData: filterItem[0],
                parentScreen: "Bookshelf",
                bookList,
                wishList: null,
                isPurchased: true,
                deviceResln: deviceResln,
                familyID: userData.FamilyID,
              });
            }}
          >
            <ImageBackground
              source={
                item.ImagePath
                  ? { uri: appBookPath + item.ImagePath + "/COVERFRONT.jpg" }
                  : { uri: appBookPath + "defaultBook.jpg" }
              }
              resizeMode="cover"
              style={{
                width: 180,
                height: 180,
                borderRadius: 20,
                overflow: "hidden",
              }}
            >
              <Image
                source={icons.record_icon}
                resizeMode="cover"
                style={{
                  width: 16,
                  height: 16,
                  marginBottom: 2,
                  tintColor: COLORS.black,
                  justifyContent: "flex-end",
                  alignItems: "baseline",
                  marginTop: 160,
                  marginLeft: 150,
                }}
              />
            </ImageBackground>
          </TouchableOpacity>

          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 8 * em,
              marginTop: 8 * em,
            }}
          >
            {_.filter(myRecBooks, (o) => o.BookID === item.BookID).map(
              (obj, j) =>
                obj.CreatedByID.split(", ").map((C_id, avIndex) =>
                  _.filter(familyDetails, (o) => o.MemberUserID === C_id).map(
                    (child, i) => (
                      <View key={avIndex} style={{ marginRight: 8 * em }}>
                        <TouchableOpacity
                          style={{
                            backgroundColor: COLORS.black,
                          }}
                          onPress={() => {
                            requestId = filterItem[0].RequestId.split(",");
                            setCurrentlySelectedItem(requestId);
                            setItemIndex(avIndex);
                            setModalVisible(true);
                          }}
                        >
                          <Image
                            source={
                              child.AvatarID === 1 || child.AvatarID === null
                                ? icons.child3_icon
                                : { uri: userImagePath + child.AvatarID }
                            }
                            style={{
                              width: 30,
                              height: 30,
                              backgroundColor: COLORS.black,
                              borderRadius: 30 / 2,
                            }}
                          />
                        </TouchableOpacity>
                      </View>
                    )
                  )
                )
            )}
          </View>
        </View>
      );
    };

    return (
      <View style={{ flex: 1, marginTop: SIZES.paddingLow }}>
        <FlatList
          data={list}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }

  // Extracting FamilyID values using map
  // var connfamilyIds = connFamily.map(function (obj) {
  //   return obj.FamilyID;
  // });

  function FamilyConnReq() {
    return (
      <View style={{ flex: 1 }}>
        {connFamily.map((family, index) => (
          <View key={index} style={{ flexDirection: "row" }}>
            <View key={index} style={{ alignItems: "center", width: 150 * em }}>
              <Text style={styles.familyName}>{family.FamilyName}</Text>
              <Image
                source={
                  family.FamilyAvatarID
                    ? { uri: userImagePath + family.FamilyAvatarID }
                    : icons.user_icon
                }
                style={styles.avatar}
              />
            </View>
            <ScrollView horizontal={true} style={styles.scrollView}>
              {filteredFCBookshelf
                .filter((item) => item.FamilyID.includes(family.FamilyID))
                .map((book, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.bookContainer}
                    onPress={() => handleBookSelection(book, family.FamilyID)}
                  >
                    <ImageBackground
                      source={
                        book.ImagePath
                          ? {
                              uri:
                                appBookPath +
                                book.ImagePath +
                                "/COVERFRONT.jpg",
                            }
                          : { uri: appBookPath + "defaultBook.jpg" }
                      }
                      resizeMode="cover"
                      style={styles.bookImage}
                    >
                      <Image
                        source={icons.record_icon}
                        style={styles.recordIcon}
                      />
                    </ImageBackground>
                    <View style={styles.childrenAvatarContainer}>
                      {/* Children's Avatar Code */}
                      {_.filter(
                        myRecBooksFC,
                        (o) =>
                          o.BookID === book.BookID &&
                          o.FamilyID == family.FamilyID
                      ).map((obj, j) =>
                        obj.REQUESTOR_AvatarID.split(",").map(
                          (avt, avtIndex) => (
                            <TouchableOpacity
                              style={{
                                marginRight: 4 * em,
                                paddingBottom: 4 * em,
                              }}
                              key={avtIndex}
                              onPress={() =>
                                handleAvatarSelection(obj, avtIndex)
                              }
                            >
                              <Image
                                source={
                                  avt == 1 || avt == null
                                    ? icons.child3_icon
                                    : { uri: userImagePath + avt.trim() }
                                }
                                style={styles.avatarImage}
                              />
                            </TouchableOpacity>
                          )
                        )
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        ))}
      </View>
    );
  }

  function handleBookSelection(book, familyID) {
    const filterItemFC = myRecBooksFC.filter(
      (omg) => omg.BookID === book.BookID
    );
    navigation.navigate("ModeSelectionParent", {
      bookItem: bookList.find((key) => key.Name === book.Name),
      parentScreen: "Bookshelf",
      bookList,
      wishList: null,
      isPurchased: true,
      deviceResln: deviceResln,
      familyID: familyID,
    });
  }

  function handleAvatarSelection(recBook, index) {
    const requestId = recBook.RequestId.split(",");
    setCurrentlySelectedItem(requestId);
    setItemIndex(index);
    setModalVisible(true);
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ flex: 1 }}>
        {searchView && (
          <Searchbar
            value={filteredBooks}
            updateSearch={updateSearch}
            onChangeText={onChangeSearch}
            style={styles.searchBar}
          />
        )}

        {adminView && (
          <View>
            <View style={styles.mainView}>
              <Text style={styles.headerText}>{myFamilyName} BookShelf</Text>
            </View>
            <View style={styles.sectionContainer}>
              <View style={styles.innerContainer}>
                {readReqInUI(filteredBooks)}
              </View>
            </View>
          </View>
        )}

        <View>
          <View style={styles.mainView}>
            <Text style={styles.headerText}>Family Connection</Text>
          </View>
          <View style={styles.innerContainer}>{FamilyConnReq()}</View>
        </View>

        <RerecordModal
          ModalClosed={OnModalClosed}
          isVisible={modalVisible}
          itemIndex={itemIndex}
          OnSelectionChanged={updateRequestStatus}
          currentlySelectedItem={currentlySelectedItem}
        />
      </View>
      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={OnClickShare}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
    </View>
  );
}
export default BookShelf;

const styles = StyleSheet.create({
  familyName: {
    ...FONTS.h2_1,
    color: COLORS.lightGray4,
    fontWeight: "bold",
    textAlign: "center",
    width: 150 * em,
    paddingHorizontal: 8 * em,
    marginBottom: 8 * em,
  },
  avatar: {
    width: 90 * em,
    height: 90 * em,
    borderRadius: (90 * em) / 2,
  },
  scrollView: {
    flexDirection: "row",
  },
  bookContainer: {
    margin: 24 * hm,
    alignItems: "flex-start",
  },
  bookImage: {
    width: 120,
    height: 120,
    borderRadius: 20,
    overflow: "hidden",
  },
  recordIcon: {
    width: 16,
    height: 16,
    marginBottom: 2,
    tintColor: COLORS.black,
    justifyContent: "flex-end",
    alignItems: "baseline",
    marginTop: 100,
    marginLeft: 95,
  },
  childrenAvatarContainer: {
    flexDirection: "row",
    marginHorizontal: 8 * em,
    marginTop: 8 * em,
  },
  avatarButton: {
    marginRight: 6 * em,
    backgroundColor: COLORS.black,
  },
  avatarImage: {
    width: 20,
    height: 20,
    borderRadius: 20 / 2,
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
  sectionContainer: {
    marginVertical: 16 * hm,
  },
  innerContainer: {
    marginHorizontal: 8 * hm,
  },
  searchBar: {
    marginVertical: 10 * hm,
    marginLeft: 17 * em,
    //  marginBottom: 35 * hm,
    width: SIZES.width,
    alignSelf: "flex-start",
  },
});

// function bindModals() {
//   // Single method for Both Child and Menu modals
//   var pic = null,
//     userPhoto;
//   if (userData) {
//     if (userData.AvatarID != 1 && userData.AvatarID != null) {
//       pic = userImagePath + userData.AvatarID;
//       userPhoto = { uri: pic };
//     } else {
//       userPhoto = icons.user_icon;
//     }
//   }

//   return (
//     <>
//       <Modal
//         isVisible={childModalVisible}
//         // deviceWidth={(SIZES.width)/4}
//         // deviceHeight={SIZES.height}
//         onSwipeComplete={() => setChildModalVisible(false)}
//         swipeDirection="right"
//         onBackdropPress={() => setChildModalVisible(false)}
//         animationIn="slideInRight"
//         animationOut="slideOutRight"
//         // customBackdrop={<View style={{ flex: 1 }} />}
//         // animationInTiming ="500"
//         // animationOutTiming ="500"
//         // onRequestClose={() => {
//         //   setChildModalVisible(!childModalVisible);
//         // }}
//         style={{
//           // ...Platform.select({
//           //   ios: { zIndex: 480 },
//           //   android: { elevation: 400 },
//           // }),
//           marginTop: 0,
//           marginRight: 0,
//           marginBottom: 0,
//           color: "white",
//           // backgroundColor:"gray",
//           //left : SIZES.width - 30 * em,
//           // height: SIZES.height / 2,
//           borderColor: "white",
//           border: "2px",
//           // width:SIZES.width/2
//         }}
//         // animationType="fade"
//         // transparent={true}
//         // supportedOrientations={["portrait", "landscape"]}
//       >
//         <View style={styles.rightMenuView}>
//           <ScrollView style={styles.modalView}>
//             {childItems.map((item, index) => (
//               <TouchableOpacity
//                 key={index}
//                 onPress={() => {
//                   setChildModalVisible(false);
//                   //console.log("SELECTED MODAL ITEM--  ", item)
//                   if (adminView) {
//                     navigation.navigate("ChildrenHome", {
//                       childData: item, //,
//                       //AvatarID: item.AvatarID,
//                     });
//                     setSearchView(false);
//                   }
//                 }}
//               >
//                 <View
//                   style={{
//                     display: "flex",
//                     flexWrap: "wrap",
//                     flexDirection: "column",
//                     // width: SIZES.width / 3,
//                   }}
//                 >
//                   <View
//                     key={item.MemberUserID}
//                     style={[
//                       styles.modalItem,
//                       // { backgroundColor: COLORS.primary },
//                     ]}
//                   >
//                     <Image
//                       source={
//                         item.AvatarID == null || item.AvatarID == "1"
//                           ? icons.child3_icon
//                           : { uri: userImagePath + item.AvatarID }
//                       }
//                       style={{
//                         marginLeft: 4 * em,
//                         marginTop: 0 * hm,
//                         width: 45 * em,
//                         height: 45 * em,
//                         // backgroundColor: COLORS.white,
//                         borderRadius: (45 * em) / 2,
//                       }}
//                     />
//                     <Text
//                       style={[styles.modalText]}
//                       numberOfLines={1}
//                       ellipsizeMode="tail"
//                     >
//                       {item.NickName}
//                     </Text>
//                   </View>
//                 </View>
//               </TouchableOpacity>
//             ))}
//             <View style={{ marginBottom: 24 }}></View>
//           </ScrollView>
//         </View>
//       </Modal>

//       <Modal
//         isVisible={menuModalVisible}
//         // deviceWidth={(SIZES.width)/4}
//         // deviceHeight={SIZES.height}
//         onSwipeComplete={() => setMenuModalVisible(false)}
//         swipeDirection="right"
//         onBackdropPress={() => setMenuModalVisible(false)}
//         animationIn="slideInRight"
//         animationOut="slideOutRight"
//         // customBackdrop={<View style={{ flex: 1 }} />}
//         // animationInTiming ="500"
//         // animationOutTiming ="500"
//         // onRequestClose={() => {
//         //   setChildModalVisible(!childModalVisible);
//         // }}
//         style={{
//           // ...Platform.select({
//           //   ios: { zIndex: 480 },
//           //   android: { elevation: 400 },
//           // }),
//           marginTop: 0,
//           marginRight: 0,
//           marginBottom: 0,
//           color: "white",
//           // backgroundColor:"gray",
//           //left : SIZES.width - 30 * em,
//           // height: SIZES.height / 2,
//           borderColor: "white",
//           border: "2px",
//           // width:SIZES.width/2
//         }}
//         // animationType="fade"
//         // transparent={true}
//         // supportedOrientations={["portrait", "landscape"]}
//       >
//         <View style={styles.rightMenuView}>
//           <ScrollView style={styles.modalView}>
//             <TouchableOpacity
//               onPress={() => {
//                 setMenuModalVisible(false);
//                 //setSearchView(false);
//               }}
//             >
//               <View
//                 style={[
//                   styles.modalItem,
//                   {
//                     display: "flex",
//                     flexWrap: "wrap",
//                     flexDirection: "column",
//                     backgroundColor: COLORS.black,
//                     height: 50 * hm,
//                   },
//                 ]}
//               ></View>
//             </TouchableOpacity>

//             <TouchableOpacity
//               onPress={() => {
//                 setMenuModalVisible(false);
//                 navigation.navigate("FamilyDetails");
//                 //setSearchView(false);
//               }}
//             >
//               <View
//                 style={{
//                   display: "flex",
//                   flexWrap: "wrap",
//                   flexDirection: "column",
//                   // width: SIZES.width / 3,
//                 }}
//               >
//                 <View style={[styles.modalItem]}>
//                   <Image
//                     source={icons.my_family_icon}
//                     style={{
//                       marginLeft: 4 * em,
//                       width: 43 * em,
//                       height: 43 * em,
//                       backgroundColor: COLORS.white,
//                       borderRadius: (43 * em) / 2,
//                       // tintColor: COLORS.white,
//                     }}
//                   />
//                   <Text
//                     style={[styles.modalText]}
//                     numberOfLines={1}
//                     ellipsizeMode="tail"
//                   >
//                     Family Details
//                   </Text>
//                 </View>
//               </View>
//             </TouchableOpacity>

//             <TouchableOpacity
//               onPress={() => {
//                 setMenuModalVisible(false);
//                 navigation.navigate("Settings", {
//                   AvatarID: userData.AvatarID,
//                 });
//                 setSearchView(false);
//               }}
//             >
//               <View
//                 style={{
//                   display: "flex",
//                   flexWrap: "wrap",
//                   flexDirection: "column",
//                   // width: SIZES.width / 3,
//                 }}
//               >
//                 <View style={[styles.modalItem]}>
//                   <Image
//                     source={userPhoto}
//                     style={{
//                       marginLeft: 4 * em,
//                       width: 43 * em,
//                       height: 43 * em,
//                       backgroundColor: "#0600d7", //COLORS.royalBlue,
//                       borderRadius: (43 * em) / 2,
//                     }}
//                   />
//                   <Text
//                     style={[styles.modalText]}
//                     numberOfLines={1}
//                     ellipsizeMode="tail"
//                   >
//                     My Details
//                   </Text>
//                 </View>
//               </View>
//             </TouchableOpacity>
//             <TouchableOpacity
//               onPress={() => {
//                 refreshBookData();
//                 setMenuModalVisible(false);
//               }}
//             >
//               <View
//                 style={{
//                   display: "flex",
//                   flexWrap: "wrap",
//                   flexDirection: "column",
//                   // width: SIZES.width / 3,
//                 }}
//               >
//                 <View style={[styles.modalItem]}>
//                   <Image
//                     source={icons.refresh_icon}
//                     style={{
//                       margin: 5 * em,
//                       paddingLeft: 15 * em,
//                       marginLeft: 7 * em,
//                       width: 27 * em,
//                       height: 27 * em,
//                       // backgroundColor: COLORS.white,
//                       // borderRadius: 43 / 2,
//                       tintColor: COLORS.white,
//                     }}
//                   />
//                   <Text
//                     style={[styles.modalText]}
//                     numberOfLines={1}
//                     ellipsizeMode="tail"
//                   >
//                     Sync Books
//                   </Text>
//                 </View>
//               </View>
//             </TouchableOpacity>
//             <TouchableOpacity
//               onPress={() => {
//                 // common.shareMessage();
//                 setMenuModalVisible(false);
//                 setExitModalVisible(true);
//               }}
//             >
//               <View
//                 style={{
//                   display: "flex",
//                   flexWrap: "wrap",
//                   flexDirection: "column",
//                   // width: SIZES.width / 3,
//                 }}
//               >
//                 <View style={[styles.modalItem]}>
//                   <Image
//                     source={icons.share_icon}
//                     style={{
//                       margin: 5 * em,
//                       paddingLeft: 15 * em,
//                       marginLeft: 7 * em,
//                       width: 27 * em,
//                       height: 27 * em,
//                       // backgroundColor: COLORS.white,
//                       // borderRadius: 43 / 2,
//                       tintColor: COLORS.white,
//                     }}
//                   />
//                   <Text
//                     style={[styles.modalText]}
//                     numberOfLines={1}
//                     ellipsizeMode="tail"
//                   >
//                     Share
//                   </Text>
//                 </View>
//               </View>
//             </TouchableOpacity>

//             <TouchableOpacity
//               onPress={() => {
//                 setMenuModalVisible(false);
//                 logoutAlert();
//               }}
//             >
//               <View
//                 style={{
//                   display: "flex",
//                   flexWrap: "wrap",
//                   flexDirection: "column",
//                   // width: SIZES.width / 3,
//                 }}
//               >
//                 <View style={[styles.modalItem]}>
//                   <Image
//                     source={icons.shutdown_icon}
//                     style={{
//                       margin: 4 * em,
//                       width: 37 * em,
//                       height: 37 * em,
//                       marginLeft: 7 * em,
//                       borderRadius: 41 / 2,
//                       tintColor: COLORS.white,
//                     }}
//                   />
//                   <Text
//                     style={[styles.modalText]}
//                     numberOfLines={1}
//                     ellipsizeMode="tail"
//                   >
//                     Log Out
//                   </Text>
//                 </View>
//               </View>
//             </TouchableOpacity>

//             <View style={{ marginBottom: 24 }}></View>
//           </ScrollView>
//         </View>
//       </Modal>
//     </>
//   );
// }

// function renderTitle() {
//   return (
//     <View
//       style={{
//         flex: 1,
//         // paddingHorizontal: SIZES.padding,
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
//             marginTop: -8 * hm,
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
//             // marginTop: 8 * hm,
//           }}
//         >
//           Book Shelf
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
//           //style={{ alignSelf: "flex-end" }}
//           onPress={() => {
//             // setSearchView(!searchView);
//             console.log("SearchView- ", searchView);
//             // navigation.navigate("Search");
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
//             // common.showAlertMsg(
//             //   "Sorry!!!",
//             //   "Cart is Under-Construction...  ;-)",
//             //   "info",
//             //   3000
//             // );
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
