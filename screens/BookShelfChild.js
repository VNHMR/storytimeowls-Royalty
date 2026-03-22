import React from "react";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  FlatList,
} from "react-native";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import config from "../config.json";
import _ from "underscore";
import SelectListModal from "./SelectListModal";

const BookShelfChild = ({ route, navigation }) => {
  var [appDocPath] = useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );
  var [appBookPath] = React.useState(appDocPath + "book-photos/");
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { childData } = route.params;
  // var [familyArray, setFamilyArray] = useState([]);
  var [familyDetails, setFamilyDetails] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [bookList, setBookList] = useState([]);
  var [familyBookshelf, setFamilyBookshelf] = useState([]);
  var [childBookshelf, setChildBookshelf] = useState([]);
  var [msgBooks, setMsgBooks] = useState(["Loading data..."]);
  var [bookshelf, setBookshelf] = useState([]);
  //var [bookToBuy, setbookToBuy] = useState([]);
  var [state, setState] = useState();
  const [searchValue, setSearchValue] = useState();
  const [adminData, setAdminData] = useState([]);
  //  const [showCart, setShowCart] = useState(true);
  const [filteredBooks, setFilterData] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [finalKeyValuePair, setFinalKeyValuePair] = useState([]);
  var [wlEmailKeyValuePair, setWLEmailKeyValuePair] = useState([]);
  const [alreadySentRR, setAlreadySentRR] = useState([]);
  const [alreadySentWL, setAlreadySentWL] = useState([]);
  var [sentRRKeyValuePair, setSentRRKeyValuePair] = useState([]);
  var [searchView, setSearchView] = useState(false);
  const onChangeSearch = (retVal) => setFilterData(retVal);
  const [readCaptcha, setReadCaptcha] = useState(0);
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
  var [mailArray] = React.useState({
    ReaderName: "",
    Email: "",
    Mobile: "",
    BookName: "",
    ChildName: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    setLogUser(loggedUser);
    setUserData(loggedUserData);

    await getFamilyDetails(loggedUser.token, loggedUserData.FamilyID);
    const familyAdmin = await common.getAsyncVal("FamilyAdminData");
    setAdminData(familyAdmin);

    await getAllBooksNBookshelf(loggedUserData);
    await getChildBookshelfData(childData.MemberUserID, loggedUser.token);
  }
  useEffect(() => {
    if (finalKeyValuePair.length > 0) {
      //setModalVisible(true)
      console.log("Inside Bookshelf Child useeffect ", finalKeyValuePair);
      setTimeout(() => setModalVisible(true), 300);
    }
  }, [finalKeyValuePair]);
  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  const getAllBooksNBookshelf = async (loggedUserData) => {
    try {
      await coreService.getAllBooks().then((res) => {
        const sortedBookList = _.sortBy(res, "Name");
        // console.log("RESPONSE DATA - GETALLBOOKS -     " , res);
        setBookList(sortedBookList);
        // setFilterData(res);
      });
      //Bookshelf Setup
      const bookshelfData = await common.getAsyncVal("FamilyBookshelf");
      // const sortedBookShelf = _.sortBy( bookshelfData, 'BookName' );
      const filteredBookshelf = bookshelfData.filter(
        (obj) => obj.FamilyID == loggedUserData.FamilyID
      );
      setFamilyBookshelf(bookshelfData);

      // console.log("My Family Bookshelf---  ", bookshelfData);
      setBookshelf(bookshelfData);
      setFilterData(bookshelfData);
      if (bookshelfData.length <= 0) {
        msgBooks = "No Book Found";
        setMsgBooks("No Book Found");
      }
    } catch (error) {
      console.log("ERROR -     ", error);
    }
  };

  const getChildBookshelfData = async (childId, token) => {
    try {
      await coreService
        .getChildBookShelf(childId, token)
        .then((res) => {
          setChildBookshelf(res.data);
          // console.log("getChildBookshelfData--  ", res.data);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      var apiResponse = await coreService.getFamilyDetails(Token, FamilyID);
      await common.setAsyncVal("CompleteFamilyDetail", apiResponse.data);
      const familyDetails = apiResponse.data.filter((obj) => obj.IsACTIVE == 1);
      await common.setAsyncVal("FamilyDetails", familyDetails);

      var filteredFamily = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 0 &&
          familyDetails.IsACTIVE == 1 &&
          familyDetails.IsReader == 1
      );

      setFamilyDetails(filteredFamily);
      setupKeyValue(filteredFamily);
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  // SearchBar filter code
  function updateSearch(criteria) {
    if (criteria) {
      setFilterData(
        bookshelf.filter(
          (item) =>
            item.Name.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
    } else setFilterData(bookshelf);
  }

  // For SelectListModal
  function setupKeyValue(obj) {
    //  console.log("OBJ-  ", obj);
    var name = [];
    var id = [];
    var pic = [];
    var fullName = [];

    id = obj.map(function (o) {
      return o.MemberUserID;
    });
    name = obj.map(function (o) {
      if (o.NickName == "null" || o.NickName == "" || o.NickName == null)
        return o.FullName;
      else return o.NickName;
    });
    pic = obj.map(function (o) {
      return o.AvatarID;
    });
    fullName = obj.map(function (o) {
      return o.FullName;
    });
    const pair = id.map((id, index) => {
      return {
        Key: id,
        Value1: name[index],
        Value2: pic[index],
        Value3: fullName[index],
      };
    });
    //  console.log("PAIR-  ", pair);
    setFamilyKeyValuePair(pair);
  }

  // function setupKeyValueEmail(obj) {
  //   var name = [];
  //   var email_id = [];

  //   email_id = obj.map(function (o) {
  //     return o.Email;
  //   });
  //   name = obj.map(function (o) {
  //     return o.NickName;
  //   });

  //   const pair = email_id.map((email_id, index) => {
  //     return {
  //       Key: email_id,
  //       Value: name[index],
  //     };
  //   });
  //   setWLEmailKeyValuePair(pair);
  //  // console.log("Email pair-  ",pair);
  // }

  var generateRequest = async (requestData, emailPairWL) => {
    try {
      //  console.log("TOKEN-- ", logUser.token);
      //console.log("CHILD ID---  ", childData.MemberUserID)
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

  //  async function addToWishlist(itemW) {
  //     if (adminData.LastName) {
  //       (requestData.CreatedForName = (
  //         adminData.FirstName +
  //         " " +
  //         adminData.LastName
  //       ).trim()),
  //         (requestData.AdminName = (
  //           adminData.FirstName +
  //           " " +
  //           adminData.LastName
  //         ).trim());
  //     } else {
  //       //(requestData.CreatedForName = adminData.FirstName),
  //       (requestData.CreatedForName = adminData.FamilyName),
  //         (requestData.AdminName = adminData.FirstName);
  //     }
  //     (requestData.Subject =
  //       childData.NickName + " has a new book on the Wishlist!"),
  //       (requestData.BookID = itemW.BookID),
  //       (requestData.BookName = itemW.Name),
  //       (requestData.CreatedByID = childId),
  //       (requestData.CreatedByName = childName),
  //       //(requestData.CreatedForID = adminData.FamilyAdminID),
  //       (requestData.CreatedForID = 0), //SENDING 0 -  TO SEND THIS REQUEST TO EVERYONE IN FAMILY
  //       (requestData.CreatedForEmail = adminData.Email), // TODO: Add all readers of family
  //       (requestData.TypeOfReq = 1),
  //       (requestData.TypeOfReqName = "Wishlist"),
  //       (requestData.AdminID = adminData.FamilyAdminID),
  //       (requestData.FamilyID = adminData.FamilyID),
  //       (requestData.FamilyName = adminData.FamilyName),
  //       (requestData.Comments = ""),
  //       (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());
  //      console.log("WISHLIST DATA---  ", requestData);
  //   var resp = await  generateRequest(JSON.stringify(requestData), wlEmailKeyValuePair);
  //   if (resp.data.success)
  //   { console.log("CHILD ID---  ", childData.MemberUserID);
  //     getAllSentWL(childData.MemberUserID, logUser.token); }
  //   }
  // var getAllSentWL = async (childId, token) => {
  //   try {
  //     await coreService.getSentWL(childId, token).then((res) => {
  //       setAlreadySentWL(res.data);
  //     });
  //   } catch (error) {
  //     console.log("ERROR--- ", error);
  //     if (error.response.status != 200) {
  //       common.showAlertMsg("ERROR", error, "warning", 3000);
  //     }
  //   }
  // };

  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
    setFinalKeyValuePair([]);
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
      (requestData.CreatedForName = receivedKeyValue.Value3), // requesteeName),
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

    const requesteeDetail = familyDetails.filter(
      (obj) => obj.MemberUserID == receivedKeyValue.Key
    );
    // console.log("requesteeDetail---  ", requesteeDetail[0].Email);
    requestData.CreatedForEmail = requesteeDetail[0].Email;
    generateRequest(JSON.stringify(requestData), null);
  }
  const sleep = (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
  };
  var getAllSentRROperation = async (bookItem, mode) => {
    try {
      const RR_Data = {
        BookId: bookItem.BookID,
        CreatedById: childData.MemberUserID,
      };
      await coreService.getSentRR(RR_Data, logUser.token).then((res) => {
        // console.log("RESPONSE DATA - GET ALL RR -     " , res.data);
        // setAlreadySentRR(res.data);
        var pairRR = setupKeyValueSentRR(res.data);

        var remainingList = familyKeyValuePair.filter(
          (x) => !pairRR.find((y) => y.Key === x.Key)
        );

        if (mode == "Request") {
          // console.log("remainingList--- ", remainingList);
          setFinalKeyValuePair(remainingList); // No need to set this if we are navigating away. HMR-755
          if (remainingList.length > 0) {
            //sleep(500); // Adding sleep as Token Modal gets before the Loader disappears leading to Modal conflict in IoS
            //setModalVisible(true);
          } else {
            common.showAlertMsg(
              "Info",
              "All readers have been invited.",
              "info",
              3000
            );
          }
          // console.log("### SentRRKeyValuePair--- ", pairRR);
        } else {
          const selectedItem = childBookshelf.filter(
            (o) => o.BookID === bookItem.BookID
          );
          navigation.navigate("ModeSelectionChild", {
            childData: childData,
            bookItem: bookItem,
            currentSelectedItem: selectedItem[0],
            //  remainingList: remainingList,
          });
          // console.log("### selectedItem--- ", selectedItem);
          // navigation.navigate("InnerBookshelf", {
          //   childData: childData,
          //   bookItem: bookItem,
          //   currentSelectedItem: selectedItem[0],
          //   remainingList: remainingList,
          // });
        }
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
    var avatar;
    const renderItem = ({ item, index }) => {
      var imgDir = "book-photos/" + item.ImagePath + "/" + "COVERFRONT.jpg";
      var imageLocalPath =
        "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir;
      return (
        <View style={{}}>
          {/* {item.isPublished ? ( */}
          <View
            style={{
              marginHorizontal: 2 * em,
              width: 170 * em,
              backgroundColor: COLORS.black,
            }}
          >
            {/* Book Cover */}
            <TouchableOpacity
              onPress={() => {
                // setCurrentlySelectedItem(item);
                getAllSentRROperation(item, "Navigate");
              }}
            >
              <Image
                key={index}
                source={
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
                  marginLeft: SIZES.paddingLow,
                  width: 150 * em,
                  // minWidth: 180,
                  height: 150 * em,
                  borderRadius: 15 * em,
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
                //  backgroundColor:COLORS.primary,
                marginTop: SIZES.base,
                marginRight: SIZES.base,
                marginLeft: 16 * em,
                flexDirection: "row",
                width: 150 * em,
              }}
            >
              <View style={{ alignItems: "flex-start" }}>
                <TouchableOpacity
                  onPress={() => {
                    // setModalVisible(true);
                    setCurrentlySelectedItem(item);
                    getAllSentRROperation(item, "Request");
                  }}
                >
                  <Image
                    source={icons.read_req_icon}
                    style={{
                      justifyContent: "flex-start",
                      alignSelf: "flex-start",
                      marginTop: SIZES.base,
                      marginRight: 4 * em,
                      width: 33 * em,
                      height: 33 * em,
                      // tintColor: COLORS.white,
                    }}
                  />
                </TouchableOpacity>
              </View>
              <View
                style={{
                  //  backgroundColor:COLORS.black,
                  marginTop: SIZES.base,
                  marginRight: SIZES.base,
                  marginLeft: 4 * em,
                  flexDirection: "row",
                  alignItems: "center",
                  width: 102 * em,
                  maxWidth: 102 * em,
                  flexWrap: "wrap",
                }}
              >
                {/* Reader's Avatar Code */}
                {_.filter(childBookshelf, (o) => o.BookID === item.BookID).map(
                  (obj, j) =>
                    obj.CreatedForID.split(",").map((av, avIndex) =>
                      familyDetails
                        .filter((fd) => fd.MemberUserID == av.trim())
                        .map((ab, i) => (
                          <View
                            style={{
                              marginRight: 4 * em,
                              paddingBottom: 4 * em,
                            }}
                            key={avIndex}
                          >
                            <Image
                              source={
                                ab.AvatarID == 1 || ab.AvatarID == null
                                  ? icons.user_icon
                                  : { uri: userImagePath + ab.AvatarID }
                              }
                              style={{
                                //  marginLeft: SIZES.radius,
                                width: 30 * em,
                                height: 30 * em,
                                backgroundColor: COLORS.black,
                                borderRadius: (30 * em) / 2,
                              }}
                            />
                          </View>
                        ))
                    )
                )}
              </View>
            </View>
          </View>
          {/* ) : null} */}
        </View>
      );
    };

    return (
      <View style={{ flex: 1 }}>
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
              flexDirection: "row", //marginRight:60*em
            }}
          >
            <TouchableOpacity
              style={{
                marginHorizontal: SIZES.paddingLow,
              }}
              onPress={
                () =>
                  navigation.navigate("ChildrenHome", {
                    childData: childData,
                  })
                //navigation.goBack()
              }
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
                // textTransform: "capitalize",
                marginTop: 8 * hm,
              }}
            >
              {childData.NickName.charAt(0).toUpperCase() +
                childData.NickName.slice(1)}
              's Bookshelf
              {/* {childData.NickName}'s Book Shelf */}
            </Text>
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

              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.black /* marginTop: SIZES.base */,
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    android: { elevation: 300 },
                  }),
                }}
                onPress={() => {
                  //  navigation.goBack()
                }}
              >
                {/* <Image
                source={icons.bookstore_icon}
                resizeMode="cover"
                style={{
                  width: 30,
                  height: 35,
                  backgroundColor: COLORS.white,
                  //  tintColor: COLORS.royalBlue,
                }}
              /> */}
              </TouchableOpacity>
            </View>
            {/*  <TouchableOpacity
              style={{
                backgroundColor: COLORS.black ,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  android: { elevation: 300 },
                }),
              }}
              //  onPress={() => drawerOpen()}
              onPress={() =>
                {navigation.navigate("BookShelf", { childData: childData })
                setSearchView(false)}
              }
            >
              <Image
                source={icons.book_shelf_icon}
                resizeMode="cover"
                style={{
                  width: 30,
                  height: 35,
                  // backgroundColor: COLORS.black,
                  //  tintColor: COLORS.royalBlue,
                }}
              />
            </TouchableOpacity> */}
          </View>
        </View>

        {/* Books */}
        <View style={{ flex: 1, marginTop: SIZES.paddingLow }}>
          {myBooks && myBooks.length > 0 ? (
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
                { color: COLORS.amazonGreen, alignSelf: "center" },
              ]}
            >
              {msgBooks}
              {/*  No Book Found */}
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
        <SelectListModal
          ModalClosed={OnModalClosed}
          isVisible={modalVisible}
          item={finalKeyValuePair}
          OnSelectionChanged={makeReadRequest}
          currentlySelectedItem={currentlySelectedItem}
        />
      </ScrollView>
    </View>
  );
};

export default BookShelfChild;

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
    width: 250 * em,
    marginTop: 20 * hm,
    marginRight: 16 * em,
    marginLeft: 16 * em,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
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
  // ---- Modal style ----
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    // opacity:"100%",
    // backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
    //alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 0.5,
  },
  button: {
    height: 70 * hm,
    marginTop: 20 * hm,
    backgroundColor: COLORS.primary,
    width: 50 * em,
    borderRadius: SIZES.radiusLow,
    // paddingHorizontal:2
    // marginBottom:0
  },

  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    paddingVertical: 2,
    paddingLeft: 7,
    fontWeight: "bold",
    alignSelf: "center",
    color: COLORS.white,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
  },
  modalItem: {
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderBottomWidth: 1,
    borderRadius: 8,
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
    marginRight: 16 * em,
  },
  icSearch: {
    alignSelf: "center",
    justifyContent: "center",
    padding: 2,
    // height: 35*hm,
    // width: 19*em,
    height: 20,
    width: 20,
    backgroundColor: COLORS.black,
  },
});
