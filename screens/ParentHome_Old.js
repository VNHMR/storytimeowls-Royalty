import { CommonActions } from "@react-navigation/native";
import React from "react";
import { useEffect, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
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
  Alert,
} from "react-native";
//import { BackHandler } from "react-native";
import RNFS, { exists } from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { em, hm } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import _ from "underscore";
//import { showMessage, hideMessage } from "react-native-flash-message";
import ProfileManagement from "./ProfileManagement";
import BookCategory from "./BookCategory";
import common from "../services/common";
import config from "../config.json";
import SelectListModal from "./SelectListModal";
import Cart from "./Cart";
import { showMessage } from "react-native-flash-message";
import { zip } from "react-native-zip-archive";
import { PermissionsAndroid } from "react-native";
var bookLocalPath, recDataPath;

const ParentHome = ({ navigation }) => {
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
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
  var [isRecorded, setIsRecorded] = useState(false);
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
  // var [bookLocalFolder, setBookLocalFolder] = React.useState("");
  // var imgDir = "book-photos/" + item.ImagePath + "/" + "COVERFRONT.jpg";
  // var imageLocalPath =
  //   Platform.select({ ios: "", android: "file://" }) +
  //   RNBackgroundDownloader.directories.documents +
  //   "/" +
  //   imgDir;

  const headersData = [
    {
      id: 1,
      Title: "All Books",
      Data: bookList,
    },
    {
      id: 2,
      Title: "Wishlist",
      Data: bookList,
    },
    {
      id: 3,
      Title: "Read Request",
      Data: bookList,
    },
    {
      id: 4,
      Title: "Family Detail",
      Data: [],
    },
  ];

  const [filteredBooks, setFilterData] = useState([]);
  var [latestBooks, setLatestBooks] = React.useState([]);
  var [upcomingBooks, setUpcomingBooks] = React.useState([]);
  var [bestSellerBooks, setBestSellerBooks] = React.useState([]);
  const [headers, setHeaders] = useState(headersData);
  const [selectedHeader, setSelectedHeader] = useState(1);
  const [familyDetails, setFamilyDetails] = useState([]);
  var [reqFlow, setReqFlow] = useState("");
  var [recFlow, setRecFlow] = useState("");
  const isFocused = useIsFocused();

  const onChangeSearch = (retVal) => setFilterData(retVal);

  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);

      if (isFocused) {
        if (!loggedUser || !loggedUserData) navigation.navigate("Login");
        else if (loggedUser && loggedUserData) {
          //console.log("INSIDE LOAD REQUESTS");
          //console.log("User Data--  ", loggedUserData);
          await coreService.getAllBooks().then((res) => {
            setBookList(res);
            setFilterData(res);
            getAllWishlist();
            getAllReadRequest();
            // Filter Book Category on Tags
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

          var adminData = await common.getAsyncVal("FamilyAdminData");
          if (loggedUserData.UserID == adminData.FamilyAdminID) {
            setAdminView(true);
          }

          const familyinfo = await common.getAsyncVal("FamilyDetails");
          setFamilyDetails(familyinfo);
        }
      }
    }
    fetchData();
  }, [isFocused]);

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
          getAllReadRequest();
          getAllWishlist();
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

  function OnModalClosed() {
    setModalVisible(false);
  }

  getAllReadRequest = async () => {
    try {
      //  console.log("GET ALL READ REQUEST" + userData.UserID);
      await coreService
        .getAllReadRequest(userData.UserID, userData.FamilyID, logUser.token)
        .then((res) => {
          const filteredIncomingReq = res.data.INCOMINGREADREQUEST.filter(
            (obj) => obj.ReqStatus != "8" && obj.ReqStatus != "7"
          );
          setInReadRequestList(filteredIncomingReq);
          // console.log(
          //   "GET ALL INCOMING READ REQUEST---   ",
          //   filteredIncomingReq
          // );
          const filteredOutgoingReq = res.data.OUTGOINGREADREQUEST.filter(
            (obj) => obj.ReqStatus !== "8"
          );

          setOutReadRequestList(filteredOutgoingReq);
          var comboRR = [
            ...res.data.INCOMINGREADREQUEST,
            ...res.data.OUTGOINGREADREQUEST,
          ];
          setReadRequestList(comboRR);
          // console.log(
          //   "GET ALL OUTGOING READ REQUEST -   ",
          //   filteredOutgoingReq
          // );
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  getAllWishlist = async () => {
    try {
      //console.log("GET ALL WISHLIST");
      await coreService
        .getAllWishlist(userData.UserID, userData.FamilyID, logUser.token)
        .then((res) => {
          const filteredIncomingReq = res.data.INCOMINGWISHLIST.filter(
            (obj) => obj.ReqStatus != "8" && obj.ReqStatus != "9" // Status 9 for Purchased
          );
          setInWishList(filteredIncomingReq);

          // const filteredOutgoingReq = res.data.OUTGOINGWISHLIST.filter(
          //   (obj) => obj.ReqStatus !== "8" && obj.ReqStatus != "9"
          // );
          // setOutWishList(filteredOutgoingReq);
          // var comboWL = [
          //   ...res.data.INCOMINGWISHLIST,
          //   ...res.data.OUTGOINGWISHLIST,
          // ];
          // // console.log("RESPONSE DATA - GET WISH LIST DATA -" + JSON.stringify(comboWL));
          // setWishList(comboWL);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  loadRecPath = async (bookItem) => {
    var retVal;
    await RNFS.exists(
      RNBackgroundDownloader.directories.documents +
        config.Recordings +
        "/" +
        bookItem.BookName
    ).then((res) => {
      retVal = res;
      //isRecorded = res;
    });
    //console.log(bookItem.BookName + " FOLDER EXISTS = " + retVal);
    return retVal;
  };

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
        Value: requestee[index],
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
  goToNextScreen = async (item, fromName, toName) => {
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
        ? getAllPagesNavigate(bookID, item.BookName, childItem, toName)
        : navigation.navigate("BookDetail", {
            bookItem: bookList.filter(
              (bookList) => bookList.Name == item.BookName
            )[0],
            bookList,
            recordFromName: fromName,
            recordToName: toName,
            childItem: childItem,
          });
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
            //recordFromName: userData.FullName,
            recordFromName: fromName,
            recordToName: toName,
            childItem: "",
          });
    });
  };

  getAllPagesNavigate = async (bookID, bookName, fromName, toName) => {
    try {
      //console.log("BOOK ITEM IS " + bookID, bookName);
      await coreService.getAllBookPages(bookID).then((resp) => {
        setBookPages(resp.data);
        navigation.navigate("BookContent", {
          bookItem: bookList.filter((bookList) => bookList.Name == bookName)[0],
          bookPages: resp.data,
          //childItem: childItem,
          recordFromName: fromName,
          recordToName: toName,
          recFlag: true,
        });
      });
    } catch (err) {
      console.log("ERROR : " + err);
    }
  };

  getAllBookPages = async (bookID, bookName) => {
    try {
      await coreService.getAllBookPages(bookID).then((resp) => {
        bookPageList = resp.data;
      });
    } catch (err) {
      console.log("ERROR : " + err);
    }
  };

  var logout = async () => {
    common.removeKey("LoggedUser");
    common.removeKey("LoggedUserData");
    common.removeKey("FamilyDetails");
    common.removeKey("FamilyAdminData");
    common.showAlertMsg("Logout", "You are Logged out", "info", 3000);
    cleanStorage();
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: "Home" }],
      })
    );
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

  // SearchBar filter code
  function updateSearch(criteria) {
    if (criteria) {
      setFilterData(
        bookList.filter(
          (item) =>
            item.Name.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
    } else setFilterData(bookList);
  }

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
          navigation.navigate("SubscriptionCart");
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
            setModalVisible(true);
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

  function renderTitle() {
    return (
      <View style={{ flex: 1, marginTop: 32 * hm }}>
        {/* Header */}

        <View
          style={{
            paddingHorizontal: SIZES.padding,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              // marginLeft:32*em,
              // backgroundColor:COLORS.lightGray4
            }}
          >
            <Searchbar
              value={filteredBooks}
              updateSearch={updateSearch}
              onChangeText={onChangeSearch}
              style={{ marginright: 10 * em, width: 250 * em }}
            />

            {/* <View style={{ flex: 1,flexDirection:"row",justifyContent:"flex-end"}}>
              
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
              </TouchableOpacity> */}
            <View style={{ flex: 1 }}>
              <TouchableOpacity
                style={{ alignSelf: "flex-end" }}
                onPress={() => {
                  navigation.navigate("ChildrenList");
                }}
              >
                <Image
                  source={icons.child_icon}
                  style={{
                    //  marginLeft: SIZES.radius,
                    width: 30,
                    height: 30,
                    backgroundColor: COLORS.black,
                    //  tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={{
                marginLeft: SIZES.base,
                marginRight: SIZES.base,
                backgroundColor: COLORS.black,
              }}
              onPress={() => {
                navigation.navigate("Settings");
              }}
            >
              <Image
                source={icons.settings_icon}
                style={{
                  //  marginLeft: SIZES.radius,
                  width: 30,
                  height: 30,
                  backgroundColor: COLORS.black,
                  //  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                // marginLeft: SIZES.base,
                marginRight: SIZES.base,
                backgroundColor: COLORS.black,
                // ...Platform.select({
                //   ios: { zIndex: 350 },
                //   android: { elevation: 300 },
                // }),
              }}
              onPress={() =>
                common.showAlertMsg(
                  "Sorry!!!",
                  "Cart is Under-Construction...  ;-)",
                  "info",
                  3000
                )
              }
            >
              <Image
                source={icons.cart_icon}
                resizeMode="cover"
                style={{
                  width: 26,
                  height: 26,
                  marginBottom: 2,
                  backgroundColor: COLORS.black,
                  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                marginLeft: 2,
                backgroundColor: COLORS.black,
                // ...Platform.select({
                //   ios: { zIndex: 350 },
                //   android: { elevation: 300 },
                // }),
              }}
              onPress={() => {
                logoutAlert();
              }}
            >
              <Image
                source={icons.shutdown_icon}
                resizeMode="cover"
                style={{
                  width: 27,
                  height: 27,
                  backgroundColor: COLORS.black,
                  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  const refreshBookData = async () => {
    if (logUser && userData) {
      await coreService.getAllBooksForce().then((res) => {
        setBookList(res);
        setFilterData(res);
      });
      getAllWishlist();
      getAllReadRequest();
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

        <TouchableOpacity
          style={{
            marginRight: 26 * em,
          }}
          onPress={() => refreshBookData()}
        >
          <Image
            source={icons.refresh_icon}
            resizeMode="cover"
            style={{
              width: 23 * em,
              height: 23 * em,
              backgroundColor: COLORS.black,
              tintColor: COLORS.white,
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

  const checkFileExists = async (filePath, fileName, extension) => {
    var retVal;
    await RNFS.exists(filePath + "/" + fileName + "." + extension).then(
      (res) => {
        //console.log("CHECKING -", fileName+"."+extension +" RESULT => EXISTS - "+ res );
        retVal = res ? "" : fileName;
      }
    );
    return retVal;
  };

  const uploadBundle = async (item, userName) => {
    console.log("UploadBundle");
    // VALIDATE whether all pages with text are recorded
    console.log("THIS IS THE ITEM ", item);
    var fromList = (
      item.TYPE == "INCOMING" ? item.REQUESTOR : item.REQUESTEE
    ).split(", ");
    var reqList = (
      item.TYPE == "INCOMING" ? item.RequestId : item.RequestId
    ).split(", ");
    // console.log(fromList);
    // console.log(reqList);
    for (var i = 0; i < fromList.length; i++) {
      var presentreq = reqList[i];
      // console.log(presentreq);
      var toName = fromList[i];
      var missingPages = await validateBundle(item, userName, toName);
      if (missingPages == "") {
        //NO FILES ARE MISSING FROM RECORDING

        await zipBundle(item, userName, toName);
        await updateRequestStatus(presentreq, "7", "Completed");
        await refreshBookData();
        await RNFS.unlink(
          RNBackgroundDownloader.directories.documents +
            "/Recordings/" +
            item.BookName +
            "-" +
            userName +
            "-" +
            toName +
            ".zip"
        );
        common.showAlertMsg(
          "SUCCESS: (" + toName + ")",
          "UPLOAD SUCCESSFUL ",
          "success",
          3000
        );
      }
    }
  };

  var uploadBegin = (response) => {
    // var jobId = response.jobId;
    // console.log('UPLOAD HAS BEGUN! JobId: ' + jobId);
  };

  var uploadProgress = (response) => {
    // var percentage = Math.floor((response.totalBytesSent/response.totalBytesExpectedToSend) * 100);
    // console.log('UPLOAD IS ' + percentage + '% DONE!');
  };

  saveFileOnServer = async (item, userName, toName) => {
    console.log("Inside saveFileOnServer");
    var fileFullPath =
      appRecPath + item.BookName + "-" + userName + "-" + toName + ".zip";
    var form = new FormData();
    if (await RNFS.exists(fileFullPath)) {
      if (Platform.OS === "android") {
        const grants = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        ]);
      }
      RNFS.readFile(fileFullPath, "base64").then((file) => {
        form.append("file", file);
        coreService.SaveRecordings(
          form,
          item.BookName + "-" + userName + "-" + toName + ".zip",
          "Recordings"
        );
      });
    } else {
      console.log("file doesnt exists");
    }
  };

  zipBundle = async (item, userName, toName) => {
    console.log("INSIDE ZIP BUNDLE");
    var recPath =
      RNBackgroundDownloader.directories.documents +
      "/Recordings/" +
      item.BookName +
      "/" +
      userName +
      "/" +
      toName +
      "/";
    zip(
      recPath,
      RNBackgroundDownloader.directories.documents +
        "/Recordings/" +
        item.BookName +
        "-" +
        userName +
        "-" +
        toName +
        ".zip"
    )
      .then((path) => {
        //setProcessView("PLAY");
        console.log(path);
        saveFileOnServer(item, userName, toName);
      })
      .catch((error) => {
        console.error(error);
        //setProcessView("DOWNLOAD");
      });
  };

  validateBundle = async (item, userName, toName) => {
    console.log("INSIDE validateBundle");
    // console.log(RNBackgroundDownloader.directories.documents);

    var missingPages = "";
    var fromName = item.TYPE == "INCOMING" ? item.REQUESTOR : item.REQUESTEE;
    var retVal = 0;
    var recPath =
      RNBackgroundDownloader.directories.documents +
      "/Recordings/" +
      item.BookName +
      "/" +
      userName +
      "/" +
      toName +
      "/";
    //console.log(recPath);
    var recPages = await getAllBookPages(
      bookList.find((key) => key.Name == item.BookName).BookID
      //images.bookImages.find((book) => book.name == item.BookName).id
    );
    recPages = bookPageList.filter((obj) => obj.BookText.length > 0);

    //FOR LOOP HERE
    for (var i = 0; i < recPages.length; i++) {
      var result = await checkFileExists(
        recPath,
        recPages[i].PageName,
        "m4a"
        //Platform.select({ ios: "m4a", android: "mp3" })
      );
      missingPages += result ? result + ", " : "";
    }
    console.log("MISSING RECORDING (" + toName + "):", missingPages);
    if (missingPages) {
      common.showCustomMsg(
        "MISSING RECORDING (" + toName + "):",
        missingPages,
        "warning",
        4500,
        500,
        20,
        "center"
      );
    }
    return missingPages;
  };

  var processPercent = 0;
  downloadBundle = async (item, fromName, toName) => {
    var recFileName = item.BookName + "-" + fromName + "-" + toName;
    var downloadFileName =
      item.BookName + "-" + fromName + "-" + toName + ".zip"; // name of the file on server
    console.log(recFileName);
    var retVal = 0;
    var recSavePath =
      appRecPath + item.BookName + "/" + fromName + "/" + toName;
    var folderPath =
      RNBackgroundDownloader.directories.documents + "/Recordings/";
    var bundleDownloadURL = config.rapidServerPath + config.DownloadFile;
    var downloadFilePath = config.Recordings + downloadFileName; // path of the file on server
    console.log(downloadFilePath);
    var task = RNBackgroundDownloader.download({
      id: item.RequestId,
      url: bundleDownloadURL,
      headers: {
        Apikey: "XYZ",
        Authorization: logUser ? logUser.token : "",
        path: downloadFilePath,
      },
      destination:
        folderPath +
        "/" +
        item.BookName +
        "/" +
        fromName +
        "/" +
        toName +
        ".zip",
    })
      .begin((expectedBytes) => {
        console.log(`DOWNLOADING RECORDING - ${expectedBytes} bytes!`);
      })
      .progress((percent) => {
        processPercent = Number(percent * 100);
        console.log("DOWNLOAD PERCENT -: " + processPercent + "%");
      })
      .done(() => {
        console.log("Download is done!");
        unzip(
          folderPath +
            "/" +
            item.BookName +
            "/" +
            fromName +
            "/" +
            toName +
            ".zip",
          folderPath + "/" + item.BookName + "/" + fromName + "/" + toName,
          "UTF-8"
        )
          .then((path) => {
            console.log(`UnZip completed at ${path}`);
            RNFS.unlink(
              folderPath +
                "/" +
                item.BookName +
                "/" +
                fromName +
                "/" +
                toName +
                ".zip"
            );
          })
          .catch((error) => {
            console.error(error);
          });
      })
      .error((error) => {
        console.log("Download canceled due to error: ", error);
      });
  };

  takeReqAction = (reqItem) => {
    //console.log(JSON.stringify(reqItem));
    setReqFlow(reqItem.TYPE);
    var req1 =
      //  reqItem.TYPE == "OUTGOING"  ? reqItem.REQUESTEE.split(", ") :
      reqItem.REQUESTOR.split(", ");

    if (req1.length > 1) {
      setModalVisible(true);
      setupKeyValue(reqItem, reqItem.TYPE);
    } else {
      if (reqItem.TYPE == "OUTGOING" && reqItem.ReqStatusText == "Created")
        updateRequestStatus(reqItem.RequestId, "8", "Cancelled");
      else if (
        reqItem.TYPE == "OUTGOING" &&
        reqItem.ReqStatusText == "Completed"
      ) {
        //console.log("file:///"+RNBackgroundDownloader.directories.documents+"/Recordings/"+reqItem.BookName+"/"+reqItem.REQUESTEE+"/"+userData.FullName);

        RNFS.exists(
          appRecPath +
            reqItem.BookName +
            "/" +
            reqItem.REQUESTEE +
            "/" +
            userData.FullName
        ).then((exists) => {
          //console.log("searchin for this", exists);
          if (exists) {
            //console.log("if");
            goToRelevantScreen(reqItem, reqItem.REQUESTEE, reqItem.REQUESTOR);
          } else {
            console.log("else");
            downloadBundle(reqItem, reqItem.REQUESTEE, reqItem.REQUESTOR);
            goToRelevantScreen(reqItem, reqItem.REQUESTEE, reqItem.REQUESTOR);
          }
        });
      } else if (
        reqItem.TYPE == "INCOMING" &&
        reqItem.ReqStatusText == "Created"
      ) {
        updateRequestStatus(reqItem.RequestId, "2", "Accepted");
        //TODO:use new method - INCOING REQUEST - STRUCTURE IS BookName/Current User(SENDER) /REQUESTOR(RECEIVER)
        //goToNextScreen(reqItem, reqItem.REQUESTOR);
        goToRelevantScreen(reqItem, userData.FullName, reqItem.REQUESTOR);
      } else if (
        reqItem.TYPE == "INCOMING" &&
        reqItem.ReqStatusText == "Accepted"
      )
        //updateRequestStatus(reqItem.RequestId,"7","Completed");
        //goToNextScreen(reqItem, reqItem.REQUESTOR);
        goToRelevantScreen(reqItem, userData.FullName, reqItem.REQUESTOR);
      //TODO: Add more status handling here as code matures - e.g. rejected etc
    }
    getAllReadRequest();
  };

  function renderListView(readReqList) {
    return (
      <View
        style={{
          flex: 1,
          marginTop: SIZES.radius,
          paddingLeft: SIZES.padding,
        }}
      >
        {readReqList.map((item, index) => (
          <View style={{ marginVertical: SIZES.base }} key={index}>
            <View style={{ flex: 1, flexDirection: "row" }}>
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
                  <Text
                    style={{
                      paddingRight: SIZES.padding,
                      ...FONTS.h2,
                      color: COLORS.white,
                      maxWidth: 500 * em,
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

  function renderReadRequestData(myBooks, bookList) {
    var books = { myBooks };
    var allBooks = { bookList };

    let selectedHeaders = headers.filter((a) => a.id == selectedHeader);

    if (selectedHeaders.length > 0) {
      books = selectedHeaders[0].Data;
    }

    return (
      <ScrollView style={{ marginTop: 1 }}>
        <View style={styles.mainView}>
          <Text style={styles.headerText}>Incoming Requests</Text>
        </View>
        {inReadRequestList.length > 0 ? (
          <View>{renderListView(inReadRequestList)}</View>
        ) : (
          <Text style={styles.bodyText}>No Incoming Requests</Text>
        )}
        {adminView ? (
          <View>
            <View style={styles.mainView}>
              <Text style={styles.headerText}>Outgoing Requests</Text>
            </View>
            {outReadRequestList.length > 0 ? (
              <View>{renderListView(outReadRequestList)}</View>
            ) : (
              <Text style={styles.bodyText}>No Outgoing Requests</Text>
            )}
          </View>
        ) : null}
      </ScrollView>
    );
  }

  function renderWishlistData(myWishList, bookList) {
    var books = [];
    var wishListData = { myWishList };

    if (selectedHeader.length > 0) {
      wishListData = headers.filter((a) => a.id == selectedHeader)[0].Data;
    }

    return (
      <ScrollView style={{ marginTop: 1 }}>
        <View style={styles.mainView}>
          <Text style={styles.headerText}>Incoming Requests</Text>
        </View>
        {inWishList.length > 0 ? (
          <View>{renderWishlistView(inWishList)}</View>
        ) : (
          <Text style={styles.bodyText}>No Incoming Requests</Text>
        )}
        {adminView ? (
          <View>
            <View style={styles.mainView}>
              <Text style={styles.headerText}>Outgoing Requests</Text>
            </View>

            {outWishList.length > 0 ? (
              <View>{renderListView(outWishList)}</View>
            ) : (
              <Text style={styles.bodyText}>No Outgoing Requests</Text>
            )}
          </View>
        ) : null}
      </ScrollView>
    );
  }

  function listByHeaders(selectedHeader) {
    switch (selectedHeader) {
      case 1:
        return (
          <BookCategory
            bookList={filteredBooks}
            latestBooks={latestBooks}
            upcomingBooks={upcomingBooks}
            bestSellerBooks={bestSellerBooks}
          />
        );
        break;
      case 2:
        return <View>{renderWishlistData(wishList, filteredBooks)}</View>;
        break;
      case 3:
        return (
          <View>{renderReadRequestData(readRequestList, filteredBooks)}</View>
        );
        break;
      case 4:
        return <ProfileManagement />;
        break;
      default:
        return (
          <BookCategory
            bookList={filteredBooks}
            latestBooks={latestBooks}
            upcomingBooks={upcomingBooks}
            bestSellerBooks={bestSellerBooks}
          />
        );
        break;
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 50 }}>{renderTitle()}</View>
      <View style={{ height: 30, marginTop: SIZES.padding }}>
        {renderHeaders()}
      </View>
      <ScrollView style={{ marginTop: 1 }}>
        {listByHeaders(selectedHeader)}
        <SelectListModal
          ModalClosed={OnModalClosed}
          isVisible={modalVisible}
          item={familyKeyValuePair}
          OnSelectionChanged={callSuitableMethod}
          currentlySelectedItem={currentlySelectedItem}
        />
        {/*   <Cart
        ModalClosed={OnP_ModalClosed}
        isVisible={p_modalVisible}
        item={subs}
        OnSelectionChanged={setPurchaseData}
        currentlySelectedItem={currentlySelectedItem}
      /> */}
      </ScrollView>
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
});
