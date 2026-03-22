import React from "react";
import { useState, useEffect } from "react";
import {
  View,
  //Modal,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  FlatList,
  Keyboard,
  BackHandler,
} from "react-native";
import Modal from "react-native-modal";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import RNFS from "react-native-fs";
import _ from "underscore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import config from "../config.json";
import SelectListModal from "./SelectListModal";
//import FamilyListModal from "./FamilyListModal";

let bookData = Singleton.getInstance();

const imageURL = config.rapidServerPath + config.BookImagePath;

const BookStoreChild = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { childData } = route.params;
  var [familyArray, setFamilyArray] = useState([]);
  var [childItems, setChildItems] = React.useState([0]);
  // const [genNumber] = useState(Math.floor(1000 + Math.random() * 9000));
  const [modalVisible, setModalVisible] = useState(false);
  const [childModalVisible, setChildModalVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [navMode, setNavMode] = useState(false);
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [readCaptcha, setReadCaptcha] = useState(0);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [bookList, setBookList] = useState([]);
  var [familyBookshelf, setFamilyBookshelf] = useState([]);
  var [bookToBuy, setbookToBuy] = useState([]);
  var [remPublishedBooks, setRemPublishedBooks] = useState([]);
  var [state, setState] = useState();
  const [searchValue, setSearchValue] = useState();
  const [adminData, setAdminData] = useState([]);
  //  const [showCart, setShowCart] = useState(true);
  const [filteredBooks, setFilterData] = useState();
  var [msgBooks, setMsgBooks] = useState(["Loading data..."]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [finalKeyValuePair, setFinalKeyValuePair] = useState([]);
  var [wlEmailKeyValuePair, setWLEmailKeyValuePair] = useState([]);
  const [alreadySentRR, setAlreadySentRR] = useState([]);
  const [alreadySentWL, setAlreadySentWL] = useState([]);
  var [sentRRKeyValuePair, setSentRRKeyValuePair] = useState([]);
  var [searchView, setSearchView] = useState(false);
  const onChangeSearch = (retVal) => setFilterData(retVal);
  const [requestData, setRequestData] = useState({
    Subject: "",
    BookID: 0,
    BookName: "",
    CreatedByID: 0,
    CreatedByName: "",
    CreatedForID: 0,
    CreatedForName: "",
    CreatedForEmail: "",
    TypeOfReq: 0,
    TypeOfReqName: "",
    AdminID: "",
    AdminName: "",
    FamilyID: "",
    FamilyName: "",
    ReqStatus: "1",
    ReqStatusText: "Created",
    CreateDate: "",
    ModifyDate: null,
    IsActive: 1,
    Comments: "",
  });
  var [validationText, setValidationText] = useState("Enter Family PIN");
  var [mailArray] = React.useState({
    ReaderName: "",
    Email: "",
    Mobile: "",
    BookName: "",
    ChildName: "",
  });

  useEffect(() => {
    async function fetchData() {
      var allBooks;
      console.log("------------Welcome Child BookStore----------", childData);
      // var date = utilities.getCurrentDate();

      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);

      const familyDetails = await common.getAsyncVal("FamilyDetails");
      const familyAdmin = await common.getAsyncVal("FamilyAdminData");
      setAdminData(familyAdmin);

      var filteredFamily = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 0 &&
          familyDetails.IsACTIVE == 1 &&
          familyDetails.IsReader == 1
      );

      const childIinfo = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 1 &&
          familyDetails.IsACTIVE == 1 &&
          familyDetails.IsReader == 0
      );
      // await common.getAsyncVal("ChildrenData");
      setChildItems(childIinfo);
      setFamilyArray(filteredFamily);
      setupKeyValue(filteredFamily);
      setupKeyValueEmail(filteredFamily);
      //getAllBooks(); code
      await coreService.getAllBooks().then((res) => {
        // console.log("RESPONSE DATA - GETALLBOOKS -     " , res);
        const sortedBookList = _.sortBy(res, "Name");
        allBooks = sortedBookList;
        setBookList(sortedBookList);
        // setFilterData(res);
      });
      const bookshelfData = await common.getAsyncVal("FamilyBookshelf");

      const filteredBookshelf = bookshelfData.filter((obj) =>
        obj.FamilyID.includes(loggedUserData.FamilyID)
      );
      const remainingBooks = allBooks.filter(
        (bl) => !filteredBookshelf.map((fbs) => fbs.BookID).includes(bl.BookID)
      );
      // console.log("RemainingBooks--  ", remainingBooks[3]);

      var remPublishedBook = remainingBooks.filter(
        (obj) => obj.isPublished == 1
      );
      setRemPublishedBooks(remPublishedBook);
      // console.log("Books To Buy--  ", remPublishedBook);
      setbookToBuy(remainingBooks);
      setFilterData(remainingBooks);

      getAllSentWL(childData.MemberUserID, loggedUser.token);

      if (remPublishedBook.length <= 0) {
        msgBooks =
          "Yay!  You already have access to all the books. Go to your bookshelf and enjoy!";
        setMsgBooks(
          "Yay!  You already have access to all the books. Go to your bookshelf and enjoy!"
        );
      }
    }
    fetchData();
  }, []);

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  // SearchBar filter code
  function updateSearch(criteria) {
    if (criteria) {
      setFilterData(
        bookToBuy.filter(
          (item) =>
            item.Name.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
    } else setFilterData(bookToBuy);
  }

  // For SelectListModal
  function setupKeyValue(obj) {
    //  console.log("OBJ-  ", obj);
    var name = [];
    var id = [];
    var pic = [];

    id = obj.map(function (o) {
      return o.MemberUserID;
    });
    name = obj.map(function (o) {
      return o.FullName;
    });
    pic = obj.map(function (o) {
      return o.AvatarID;
    });

    const pair = id.map((id, index) => {
      return {
        Key: id,
        Value1: name[index],
        Value2: pic[index],
      };
    });
    //  console.log("PAIR-  ", pair);
    setFamilyKeyValuePair(pair);
  }

  // validatePIN = async (readPIN) => {
  //   console.log("Captcha- ", adminData.PIN);
  //   console.log("navMode- ", navMode);
  //   if (readPIN) {
  //     readPIN == adminData.PIN
  //       ? navMode == "CHILDVIEW"
  //         ? (setExitModalVisible(false),
  //           navigation.navigate("ChildrenHome", {
  //             childData: currentlySelectedItem,
  //             AvatarID: currentlySelectedItem.AvatarID,
  //           }))
  //         : (await common.removeKey("childDataRecord"),
  //           navigation.navigate("ParentHome"))
  //       : //common.showAlertMsg("ERROR", "Try Again", "warning", 3000);
  //         setValidationText("ERROR: Wrong PIN!");
  //     // setReadCaptcha("");
  //   } else {
  //     // common.showAlertMsg("ERROR", "Family PIN Please:", "warning", 3000);
  //     setValidationText("ERROR: Missing PIN!");
  //   }
  // };

  function setupKeyValueEmail(obj) {
    var name = [];
    var email_id = [];

    email_id = obj.map(function (o) {
      return o.Email;
    });
    name = obj.map(function (o) {
      if (o.NickName == null || o.NickName == "null" || o.NickName == "")
        // Added fix for HMR-801
        return o.FullName;
      else return o.NickName;
    });

    const pair = email_id.map((email_id, index) => {
      return {
        Key: email_id,
        Value: name[index],
      };
    });
    setWLEmailKeyValuePair(pair);
    // console.log("Email pair-  ",pair);
  }

  var generateRequest = async (requestData, emailPairWL) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        var response = await coreService.generateRequest(
          reqData,
          emailPairWL,
          logUser.token
        );
        if (response.data.success === true) {
          console.log("RESPONSE-- ", response.data);
          common.showAlertMsg(
            "Add",
            "Request Sent successfully",
            "success",
            3000
          );
          setFinalKeyValuePair([]);
          return response;
        }
      }
    } catch (error) {
      console.log("ERROR--   ", error);
      if (!(error.response.status == 200)) {
        setFinalKeyValuePair([]);
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  async function addToWishlist(itemW) {
    if (adminData.LastName) {
      (requestData.CreatedForName = (
        adminData.FirstName +
        " " +
        adminData.LastName
      ).trim()),
        (requestData.AdminName = (
          adminData.FirstName +
          " " +
          adminData.LastName
        ).trim());
    } else {
      //(requestData.CreatedForName = adminData.FirstName),
      (requestData.CreatedForName = adminData.FamilyName),
        (requestData.AdminName = adminData.FirstName);
    }
    (requestData.Subject =
      childData.NickName + " has a new book on the Wishlist!"),
      (requestData.BookID = itemW.BookID),
      (requestData.BookName = itemW.Name),
      (requestData.CreatedByID = childData.MemberUserID),
      (requestData.CreatedByName = childData.NickName),
      //(requestData.CreatedForID = adminData.FamilyAdminID),
      (requestData.CreatedForID = 0), //SENDING 0 -  TO SEND THIS REQUEST TO EVERYONE IN FAMILY
      (requestData.CreatedForEmail = adminData.Email),
      (requestData.TypeOfReq = 1),
      (requestData.TypeOfReqName = "Wishlist"),
      (requestData.AdminID = adminData.FamilyAdminID),
      (requestData.FamilyID = adminData.FamilyID),
      (requestData.FamilyName = adminData.FamilyName),
      (requestData.Comments = ""),
      (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());
    console.log("WISHLIST DATA---  ", requestData);
    var resp = await generateRequest(
      JSON.stringify(requestData),
      wlEmailKeyValuePair
    );
    if (resp.data.success) {
      console.log("CHILD ID---  ", childData.MemberUserID);
      getAllSentWL(childData.MemberUserID, logUser.token);
    }
  }

  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }

  // currentlySelectedItem can be used locally also.
  function makeReadRequest(
    receivedKeyValue,
    currentlySelectedItem
    //childId, childName, requesteeId, requesteeName, email
  ) {
    (requestData.Subject =
      "Please read " + currentlySelectedItem.Name + " to me!"),
      (requestData.BookID = currentlySelectedItem.BookID),
      (requestData.BookName = currentlySelectedItem.Name),
      (requestData.CreatedByID = childData.MemberUserID),
      (requestData.CreatedByName = childData.NickName),
      (requestData.CreatedForID = receivedKeyValue.Key), // requesteeId),
      (requestData.CreatedForName = receivedKeyValue.Value1), // requesteeName),
      (requestData.TypeOfReq = 2),
      (requestData.TypeOfReqName = "ReadRequest"),
      (requestData.AdminID = adminData.FamilyAdminID),
      (requestData.AdminName = (
        adminData.FirstName +
        " " +
        adminData.LastName
      ).trim()),
      (requestData.FamilyID = adminData.FamilyID),
      (requestData.FamilyName = adminData.FamilyName),
      (requestData.Comments = ""),
      (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());

    const requesteeDetail = familyArray.filter(
      (obj) => obj.MemberUserID == receivedKeyValue.Key
    );
    // console.log("requesteeDetail---  ", requesteeDetail[0].Email);
    requestData.CreatedForEmail = requesteeDetail[0].Email;
    generateRequest(JSON.stringify(requestData), null);
  }

  var getAllSentRR = async (bookItem) => {
    try {
      const RR_Data = {
        BookId: bookItem.BookID,
        CreatedById: childData.MemberUserID,
      };
      await coreService.getSentRR(RR_Data, logUser.token).then((res) => {
        //console.log("RESPONSE DATA - GET ALL RR -     " , res.data);
        // setAlreadySentRR(res.data);
        var pairRR = setupKeyValueSentRR(res.data);

        var remainingList = familyKeyValuePair.filter(
          (x) => !pairRR.find((y) => y.Key === x.Key)
        );
        console.log("remainingList--- ", remainingList);
        setFinalKeyValuePair(remainingList);

        setModalVisible(true);
      });
    } catch (error) {
      console.log("ERROR--- ", error);
      if (error.response.status != 200) {
        common.showAlertMsg("ERROR", error, "warning", 3000);
      }
    }
  };

  var getAllSentWL = async (childId, token) => {
    try {
      await coreService.getSentWL(childId, token).then((res) => {
        setAlreadySentWL(res.data);
      });
    } catch (error) {
      console.log("ERROR--- ", error);
      if (error.response.status != 200) {
        common.showAlertMsg("ERROR", error, "warning", 3000);
      }
    }
  };

  // For SelectListModal
  function setupKeyValueSentRR(obj) {
    var name = [];
    var id = [];

    id = obj.map(function (o) {
      return o.CreatedForId;
    });
    name = obj.map(function (o) {
      return o.CreatedForName;
    });

    const pair = id.map((id, index) => {
      return {
        Key: id,
        Value: name[index],
      };
    });
    return pair;
  }

  // var sendInvitation = async (email, reqData) => {
  //   try {
  //     mailArray.ReaderName = reqData.CreatedForName;
  //     mailArray.BookName= reqData.BookName,
  //     mailArray.ChildName= reqData.CreatedByName,
  //     mailArray.Email = email;
  //     var responseInvite = await coreService.sendInvitation(mailArray, logUser.token);
  //     if (responseInvite.status == 200) {
  //       common.showAlertMsg(
  //         "Success",
  //         "E-Mail sent successfully to the Reader",
  //         "success",
  //         3000
  //       );
  //     }
  //   } catch (error) {
  //     if (error.responseInvite.status != 200) {
  //       common.showAlertMsg("ERROR", error, "warning", 3000);
  //     }
  //   }
  // };

  function renderMyBookSection(myBooks) {
    const renderItem = ({ item, index }) => {
      var imgDir = "book-photos/" + item.ImagePath + "/" + "COVERFRONT.jpg";
      var imageLocalPath =
        "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir;
      return (
        <View>
          {item.isPublished ? (
            <View style={{ marginLeft: 8 }}>
              {/* Book Cover */}
              <TouchableOpacity
                style={{
                  paddingRight: SIZES.padding,
                }}
                onPress={() =>
                  navigation.navigate("BookDetail", {
                    bookItem: item,
                    bookList,
                    childItem: childData,
                    parentScreen: "ChildView-Bookstore",
                  })
                }
              >
                <Image
                  source={{ uri: imageLocalPath }}
                  resizeMode="cover"
                  style={{
                    marginLeft: SIZES.paddingLow,
                    width: 180 * em,
                    // minWidth: 180,
                    height: 180 * em,
                    borderRadius: 20 * em,
                  }}
                />
              </TouchableOpacity>
              {/* Book Info */}
              {/* <View style={{ marginLeft: SIZES.margin3 }}>
                <Text
                  style={{
                    marginTop: SIZES.radius,
                    paddingRight: SIZES.padding,
                    ...FONTS.h3,
                    color: COLORS.white,
                    maxWidth: 180 * em,
                  }}
                  numberOfLines={1}
                >
                  {item.Name}
                </Text>
              </View> */}

              <View
                style={{
                  marginLeft: SIZES.margin2,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                {alreadySentWL.find((key) => key.BookId == item.BookID) ? (
                  <View>
                    <Image
                      source={icons.heart_fill_icon}
                      style={{
                        width: 30 * em,
                        height: 30 * em,
                        margin: 10 * em,
                        tintColor: "#34adff",
                      }}
                    />
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={() => {
                      addToWishlist(item);
                    }}
                  >
                    <Image
                      source={icons.heart_icon}
                      style={{
                        width: 30 * em,
                        height: 30 * em,
                        margin: 10 * em,
                        tintColor: COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                )}
                {/*  <TouchableOpacity
                  onPress={() => {
                    // setModalVisible(true);
                    setCurrentlySelectedItem(item);
                    getAllSentRR(item);
                  }}
                >
                  <Image
                    source={icons.read_req_icon}
                    style={{
                      marginLeft: SIZES.radius,
                      width: 30,
                      height: 30,
                      tintColor: COLORS.white,
                    }}
                  />
                </TouchableOpacity> */}
              </View>
            </View>
          ) : null}
        </View>
      );
    };

    return (
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View>
          <View
            style={{
              paddingHorizontal: SIZES.padding,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <View
              style={{
                flexDirection: "row", //marginRight:60*em
              }}
            >
              <TouchableOpacity
                style={{
                  marginHorizontal: SIZES.paddingLow,
                }}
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

              <Image
                source={
                  childData.AvatarID == null || childData.AvatarID == "1"
                    ? icons.child3_icon
                    : { uri: userImagePath + childData.AvatarID }
                }
                style={{
                  marginTop: 4 * em,
                  width: 35 * em,
                  height: 35 * em,
                  backgroundColor: COLORS.royalBlue,
                  borderRadius: (35 * em) / 2,
                }}
              />
              <Text
                style={{
                  ...FONTS.h2,
                  color: COLORS.white,
                  marginLeft: SIZES.radiusLow,
                  marginTop: 2 * em,
                }}
              >
                {childData.NickName}
              </Text>
            </View>

            {/* Child Switch Modal */}
            <View
              style={{
                flexDirection: "row", //marginRight:60*em
              }}
            >
              <Modal
                isVisible={childModalVisible}
                onSwipeComplete={() => {
                  setChildModalVisible(!childModalVisible);
                }}
                swipeDirection="right"
                onBackdropPress={() => {
                  setChildModalVisible(!childModalVisible);
                }}
                animationIn="slideInRight"
                animationOut="slideOutRight"
                backdropOpacity={0.1}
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
                          setChildModalVisible(!childModalVisible);
                          // console.log("SELECTED MODAL ITEM--  ", item)
                          setNavMode("CHILDVIEW");
                          setCurrentlySelectedItem(item);
                          setExitModalVisible(true);
                          // navigation.navigate("ChildrenHome", { childData: item, AvatarID: item.AvatarID });
                          getAllSentWL(item.MemberUserID, logUser.token);
                        }}
                      >
                        <View
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            flexDirection: "column",
                          }}
                        >
                          <View
                            key={item.MemberUserID}
                            style={[
                              styles.modalItem,
                              { backgroundColor: "white", height: 110 * hm },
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
                                width: 30 * em,
                                height: 30 * em,
                                backgroundColor: COLORS.royalBlue,
                                borderRadius: (30 * em) / 2,
                              }}
                            />
                            <Text style={[styles.modalText]}>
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
              {/* <TouchableOpacity
                style={{
                  alignSelf: "flex-end",
                  marginBottom: 4 * em,
                  // marginLeft: SIZES.base,
                  // marginRight: SIZES.base,
                  backgroundColor: COLORS.black,
                }}
                onPress={() => {
                  setChildModalVisible(true);
                  // setModalVisible(true);
                }}
              >
                <Image
                  source={icons.child_icon}
                  style={{
                    //  marginLeft: SIZES.radius,
                    width: 40 * em,
                    height: 40 * em,
                    backgroundColor: COLORS.lightBlue,
                    // borderRadius: 30 / 2,
                  }}
                />
              </TouchableOpacity> */}
            </View>
            <View
              style={{
                // paddingHorizontal: SIZES.padding,
                flexDirection: "row",
                justifyContent: "space-evenly",
              }}
            >
              <View
                style={{
                  justifyContent: "center",
                }}
              >
                {/* {searchView ?
            <Searchbar
              value={filteredBooks}
              updateSearch={updateSearch}
              onChangeText={onChangeSearch}
              //style={{ marginright: 10*em }}
            />
         :
         <TouchableOpacity style={styles.vwSearch}
         onPress={() => setSearchView(true)}
         >
         <Image
           style={styles.icSearch}
           source={require("../assets/icons/search_icon.png")}
         />
         </TouchableOpacity>
          } */}
              </View>
              {/*  <TouchableOpacity
          style={{
             marginTop: 4 * em,
            marginRight: SIZES.radius,
            backgroundColor: COLORS.black,
            // ...Platform.select({
            //   ios: { zIndex: 350 },
            //   android: { elevation: 300 },
            // }),
          }}
          onPress={() =>
           { navigation.navigate("ParentHome");          
          }
        }
        >
          <Image
            source={icons.cart_icon}
            resizeMode="cover"
            style={{
              width: 30,
              height: 26,
             // marginBottom: 2,
              backgroundColor: COLORS.black,
              tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity> */}

              {/*   <TouchableOpacity
                style={{
                  // borderRadius: SIZES.radius,
                  // borderColor: COLORS.white,
                  // borderWidth: 2,
                  backgroundColor: COLORS.black, // marginTop: SIZES.base
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    android: { elevation: 300 },
                  }),
                }}
                //  onPress={() => drawerOpen()}
                onPress={() => {
                  navigation.navigate("BookShelf", { childData: childData });
                  setSearchView(false);
                }}
              >
                <Image
                  source={icons.book_shelf_icon}
                  resizeMode="cover"
                  style={{
                    width: 33 * em,
                    height: 33 * em,
                    // backgroundColor: COLORS.black,
                    //  tintColor: COLORS.royalBlue,
                  }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  marginTop: 4 * em,
                  marginLeft: SIZES.paddingLow,
                  backgroundColor: COLORS.black,
                  // ...Platform.select({
                  //   ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                  // }),
                }}
                onPress={() => {
                  setExitModalVisible(true);
                  setNavMode("PARENTVIEW");
                  setValidationText("Enter Family PIN");
                  // navigation.navigate("ParentHome");
                }}
              >
                <Image
                  source={icons.exitBlue_icon}
                  resizeMode="cover"
                  style={{
                    width: 30,
                    height: 26,
                    // marginBottom: 2,
                    backgroundColor: COLORS.black,
                    // tintColor: COLORS.lightRed,
                  }}
                />
              </TouchableOpacity> */}
            </View>
          </View>

          {myBooks && myBooks.length > 0 ? (
            <View style={{ flex: 1, marginTop: SIZES.paddingLow }}>
              <Text
                style={{
                  color: COLORS.white,
                  marginLeft: 32 * em,
                  marginBottom: 24 * hm,
                }}
              >
                Bookstore shows preview of books available when subscribed.
              </Text>
              {remPublishedBooks && remPublishedBooks.length > 0 ? (
                <FlatList
                  removeClippedSubviews={true}
                  data={myBooks}
                  renderItem={renderItem}
                  keyExtractor={(item) => `${item.BookID}`}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                />
              ) : (
                <Text
                  style={[
                    styles.textInput2,
                    {
                      color: COLORS.amazonGreen,
                      marginTop: H / 3,
                      alignSelf: "center",
                    },
                  ]}
                >
                  Yippee... All Books Are Available in Your BookShelf.
                </Text>
              )}
            </View>
          ) : (
            <Text
              style={[
                styles.textInput2,
                {
                  color: COLORS.amazonGreen,
                  marginTop: H / 3,
                  alignSelf: "center",
                },
              ]}
            >
              {msgBooks}
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* Body Section */}
      <ScrollView style={{ marginTop: SIZES.radius }}>
        {/* Books Section */}
        <View>{renderMyBookSection(filteredBooks)}</View>

        {/*  <SelectListModal
          ModalClosed={OnModalClosed}
          isVisible={modalVisible}
          item={finalKeyValuePair}
          OnSelectionChanged={makeReadRequest}
          currentlySelectedItem={currentlySelectedItem}
        /> */}
      </ScrollView>
    </View>
  );
};

export default BookStoreChild;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    zIndex: 0,
  },
  animatedBox: {
    flex: 1,
    backgroundColor: "#38C8EC",
    padding: 10,
  },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F04812",
  },
  textInput: {
    height: 90 * hm,
    width: 150 * em,
    marginTop: 20 * hm,
    marginRight: 16 * em,
    marginLeft: 16 * em,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    fontSize: 30,
    color: "#0600d7",
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  textInput2: {
    ...FONTS.h4,
    flex: 1,
    fontSize: 18,
    color: COLORS.lightGray4,
    paddingTop: 4 * hm,
    backgroundColor: COLORS.black,
    justifyContent: "center",
    // {color: COLORS.white, alignSelf:"center"}
  },
  // MODAL STYLE
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    //paddingVertical: 2 * hm,
    fontWeight: "bold",
    fontSize: 17,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
    alignItems: "center",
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
    marginTop: SIZES.paddingLow,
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

  // Exit Modal style
  exitModalView: {
    margin: 20,
    // backgroundColor: COLORS.black,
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

  exitModalItem: {
    paddingVertical: 16 * hm,
    backgroundColor: COLORS.lightGray,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    padding: SIZES.padding,
    flexDirection: "row",
    // justifyContent:"space-around",
    //padding:4,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderBottomWidth: 1,
    borderRadius: 8,
  },
  vwSearch: {
    flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.radius,
  },
  icSearch: {
    alignSelf: "center",
    justifyContent: "center",
    // marginLeft:2,
    // height: 35*hm,
    // width: 19*em,
    height: 25,
    width: 25,
    backgroundColor: COLORS.black,
  },
});
