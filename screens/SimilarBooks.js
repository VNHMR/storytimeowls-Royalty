import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
} from "react-native";
import Modal from "react-native-modal";
import { FONTS, COLORS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import coreService from "../services/coreService";
import { Button } from "react-native-share";
import common from "../services/common";
import config from "../config.json";
import _ from "underscore";
import RNFS from "react-native-fs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import SubscriptionModal from "./subscriptionModal";

var bookLocalPath, token;
const imageURL = config.rapidServerPath + config.BookImagePath;
const userImagePath = config.rapidServerPath + config.UserImagePath;

const SimilarBooks = ({ route, navigation }) => {
  var { bookItem } = route.params;
  var { mode } = route.params;
  var { childItem } = route.params;
  var { familyID } = route.params;
  var { reqDetail } = route.params;
  var { reqItem } = route.params;
  var { bookPages } = route.params;
  var { isPurchased_Param } = route.params;
  var { recordFromName } = route.params;
  var { recordToName } = route.params;
  var { bookshelfData_Param } = route.params;
  var { parentScreen } = route.params;

  var [loggedUser, setloggedUser] = useState();
  var [userData, setUserData] = useState([]);
  var [filteredBooks, setFilterData] = useState();
  var [bookList, setBookList] = useState([]);
  var [existedChild, setExistedChild] = useState();
  var [cartItems, setCartItems] = useState([]);
  var [recorders, setRecorders] = useState([]);
  var [BSFamList, setBSFamList] = useState([]);
  var [helpText, setHelpText] = React.useState(["Loading data..."]);
  var [isPurchased, setIsPurchased] = React.useState(isPurchased_Param);
  var [bookshelfData, setBookshelfData] = React.useState([]);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [connFamily, setConnFamily] = React.useState([]);
  var [familyIDs, setFamilyIDs] = React.useState([]);
  var [filteredFamilyArray, setFilteredFamilyArray] = React.useState([]);
  const [subsPlans, setSubsPlans] = useState([]);
  const [readerModalVisible, setReaderModalVisible] = useState(false);
  const [subsModalVisible, setSubsModalVisible] = useState(false);
  var [selectedFamilyID, setSelectedFamilyID] = useState([]);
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

  useEffect(() => {
    async function fetchData() {
      var user = await common.getAsyncVal("LoggedUser");
      setloggedUser(user);
      var logUserData = await common.getAsyncVal("LoggedUserData");
      setUserData(logUserData);
      setHelpText("Loading data...");
      coreService.getAllBooks().then((res) => {
        setBookList(res);
        var relatedBooks = res.filter(
          (obj) =>
            obj.BookID != bookItem.BookID &&
            (obj.Author == bookItem.Author ||
              obj.Category == bookItem.Category ||
              obj.Tags == bookItem.Tags)
        );
        setFilterData(relatedBooks);
      });
      existedChild = await common.getAsyncVal("Loggedchild");
      setExistedChild(existedChild);
      var nonSubscribedFam = await common.getAsyncVal("NotSubscribedFamilies");
      if (nonSubscribedFam.length <= 0) {
        // setHelpText("Yay! All your connected families have this book.");
        setHelpText("Yay! you have this book."); // Added fix for IAP
      } else {
        const famIDs = nonSubscribedFam.map(({ FamilyID }) => FamilyID);
        filteredFamilyArray = famIDs;
        setFilteredFamilyArray(famIDs);

        await getSubsPlans();
      }
      // CODE FOR BUY FOR SECTION
      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
      if (connFamilyInfo.length > 0) {
        setConnFamily(connFamilyInfo);
        const famIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
        familyIDs = famIDs;
        setFamilyIDs(famIDs);
        // var csvFamilyIDs = familyIDs
        //   .map(function (d) {
        //     return JSON.stringify(d);
        //   })
        //   .join()
        //   .trim();

        //  await getBookstoreFamilyList(csvFamilyIDs, user.token, logUserData);
        // await setupBuyForData();
      } else {
        setHelpText("Please setup your own family...");
      }
    }
    fetchData();
  }, []);

  const getSubsPlans = async () => {
    try {
      await coreService.GetSubscriptions().then((resp) => {
        setSubsPlans(resp);
      });
    } catch (error) {
      console.log("ERROR in GetSubscriptions- ", error);
    }
  };

  const getBookstoreFamilyList = async (familyIDs, token, logUserData) => {
    try {
      await coreService
        .getBookstoreFamilyList(familyIDs, token)
        .then(async (res) => {
          setBSFamList(res.data);
          //  common.setAsyncVal("BookShelfFamilyList", res.data);
          //  console.log("BSFamList--  ", res.data);

          // var bookShelfData = res.data.find((o) => o.BookID == bookItem.BookID);
          // bookshelfData = bookShelfData;
          // setBookshelfData(bookShelfData);
          await setupBuyForData(res.data, bookItem.BookID, logUserData);
        })

        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const setupBuyForData = async (BSFamList, bookID, userData) => {
    var bookShelfData = BSFamList.find(
      (o) => o.BookID == bookID //bookItem.BookID
    );
    bookshelfData = bookShelfData;
    setBookshelfData(bookShelfData);

    if (bookShelfData) {
      const purchasedFam = bookShelfData.FamilyID.split(", ");
      const desiredFamily = purchasedFam.map((str) => {
        return Number(str);
      });
      isPurchased = desiredFamily.includes(userData.FamilyID);
      setIsPurchased(desiredFamily.includes(userData.FamilyID));
      var famArr = familyIDs.filter((value) => !desiredFamily.includes(value));

      if (famArr.length <= 0) {
        // setHelpText("Yay! All your connected families have this book.");
        setHelpText("Yay! you have this book."); // Added fix for IAP
      }

      filteredFamilyArray = famArr;
      setFilteredFamilyArray(famArr);
    }
    console.log("Fam Arr- ", famArr);
  };

  function getImage(parentScreen, childItem) {
    var image = "",
      name = "";
    if (childItem || parentScreen == "Bookshelf") {
      image = icons.book_shelf_icon1;
      name = "Bookshelf";
    } else if (parentScreen == "Wishlist") {
      image = icons.wishlist_icon;
      name = "Wishlist";
    } else if (parentScreen == "Bookstore") {
      image = icons.bookstore_icon;
      name = "Bookstore";
    } else if (parentScreen == "ReadRequest") {
      image = icons.record_icon1;
      name = "ReadRequest";
    } else {
      image = icons.home_icon;
      name = "Home";
    }
    return [image, name];
  }

  function renderRelatedBooks(myBooks) {
    const renderItem = ({ item, index }) => {
      var imgDir = "book-photos/" + item.ImagePath + "/" + "COVERFRONT.jpg";
      var imageLocalPath =
        "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir;

      return (
        <View style={{ marginLeft: 8 }}>
          {/* Book Cover */}
          {/* <Text style={{...FONTS.h3, color: COLORS.white}}>{imageURL + item.bookCover}</Text> */}
          <TouchableOpacity
            style={
              {
                //padding: 2*em,
              }
            }
            onPress={async () => {
              await setupBuyForData(BSFamList, item.BookID, userData);
              navigation.navigate("BookDetail", {
                bookItem: item,
                bookList,
                mode: "READ",
                wishList: null,
                FamilyID: userData.FamilyID,
                parentScreen: "SimilarBooks",
                bookshelfData: bookshelfData,
                // isPurchased: isPurchased
              });
            }}
          >
            <Image
              // source={{ uri: imageURL + item.ImagePath }}
              source={{ uri: imageLocalPath }}
              resizeMode="cover"
              style={{
                marginLeft: SIZES.paddingLow,
                width: 150 * em,
                height: 150 * em,
                borderRadius: 20,
              }}
            />
          </TouchableOpacity>
        </View>
      );
    };

    return (
      <View style={{ flex: 1, flexGrow: 1 }}>
        {/* Books */}
        <View
          style={{
            flex: 1,
            marginTop: SIZES.padding,
            marginBottom: -SIZES.paddingLow,
          }}
        >
          <FlatList
            removeClippedSubviews={true}
            data={myBooks}
            renderItem={renderItem}
            keyExtractor={(item) => `${item.BookID}`}
            horizontal
            showsHorizontalScrollIndicator={true}
            persistentScrollbar={true}
          />
        </View>
      </View>
    );
  }

  function renderParentIcon() {
    let parentBtn = getImage(parentScreen, childItem);
    return (
      <View>
        <TouchableOpacity
          style={{ marginTop: 20 * em, alignItems: "center" }}
          onPress={() => {
            if (childItem) {
              navigation.navigate("BookShelfChild", { childData: childItem });
            } else if (parentScreen == "Bookshelf") {
              navigation.navigate("BookShelfParent", {
                bookList: { bookList },
              });
              // navigation.navigate(loggedUser ? "ParentHome" : "Home");
            } else if (parentScreen == "Wishlist") {
              navigation.navigate("WishListParent", { bookList: { bookList } });
            } else if (parentScreen == "Bookstore") {
              navigation.navigate("BookStore");
            } else if (parentScreen == "ReadRequest") {
              navigation.navigate("ReadRequestParent", {
                bookList: { bookList },
              });
            } else {
              navigation.navigate("ParentHome");
            }
          }}
        >
          <Image
            style={[
              styles.button,
              { backgroundColor: COLORS.white, borderRadius: (60 * em) / 2 },
            ]}
            source={parentBtn[0]}
          />
          <Text
            style={{
              ...FONTS.body3,
              color: COLORS.white,
            }}
          >
            {parentBtn[1]}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderButtons() {
    return (
      <View style={styles.btnContainer}>
        <TouchableOpacity
          style={{ alignItems: "center" }}
          onPress={() => {
            navigation.navigate("BookContent", {
              bookItem: bookItem,
              bookPages: bookPages,
              childItem: childItem,
              recordFromName: recordFromName,
              recordToName: recordToName,
              recFlag: recordToName ? true : false,
              mode: mode,
              isPurchased: isPurchased,
              familyID: familyID,
              reqDetail: reqDetail,
              reqItem: reqItem,
              parentScreen: parentScreen,
            });
          }}
        >
          <Image
            style={[
              styles.button,
              { backgroundColor: COLORS.white, borderRadius: (60 * em) / 2 },
            ]}
            source={icons.reread_icon}
          />
          <Text
            style={{
              ...FONTS.body3,
              color: COLORS.white,
            }}
          >
            Read Again
          </Text>
        </TouchableOpacity>
        {renderParentIcon()}
        {/* {!existedChild ?
        <TouchableOpacity
        style={{ marginTop: 20 * em, alignItems: "center" }}
        onPress={() => {
         // navigation.navigate("Cart", {token : loggedUser.token, currentlySelectedItem : bookItem });
        }}
       >
        <Image style={styles.button} source={icons.cart_icon} />
        <Text
          style={{
            ...FONTS.body3,
            color: COLORS.white,
          }}
        >
          Cart
        </Text>
      </TouchableOpacity>
      :
      <></>
  } */}
      </View>
    );
  }

  function showBuyFor() {
    return (
      <View>
        {bookshelfData ? (
          filteredFamilyArray.length > 0 ? (
            <View
              style={[
                // styles.containerCol,
                {
                  width: W,
                  height: 220 * hm,
                  marginTop: 40 * hm,
                  // backgroundColor:COLORS.primary,
                  marginBottom: 8 * hm,
                  alignSelf: "baseline",
                },
              ]}
            >
              {renderBuyForSection(filteredFamilyArray)}
              {/* {bindModals()} */}
            </View>
          ) : (
            <Text
              style={{
                ...FONTS.body2,
                color: COLORS.white,
                marginLeft: 40 * em,
                marginTop: 50 * em,
              }}
            >
              {/* Yay! All your connected families have this book. */}
              {helpText}
            </Text>
          )
        ) : (
          <View
            style={[
              // styles.containerCol,
              {
                width: W,
                height: 220 * hm,
                marginTop: 40 * hm,
                // backgroundColor:COLORS.primary,
                marginBottom: 8 * hm,
                alignSelf: "baseline",
              },
            ]}
          >
            {renderBuyForSection(familyIDs)}
            {/* {bindModals()} */}
          </View>
        )}
      </View>
    );
  }

  function renderBuyForSection(familyIDArray) {
    const renderItem = ({ item, index }) => {
      return (
        <View style={{ marginLeft: 8 * em }} key={index}>
          {_.filter(connFamily, (o) => o.FamilyID === item).map((obj, j) => (
            <TouchableOpacity
              key={j}
              style={
                {
                  //padding: 2*em,
                }
              }
              onPress={() => {
                setSelectedFamilyID(item);
                navigation.navigate("ProductScreen", {
                  familyID: item,
                }); // Added as HMR-799 fix
                // setSubsModalVisible(true);
                // checkAndAddToCart(obj);
              }}
            >
              <Image
                source={
                  obj.FamilyAvatarID == null || obj.FamilyAvatarID == "1"
                    ? icons.family_icon
                    : { uri: userImagePath + obj.FamilyAvatarID }
                }
                // resizeMode="cover"

                style={{
                  marginLeft: SIZES.paddingLow,
                  width: 60,
                  height: 60,
                  // backgroundColor: COLORS.royalBlue,
                  borderRadius: 60 / 2,
                }}
              />
            </TouchableOpacity>
          ))}
        </View>
      );
    };
    return (
      <View style={{ flex: 1 }}>
        <Text
          style={{
            ...FONTS.h2,
            color: COLORS.white,
            marginBottom: 5 * hm,
            // marginTop: SIZES.padding,
            marginLeft: SIZES.padding2,
          }}
        >
          Subscribe For...
        </Text>

        {/* CART ICON AND BUY FOR LIST */}
        <View style={{ flex: 1, flexDirection: "row" }}>
          <FlatList
            removeClippedSubviews={true}
            style={{ marginBottom: 33 * hm }}
            data={familyIDArray}
            renderItem={renderItem}
            keyExtractor={(item) => `${item}`}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
          <TouchableOpacity
            style={{
              // marginLeft: SIZES.base,
              marginRight: SIZES.base,
              backgroundColor: COLORS.black,
              // alignSelf: "flex-end",
            }}
            onPress={() => {
              navigation.navigate("SubscriptionCart", {
                token: userData.token,
                currentlySelectedItem: bookItem,
              });
            }}
          >
            <Image
              source={icons.cart_icon}
              resizeMode="cover"
              style={{
                width: 47,
                height: 47,
                marginBottom: 33 * hm,
                marginLeft: SIZES.padding,
                // backgroundColor: COLORS.black,
                // tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <Text
        style={{
          ...FONTS.h2,
          color: COLORS.white,
          marginLeft: 16,
          marginTop: 16,
        }}
      >
        Similar Books
      </Text>
      <View style={{ flex: 1, backgroundColor: COLORS.black }}>
        <View style={{ flexDirection: "row" }}>
          {renderRelatedBooks(filteredBooks)}
          {renderButtons()}
          {/*         {reqItem && reqItem.CreatedForID.length > 1 ? bindModals() : null} */}
        </View>
        <View>{showBuyFor()}</View>
      </View>
    </View>
  );
};

export default SimilarBooks;
const styles = StyleSheet.create({
  btnContainer: {
    alignSelf: "flex-start",
    justifyContent: "space-evenly",
  },
  button: {
    width: 60 * em,
    height: 60 * em,
  },
  containerCol: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    marginHorizontal: 8 * em,
  },
  //  // MODAL STYLE
  //  modalText: {
  //   alignSelf: "center",
  //   paddingRight: 4 * em,
  //   paddingVertical: 2 * hm,
  //   fontWeight: "bold",
  //   fontSize: 17,
  //   color: COLORS.white,
  //   margin: 4 * em,
  //   textTransform: "capitalize",
  // },
  // modalItem: {
  //   width: 220 * em,
  //   backgroundColor: "#0600d7", //#3933ff - Another color choice we have
  //   display: "flex",
  //   flexWrap: "wrap",
  //   flexDirection: "row",
  //   justifyContent: "space-between",
  //   padding: 4 * em,
  //   marginVertical: 4 * hm,
  //   marginRight: 8 * em,
  //   borderBottomWidth: 1 * em,
  //   borderRadius: 8 * em,
  //   height: 110 * hm,
  // },
  // centeredView: {
  //   flex: 1,
  //   justifyContent: "flex-start",
  //   alignSelf: "center",
  //   alignItems: "center",
  //   marginTop: SIZES.radiusLow,
  //   marginEnd: SIZES.padding3,
  // },
  // rightMenuView: {
  //   flex: 1,
  //   justifyContent: "flex-end",
  //   alignSelf: "flex-end",
  //   alignItems: "center",
  //   marginTop: 0,
  //   marginEnd: 0,
  // },
  // modalView: {
  //   marginTop: 0,
  //   marginBottom: 0,
  //   marginLeft: 0,
  //   marginRight: 11,
  //   backgroundColor: COLORS.black,
  //   borderRadius: 0,
  //   paddingRight: 11,
  //   paddingLeft: 11,
  //   paddingTop: 11,
  //   paddingBottom: 11,

  //   // alignItems: "center",
  //   shadowColor: "#000",
  //   shadowOffset: {
  //     width: 0,
  //     height: 2,
  //   },
  //   shadowOpacity: 0.025,
  //   shadowRadius: 2,
  //   elevation: 2,
  // },
});

// CODE FOR SUBSCRIPTIONs MODAL : FIXFOR HMR-799
// async function checkAndAddToCart(selectedFamily) {
//   var ocd = await common.getAsyncVal("CartData");
//   var oldCartData = ocd ? ocd : [];
//   const found =
//     oldCartData.length > 0
//       ? oldCartData.some(
//           (obj) =>
//             obj.BookID === bookItem.BookID &&
//             obj.FamilyID === selectedFamily.FamilyID
//         )
//       : false;
//   console.log(" ITEM Found- ", found);
//   if (found) {
//     common.showAlertMsg(
//       "info",
//       "Item already added to cart",
//       "warning",
//       3000
//     );
//   } else {
//     // await getWishlist(selectedFamily.FamilyID, userData.token);
//     var assembleData = { ...bookItem, ...selectedFamily };
//     cartItems = [...oldCartData, assembleData];
//     common.setAsyncVal("CartData", cartItems);
//     common.showAlertMsg("Info", "Item added to cart", "info", 3000);
//   }
// }

// const closeModal = () => {
//   setSubsModalVisible(false);
// };

// function bindModals() {
//   return (
//     <Modal
//       isVisible={subsModalVisible}
//       onSwipeComplete={() => setSubsModalVisible(false)}
//       swipeDirection="right"
//       onBackdropPress={() => setSubsModalVisible(false)}
//       animationIn="slideInRight"
//       animationOut="slideOutRight"
//       style={{
//         marginTop: 0,
//         marginRight: 0,
//         marginBottom: 0,
//         color: "white",
//         borderColor: "white",
//         border: "2px",
//       }}
//     >
//       <SubscriptionModal
//         plans={subsPlans}
//         isVisible={subsModalVisible}
//         closeModal={closeModal}
//         familyID={selectedFamilyID}
//       />
//     </Modal>
//   );
// }

// CODE FOR READER LIST MODAL (USEEFFECT) FOR HMR-171
// const familyinfo = await common.getAsyncVal("FamilyDetails");
// setFamilyDetails(familyinfo);
// console.log("reqItem - ", reqItem);
// if (reqItem && reqItem.CreatedForID.length > 1) {
//   var recorders = reqItem.CreatedForID.split(",");
//   console.log("Recorders---  ", recorders);
//   setRecorders(recorders);
// }
// else{
// //  var recorders = reqItem.CreatedForID
//   console.log("Recorders---  ", reqItem.CreatedForID);
//   setRecorders(reqItem.CreatedForID);
// }

// CODE FOR READER LIST FOR HMR-171

// var processPercent = 0;
// const downloadBundle = async (item, fromName, toName) => {
//   console.log("INSIDE DOWNLOAD BUNDLE-  ", item);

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
//   console.log("FILE ON SERVER-  ",downloadFilePath);
//   var task = RNBackgroundDownloader.download({
//     id: String(item.RequestId),
//     url: bundleDownloadURL,
//     headers: {
//       Apikey: "XYZ",
//       Authorization: loggedUser ? loggedUser.token : "",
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

// function bindModals() {
//   return (
//     <>
//       <Modal
//         isVisible={readerModalVisible}
//         // deviceWidth={(SIZES.width)/4}
//         // deviceHeight={SIZES.height}
//         onSwipeComplete={() => setReaderModalVisible(false)}
//         swipeDirection="right"
//         onBackdropPress={() => setReaderModalVisible(false)}
//         animationIn="slideInRight"
//         animationOut="slideOutRight"
//         // customBackdrop={<View style={{ flex: 1 }} />}
//         // animationInTiming ="500"
//         // animationOutTiming ="500"
//         // onRequestClose={() => {
//         //   setReaderModalVisible(!readerModalVisible);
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
//             {recorders.map((item, index) => (
//               _.filter(familyDetails, (o) => o.MemberUserID == item).map(
//                 (obj, j) => (
//               <TouchableOpacity
//                 key={index}
//                 onPress={ async () => {
//                   setReaderModalVisible(false);
//                   await downloadBundle(reqItem, recordFromName, recordToName);
//                   await navigation.navigate("BookContentChild", {
//                        bookItem: bookItem,
//                        bookPages: bookPages,
//                        childItem: childItem,
//                        recordFromName: obj.FullName,
//                        recordToName: recordToName,
//                        recFlag: recordToName ? true : false,
//                        mode: mode,
//                        isPurchased: isPurchased,
//                        familyID: familyID,
//                        reqDetail: reqDetail,
//                        reqItem: reqItem,
//                        selectedReader: obj
//                      });
//                     // navigation.navigate("BookDetail", {
//                     //   bookItem: bookItem,
//                     //   bookList,
//                     //   recordFromName: obj.FullName,
//                     //   recordToName: recordToName,
//                     //   childItem: childItem,
//                     //   mode: mode,
//                     //   wishList: null,
//                     //   familyID: familyID,
//                     //   parentScreen: "InnerBookshelf",
//                     //   isPurchased: true,
//                     // //  reqDetail: currentSelectedItem,
//                     //   reqItem: reqItem,
//                     //   selectedReader: obj
//                     // });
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
//                     key={j}
//                     style={[
//                       styles.modalItem,
//                       // { backgroundColor: COLORS.primary },
//                     ]}
//                   >
//                     <Image
//                       source={
//                         obj.AvatarID == null || obj.AvatarID == "1"
//                           ? icons.user_icon
//                           : { uri: userImagePath + obj.AvatarID }
//                       }
//                       style={{
//                         marginLeft: 4 * em,
//                         marginTop: 0 * hm,
//                         width: 45 * em,
//                         height: 45 * em,
//                         // backgroundColor: COLORS.white,
//                         borderRadius: 45 * em / 2,
//                       }}
//                     />
//                     <Text style={[styles.modalText]}>{obj.FullName}</Text>
//                   </View>

//                 </View>
//               </TouchableOpacity>
//                ))
//             ))}
//             <View style={{ marginBottom: 24 }}></View>
//           </ScrollView>
//         </View>
//       </Modal>
//     </>
//   );
// }
