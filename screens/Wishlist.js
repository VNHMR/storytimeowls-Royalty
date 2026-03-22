import React from "react";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useIsFocused } from "@react-navigation/native";
import {
  ImageBackground,
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  FlatList,
  StyleSheet,
  Platform,
} from "react-native";
import _ from "underscore";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import { em, hm } from "../constants/uivar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import common from "../services/common";
import config from "../config.json";
import SelectOptionModal from "./SelectOptionModal";
import Searchbar from "../components/Searchbar";
const imageURL = config.rapidServerPath + config.BookImagePath;

function Wishlist({ bookList, searchView, callback }) {
  const navigation = useNavigation();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [wholeItem, setwholeItem] = useState([]);
  const [selectedItemRequestId, setSelectedItemRequestId] = useState([]);
  const [itemIndex, setItemIndex] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  // const [bookList, setBookList] = useState([]);
  var [wishList, setWishList] = useState([]);
  var [inWishList, setInWishList] = useState([]);
  var [inWishListFC, setInWishListFC] = useState([]);
  // var [outWishList, setOutWishList] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [requestee, setRequestee] = useState([]);
  var [reqId, setReqId] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  var [bookPageList, setBookPages] = useState([]);
  var [isRecorded, setIsRecorded] = useState(false);
  var [adminView, setAdminView] = useState(false);
  var cartUpdateCallback = callback;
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
  var [cartItems, setCartItems] = useState([]);
  var itemArray = [];
  const [filteredBooks, setFilterData] = useState([]);
  const [selectedHeader, setSelectedHeader] = useState(1);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [connFamily, setConnFamily] = useState([]);
  const [allFamilyIDs, setAllFamilyIDs] = useState([]);
  var [reqFlow, setReqFlow] = useState("");
  var [recFlow, setRecFlow] = useState("");
  // var [criteria, setCriteria] = useState("");
  const [filteredWLFC, setFilterDataFC] = useState([]);
  const [myFilteredWL, setMyFilteredWL] = useState([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);

      if (isFocused) {
        if (!loggedUser || !loggedUserData) navigation.navigate("Login");
        else if (loggedUser && loggedUserData) {
          const familyInfo = await common.getAsyncVal("FamilyDetails");
          var childData = familyInfo.filter((obj) => obj.IsChildren == 1);
          setFamilyDetails(childData);

          var adminData = await common.getAsyncVal("FamilyAdminData");
          if (loggedUserData.UserID == adminData.FamilyAdminID) {
            adminView = true;
            setAdminView(true);
          }

          const allConnFamilyInfo = await common.getAsyncVal(
            "FamilyConnections"
          ); // It includes my family also.
          setConnFamily(allConnFamilyInfo);
          //  var connFamilyInfo = allConnFamilyInfo.filter((obj) => obj.FamilyID != loggedUserData.FamilyID);
          if (allConnFamilyInfo.length > 0) {
            const familyIDs = allConnFamilyInfo.map(({ FamilyID }) => FamilyID);
            var csvFamilyIDs = familyIDs
              .map(function (d) {
                return JSON.stringify(d);
              })
              .join()
              .trim();

            // await coreService.getAllBooks().then((res) => {
            //  // setBookList(res);
            //  // setFilterData(res);
            await getAllWishlistNFilter(
              csvFamilyIDs,
              loggedUser.token,
              loggedUserData.FamilyID
            );
            setAllFamilyIDs(csvFamilyIDs);
            // });
          }
        }
      }
    }
    fetchData();
  }, [isFocused]);

  const getAllWishlistNFilter = async (familyIDs, token, myFamilyID) => {
    try {
      await coreService
        .getAllWishlist(familyIDs, token)
        .then((res) => {
          const filteredWL = res.data.INCOMINGWISHLIST.filter(
            (obj) => obj.ReqStatus != "8" // && obj.ReqStatus != "9"
          );
          setWishList(filteredWL);
          if (adminView) {
            const filteredIncomingReq = res.data.INCOMINGWISHLIST.filter(
              (obj) =>
                obj.FamilyID == myFamilyID &&
                obj.ReqStatus != "8" &&
                obj.ReqStatus != "9" // Status 9 for Purchased
            );
            setInWishList(filteredIncomingReq);
            setMyFilteredWL(filteredIncomingReq);

            const filteredIncomingReqFC = res.data.INCOMINGWISHLIST.filter(
              (obj) =>
                obj.FamilyID != myFamilyID &&
                obj.ReqStatus != "8" &&
                obj.ReqStatus != "9" // Status 9 for Purchased
            );
            setInWishListFC(filteredIncomingReqFC);
            setFilterDataFC(filteredIncomingReqFC);
            // const filteredOutgoingReq = res.data.OUTGOINGWISHLIST.filter(
            //   (obj) => obj.ReqStatus !== "8" && obj.ReqStatus != "9"
            // );
            // setOutWishList(filteredOutgoingReq);
          } else {
            const filteredIncomingReq1 = res.data.INCOMINGWISHLIST.filter(
              (obj) => obj.ReqStatus != "8" && obj.ReqStatus != "9" // Status 9 for Purchased
            );
            setInWishListFC(filteredIncomingReq1);
            setFilterDataFC(filteredIncomingReq1);
          }
        })
        .catch((err) => {
          console.log(err);
          common.callWriteLog(err, "Wishlist - getAllWishlistNFilter1");
        });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "Wishlist - getAllWishlistNFilter2");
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

        // if (apiResponse.data.isSuccess === true) {
        //   // common.showAlertMsg("Success", "Request Cancelled", "info", 3000);

        //   //  getAllWishlistNFilter();
        // }
      }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
        common.callWriteLog(err, "Wishlist - updateRequestStatus");
      }
    }
  };

  //SearchBar filter code
  function updateSearch(criteria) {
    console.log("criteria--  ", criteria);
    if (criteria) {
      // setCriteria(criteria);
      setMyFilteredWL(
        inWishList.filter(
          (item) =>
            item.BookName.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
      setFilterDataFC(
        inWishListFC.filter(
          (item) =>
            item.BookName.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
    } else {
      setMyFilteredWL(inWishList);
      setFilterDataFC(inWishListFC);
    }
  }

  const onChangeSearch = (retVal) => {
    setFilterData(retVal);
  };

  function OnModalClosed() {
    setModalVisible(false);
  }

  //   function redesignCurrentItem(currentlySelectedItem, index){

  //     // var avatarID = currentlySelectedItem.AvatarID.split(",");
  //     // var createdByID = currentlySelectedItem.CreatedByID.split(",");

  //     // var requestor = currentlySelectedItem.REQUESTOR.split(",");

  //   //  var requestId = currentlySelectedItem.RequestId.split(",");

  //   //  var currentItem = {
  //   //   AvatarID	:	(avatarID[index]).trim(),
  //   //   BookID	:	currentlySelectedItem.BookID,
  //   //   BookName	:	currentlySelectedItem.BookName,
  //   //   CreatedByID	:	(createdByID[index]).trim(),
  //   //   CreatedForID	:	currentlySelectedItem.CreatedForID,
  //   //   FamilyID	:	currentlySelectedItem.FamilyID,
  //   //   FamilyName	:	currentlySelectedItem.FamilyName,
  //   //   LatestReqId	:	currentlySelectedItem.LatestReqId,
  //   //   REQUESTOR	:	(requestor[index]).trim(),
  //   //   ReqStatus	:	currentlySelectedItem.ReqStatus,
  //   //   ReqStatusText	:	currentlySelectedItem.ReqStatusText,
  //   //   RequestId	:	(requestId[index]).trim(),
  //   //   TYPE	:	currentlySelectedItem.TYPE,
  //   //   TypeOfReqName	:	currentlySelectedItem.TypeOfReqName
  //   //  }

  //   setItemIndex(index);
  //  // setCurrentlySelectedItem(currentItem);
  //   setwholeItem(currentlySelectedItem);
  //  // setSelectedItemRequestId(requestId);
  //  // console.log("### NEW currentlySelectedItem --- ", currentItem);
  //   // callSuitableMethod
  //   setModalVisible(true);
  //   }
  async function checkAndAddToCart(selectedItem) {
    //  common.setAsyncVal("CartData", []);
    //  var requestId = selectedItem.RequestId.split(",");
    var ocd = await common.getAsyncVal("CartData");
    var oldCartData = ocd ? ocd : [];
    //  console.log("### OLD Cart Data   " +  JSON.stringify(oldCartData));
    // var checkOCD = (oldCartData.length > 0 && oldCartData.filter(obj => obj.RequestId === selectedItem.RequestId)) ? true : false;
    // const found = oldCartData.some(obj => requestId.includes(obj.RequestId));

    const found =
      oldCartData.length > 0
        ? oldCartData.some(
            (obj) =>
              obj.FamilyID == selectedItem.FamilyID &&
              obj.BookID == selectedItem.BookID
          )
        : null;
    console.log(" RequestId Found- ", found);
    await takeAction(found, oldCartData, selectedItem);
  }

  async function takeAction(found, oldCartData, selectedItem) {
    if (found) {
      common.showAlertMsg(
        "Info",
        "Item already added to cart",
        "warning",
        3000
      );
    } else {
      cartItems = [...oldCartData, selectedItem];
      //  console.log("### Latest Cart Data    " +  JSON.stringify(cartItems));

      common.setAsyncVal("CartData", cartItems);
      if (cartUpdateCallback) cartUpdateCallback();
      common.showAlertMsg("Info", "Item added to cart", "info", 3000);
    }
  }

  async function callSuitableMethod(selectedItem, button, index) {
    console.log("SELECTED ITEM" + JSON.stringify(selectedItem));
    if (button == "PURCHASE") {
      await checkAndAddToCart(selectedItem);
    } else if (button == "CANCEL") {
      var requestId = selectedItem.RequestId.split(",");
      //  updateRequestStatus(currentlySelectedItem.RequestId, "8", "Cancelled");
      updateRequestStatus(requestId[index], "8", "Cancelled");
      await getAllWishlistNFilter(
        allFamilyIDs,
        logUser.token,
        userData.FamilyID
      );
      common.showAlertMsg("Success", "Request Cancelled", "info", 3000);
    } else if (button == "VIEW") {
      //TODO : We can mark the request as "UNDER REVIEW"
      var selectedBook = bookList.find((key) => key.BookID == wholeItem.BookID);
      navigation.navigate("BookDetail", {
        bookItem: selectedBook,
        bookList: bookList,
        wishList: wishList,
        parentScreen: "Wishlist",
        mode: "READ",
      });
    }
  }

  function readReqInUI(readRequestList) {
    const renderItem = ({ item, index }) => {
      var avatar = 1;
      var createdByID = item.CreatedByID.split(", ");

      return (
        <View>
          <View style={{ marginLeft: 16 * em }} key={index}>
            <TouchableOpacity
              style={{
                backgroundColor: COLORS.black,
              }}
              onPress={() => {
                //  console.log("Book ITEM---  ", item);
                var selectedBook = bookList.find(
                  (key) => key.BookID == item.BookID
                );
                //  console.log("Selected Book Details---  ", selectedBook);
                //  console.log("reqDetail---  ", item);
                navigation.navigate("BookDetail", {
                  bookItem: selectedBook,
                  reqDetail: item,
                  wishList: wishList,
                  bookList: bookList,
                  familyID: item.FamilyID,
                  parentScreen: "Wishlist",
                  mode: "READ",
                });
              }}
            >
              <ImageBackground
                source={
                  //  bookList.find((key) => key.Name == item.BookName)
                  item.ImagePath
                    ? {
                        uri:
                          appBookPath +
                          item.ImagePath +
                          //  bookList.find((key) => key.Name == item.BookName).ImagePath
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
                  overflow: "hidden",
                }}
              >
                <Image
                  source={icons.heart_fill_icon}
                  resizeMode="cover"
                  style={{
                    width: 16,
                    height: 16,
                    marginBottom: 2,
                    //  backgroundColor: COLORS.black,
                    tintColor: "#34adff",
                    justifyContent: "flex-end",
                    alignItems: "baseline",
                    marginTop: 160,
                    marginLeft: 150,
                  }}
                />
              </ImageBackground>
            </TouchableOpacity>

            {/* Children Avatar */}
            {/* TODO:Add max width for max avatar */}
            <View
              style={{
                flexDirection: "row",
                marginHorizontal: SIZES.base,
                marginTop: SIZES.base,
                //  width: 160,
                // backgroundColor:COLORS.primary,
              }}
            >
              {createdByID.map((av, avIndex) => (
                <View style={{ marginRight: 8 * em }} key={avIndex}>
                  {/* {console.log("AV--",(av).trim())}
             <Text style={{width:100, height:20}}>{avatar =(familyDetails.find(
              (obj) => obj.MemberUserID == (av).trim())).AvatarID}</Text> */}
                  {familyDetails
                    .filter((obj) => obj.MemberUserID == av.trim())
                    .map((obj, i) => (
                      <TouchableOpacity
                        key={i}
                        style={{
                          backgroundColor: COLORS.black,
                        }}
                        onPress={() => {
                          console.log("ITEM--  ", item);
                          console.log("AV--  ", avIndex + "   " + avatar);

                          // redesignCurrentItem(item, avIndex);
                          setItemIndex(avIndex);
                          setwholeItem(item);
                          setModalVisible(true);
                        }}
                      >
                        <Image
                          source={
                            obj.AvatarID != 1
                              ? { uri: userImagePath + obj.AvatarID }
                              : icons.child3_icon
                          }
                          style={{
                            //  marginLeft: SIZES.radius,
                            width: 30,
                            height: 30,
                            backgroundColor: COLORS.black,
                            borderRadius: 30 / 2,
                          }}
                        />
                      </TouchableOpacity>
                    ))}
                </View>
              ))}

              <TouchableOpacity
                style={{
                  // marginLeft: SIZES.base,
                  marginRight: SIZES.base,
                  backgroundColor: COLORS.black,
                  alignSelf: "flex-end",
                }}
                onPress={() => {
                  console.log("CART BOOK ITEM---  ", item);
                  navigation.navigate("ProductScreen", {
                    // Added as HMR-711 fix
                    familyID: item.FamilyID,
                  });
                  // var selectedBook = bookList.find(
                  //   (key) => key.BookID == item.BookID
                  // );
                  // console.log("Selected Book Details---  ", item);
                  // checkAndAddToCart(item);

                  // navigation.navigate("BookDetail", {
                  //   bookItem: selectedBook,
                  //   reqDetail: item,
                  //   wishList: wishList,
                  //   bookList: bookList,
                  //   familyID: item.FamilyID,
                  //   parentScreen: "Wishlist",
                  // });
                }}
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
            </View>
          </View>
        </View>
      );
    };

    return (
      <View style={{ flex: 1, marginTop: SIZES.paddingLow }}>
        <FlatList
          removeClippedSubviews={true}
          data={readRequestList}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.BookID}`}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }

  var headerData = _.keys(
    _.countBy(inWishListFC, function (inWishListFC) {
      return inWishListFC.FamilyID;
    })
  );

  function FamilyConnReq() {
    var avatar = 1;
    return (
      <View style={{ flex: 1 }}>
        {headerData.map((item, index) => (
          <View style={{ flexDirection: "row" }} key={index}>
            {_.filter(connFamily, (o) => o.FamilyID == item).map((obj, j) => (
              <View style={{ alignItems: "center", width: 180 }} key={index}>
                <Text
                  style={{
                    ...FONTS.h2_1,
                    color: COLORS.lightGray4,
                    fontWeight: "bold",
                    textAlign: "center",
                    width: 150 * em,
                    paddingHorizontal: 8 * em,
                    marginBottom: 8 * em,
                  }}
                >
                  {obj.FamilyName}{" "}
                </Text>
                <Image
                  source={
                    obj.FamilyAvatarID
                      ? { uri: userImagePath + obj.FamilyAvatarID }
                      : icons.user_icon
                  }
                  // resizeMode="cover"
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: 100 / 2,
                  }}
                />
              </View>
            ))}
            <ScrollView horizontal={true}>
              {_.filter(filteredWLFC, (o) => o.FamilyID == item).map(
                (obj, j) => (
                  <View
                    style={{ margin: 24 * hm, alignItems: "flex-start" }}
                    key={obj.RequestId}
                  >
                    <TouchableOpacity
                      style={{
                        backgroundColor: COLORS.black,
                      }}
                      onPress={() => {
                        // console.log("Book ITEM---  ", obj);
                        var selectedBook = bookList.find(
                          (key) => key.BookID == obj.BookID
                        );
                        // console.log("Selected Book Details---  ", selectedBook);
                        //  console.log("reqDetail For FC---  ", obj);
                        navigation.navigate("BookDetail", {
                          bookItem: selectedBook,
                          wishList: wishList,
                          reqDetail: obj,
                          // bookName: item.BookName,
                          bookList: bookList,
                          familyID: obj.FamilyID,
                          parentScreen: "Wishlist",
                          mode: "READ",
                        });
                      }}
                    >
                      <ImageBackground
                        source={
                          // bookList.find((key) => key.Name == obj.BookName)
                          obj.ImagePath
                            ? {
                                uri:
                                  appBookPath +
                                  obj.ImagePath +
                                  //  bookList.find((key) => key.Name == obj.BookName).ImagePath
                                  "/COVERFRONT.jpg",
                              }
                            : {
                                uri: appBookPath + "defaultBook.jpg",
                              }
                        }
                        resizeMode="cover"
                        style={{
                          width: 120,
                          height: 120,
                          borderRadius: 20,
                          overflow: "hidden",
                          // marginLeft: SIZES.paddingLow,
                        }}
                      >
                        <Image
                          source={icons.heart_fill_icon}
                          resizeMode="cover"
                          style={{
                            width: 16,
                            height: 16,
                            marginBottom: 2,
                            //  backgroundColor: COLORS.black,
                            tintColor: "#34adff",
                            justifyContent: "flex-end",
                            alignItems: "baseline",
                            marginTop: 100,
                            marginLeft: 95,
                          }}
                        />
                      </ImageBackground>
                    </TouchableOpacity>
                    {/* Children Avatar */}
                    <View
                      style={{
                        flexDirection: "row",
                        marginHorizontal: 8 * em,
                        marginTop: 8 * em,
                      }}
                    >
                      {/* avatar = ((obj.AvatarID).includes(",")) ? obj.AvatarID.split(",") : obj.AvatarID */}
                      {obj.AvatarID
                        ? obj.AvatarID.split(",").map((av, avIndex) => (
                            <View key={avIndex} style={{ marginRight: 4 * em }}>
                              <TouchableOpacity
                                style={{
                                  backgroundColor: COLORS.black,
                                }}
                                onPress={() => {
                                  //  redesignCurrentItem(obj, avIndex);
                                  console.log("OBJ--  ", obj);
                                  setItemIndex(avIndex);
                                  setwholeItem(obj);
                                  setModalVisible(true);
                                }}
                              >
                                <Image
                                  source={
                                    av != 1
                                      ? { uri: userImagePath + av.trim() }
                                      : icons.child3_icon
                                  }
                                  style={{
                                    //  marginLeft: SIZES.radius,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: COLORS.black,
                                    borderRadius: 20 / 2,
                                  }}
                                />
                              </TouchableOpacity>
                              {/*  <View style={{ flexDirection: "row", alignSelf:"center", }}>
               <Text
                 style={{
                   ...FONTS.h3,
                   color: COLORS.lightGray,
                   marginHorizontal: 8,
                 }}
               >
                 {item.REQUESTOR}
                 
               </Text>
             </View> */}
                            </View>
                          ))
                        : null}

                      <TouchableOpacity
                        style={{
                          // marginLeft: SIZES.base,
                          marginRight: SIZES.base,
                          backgroundColor: COLORS.black,
                          alignSelf: "flex-end",
                        }}
                        onPress={
                          () => {
                            console.log("CART BOOK ITEM---  ", item);
                            navigation.navigate("ProductScreen", {
                              // Added as HMR-729 fix
                              familyID: Number(item),
                            });

                            // var selectedBook = bookList.find(
                            //   (key) => key.BookID == obj.BookID
                            // );
                            // console.log("Selected Book Details---  ", selectedBook);

                            // console.log("reqDetail For FC---  ", obj);
                            // checkAndAddToCart(obj);
                          }
                          // navigation.navigate("BookDetail", {
                          //   bookItem: selectedBook,
                          //   reqDetail: obj,
                          //   wishList: wishList,
                          //   bookList: bookList,
                          //   familyID: obj.FamilyID,
                          //   parentScreen: "Wishlist",
                          // });
                        }
                      >
                        <Image
                          source={icons.cart_icon}
                          resizeMode="cover"
                          style={{
                            width: 20,
                            height: 20,
                            marginBottom: 2,
                            backgroundColor: COLORS.black,
                            tintColor: COLORS.white,
                          }}
                        />
                      </TouchableOpacity>
                    </View>

                    {/*  <Text style={{
                      ...FONTS.body3,
                      color: COLORS.lightGray4,
                      fontWeight: "bold",
                      alignSelf: "center",
                     // marginLeft: SIZES.padding3,
                      marginTop: 8,
                    }} 
                    key={j}>{obj.REQUESTOR}</Text> */}

                    {/* _.filter(inReadRequestListFC, (ok) => (ok.FamilyName === item 
                  && ok.REQUESTOR===obj.REQUESTOR && ok.BookName=== obj.BookName)).map((object, k) => (
                    <View style={{ flexDirection: "column", marginTop: SIZES.base, alignItems:"center", }}>
                    
                    <TouchableOpacity
                      style={[
                        styles.button,
                        {
                          alignSelf:"center",
                          backgroundColor:
                          object.TYPE == "INCOMING"
                              ? object.ReqStatus == "1"
                                ? COLORS.royalBlue
                                : COLORS.grouponGreen
                              : object.ReqStatus == "7"
                              ? COLORS.lightGreen
                              : COLORS.primary,
                        },
                      ]}
                      onPress={() => takeReqAction(object)}
                    >
                      <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                        {object.TYPE == "INCOMING"
                          ? object.ReqStatus == "1"
                            ? "Record Now"
                            : "Resume"
                          : object.ReqStatus == "7"
                          ? "Hear Now"
                          : "Cancel"}
                      </Text>
                    </TouchableOpacity>
                    {object.ReqStatus == "2" && (
                      <TouchableOpacity
                        style={[
                          styles.button,
                          {
                            alignSelf:"center",
                            backgroundColor: COLORS.lightBlue,
                            marginVertical: SIZES.base 
                          },
                        ]}
                        onPress={() => uploadBundle(object, userData.FullName)}
                      >
                        <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                          Upload
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
 )) */}
                  </View>
                )
              )}
            </ScrollView>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {searchView ? (
        <Searchbar
          value={filteredBooks}
          updateSearch={updateSearch}
          onChangeText={onChangeSearch}
          style={{
            marginVertical: 10 * hm,
            marginLeft: 17 * em,
            //  marginBottom: 35 * hm,
            width: SIZES.width,
            alignSelf: "flex-start",
          }}
          //  style={{ marginBottom: 8 * hm, alignSelf: "flex-start" }}
        />
      ) : null}
      {/* <View style={styles.mainView}>
      
      <Text style={styles.headerText}>Incoming Requests</Text>
     
      </View> */}
      {/* Section 1 */}
      {adminView ? (
        <View style={{ marginVertical: 16 * hm }}>
          <Text
            style={{
              paddingLeft: SIZES.padding2,
              ...FONTS.body2,
              color: COLORS.white,
            }}
          >
            {" "}
            My Family{" "}
          </Text>
          <View style={{ marginHorizontal: 8 * em }}>
            {readReqInUI(myFilteredWL)}
          </View>
        </View>
      ) : (
        <></>
      )}
      {/* Section 2 */}
      <View style={{ marginVertical: 16 * hm }}>
        <Text
          style={{
            paddingLeft: SIZES.padding2,
            ...FONTS.body2,
            color: COLORS.white,
          }}
        >
          {" "}
          Family Connection{" "}
        </Text>
        <View style={{ marginHorizontal: 8 * em, marginBottom: 16 * hm }}>
          {FamilyConnReq()}
        </View>
      </View>
      <SelectOptionModal
        ModalClosed={OnModalClosed}
        BookList={bookList}
        isVisible={modalVisible}
        OnSelectionChanged={callSuitableMethod}
        // currentlySelectedItem={currentlySelectedItem}
        bookItem={wholeItem}
        itemIndex={itemIndex}
      />
    </View>
  );
}

export default Wishlist;

const styles = StyleSheet.create({
  textInput: {
    ...FONTS.h4,
    flex: 1,
    fontSize: 18,
    color: COLORS.lightGray4,
    paddingTop: 4 * hm,
    backgroundColor: COLORS.black,
    justifyContent: "center",
    // {color: COLORS.white, alignSelf:"center"}
  },
  button: {
    width: 150,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SIZES.base,
    marginLeft: SIZES.base,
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
  sub_heading: {
    ...FONTS.body3,
    color: COLORS.lightGray4,
    fontWeight: "bold",
    alignSelf: "center",
    // marginLeft: SIZES.paddingLow,
    marginBottom: 8,
    paddingHorizontal: SIZES.paddingLow,
  },
  acceptedStatus: {
    ...FONTS.body3,
    color: COLORS.grouponGreen,
    maxWidth: 130 * hm,
    fontWeight: "bold",
    alignSelf: "center",
    // marginLeft: SIZES.paddingL,
    marginTop: 12 * hm,
  },
  // ---- Modal style ----
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22 * hm,
  },
  modalView: {
    margin: 20,
    backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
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
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    color: COLORS.white,
    margin: 4 * em,
  },
  modalItem: {
    width: 180 * em,
    backgroundColor: COLORS.royalBlue,
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
  },
});
