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
  SafeAreaView,
} from "react-native";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { zip, unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import RNFS, { exists } from "react-native-fs";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import config from "../config.json";
import _ from "underscore";

const InnerBookshelfParent = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { bookItem } = route.params;
  const { familyID } = route.params;
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [bookList, setBookList] = useState([]);
  var [requesteeList, setRequesteeList] = useState();
  var [remChild, setRemChild] = useState([]);
  var [childDetails, setchildDetails] = useState([]);
  var [adminData, setAdminData] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [finalKeyValuePair, setFinalKeyValuePair] = useState([]);
  var [appDocPath] = useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );
  var [appRecPath] = React.useState(appDocPath + "Recordings/");
  var [appBookPath] = React.useState(appDocPath + "book-photos/");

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

  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");

      setLogUser(loggedUser);
      setUserData(loggedUserData);

      if (familyID == loggedUserData.FamilyID) {
        const familyDetail = await common.getAsyncVal("FamilyDetails");
        const familyAdmin = await common.getAsyncVal("FamilyAdminData");
        setAdminData(familyAdmin);

        var filteredFamily = familyDetail.filter(
          (familyDetails) =>
            familyDetails.IsChildren == 1 &&
            familyDetails.IsACTIVE == 1 &&
            familyDetails.IsReader == 0
        );
        childDetails = filteredFamily;
        setchildDetails(filteredFamily);
        //  await setupKeyValue(filteredFamily);
      } else {
        await getFamilyDetails(loggedUser.token, familyID);
        await getFamilyAdmin(loggedUser.token, familyID);
      }
      await getAllReceivedRROperation(
        loggedUser.token,
        bookItem,
        loggedUserData,
        familyID
      );
    }
    fetchData();
  }, []);

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  var getAllReceivedRROperation = async (
    token,
    bookItem,
    userData,
    familyID
  ) => {
    try {
      await coreService
        .getReceivedRR(bookItem.BookID, userData.UserID, familyID, token)
        .then((res) => {
          console.log("RESPONSE DATA - GET ALL RR -     ", res.data);
          setRequesteeList(res.data);

          const result = childDetails.filter(
            ({ MemberUserID: id1 }) =>
              !res.data.some(({ CreatedById: id2 }) => id2 === id1)
          );
          // console.log("remainingList--- ", result);
          setRemChild(result);
        });
    } catch (error) {
      console.log("ERROR--- ", error);
      if (error.response.status != 200) {
        common.showAlertMsg("ERROR", error, "warning", 3000);
        common.callWriteLog(error, "Error in getAllReceivedRROperation");
      }
    }
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      await coreService.getFamilyDetails(Token, FamilyID).then((res) => {
        //  const filteredFamily = res.data.filter((obj) => obj.IsACTIVE == 1);

        const childItems = res.data.filter(
          (familyDetails) =>
            familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
        );
        childDetails = childItems;
        setchildDetails(childItems);
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "LOGIN - getFamilyDetails");
    }
  };

  const getFamilyAdmin = async (Token, FamilyID) => {
    try {
      await coreService.getFamily(Token, FamilyID).then((res) => {
        console.log("adminData- ", adminData);
        adminData = res.data[0];
        setAdminData(res.data[0]);
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "LOGIN - getFamilyAdmin");
    }
  };

  var generateRequest = async (requestData, emailPairWL) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        await coreService
          .generateRequest(reqData, emailPairWL, logUser.token)
          .then(async (response) => {
            //  console.log("RR RESPONSE-- ", response.data);
            common.showAlertMsg(
              "Add",
              "Request Sent successfully",
              "success",
              3000
            );
            await getAllReceivedRROperation(
              logUser.token,
              bookItem,
              userData,
              familyID
            );
          });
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
        common.callWriteLog(error, "Error in generateRequest");
      }
    }
  };

  function makeReadRequest(childItem, bookItem) {
    (requestData.Subject = "Please read " + bookItem.Name + " to me!"),
      (requestData.BookID = bookItem.BookID),
      (requestData.BookName = bookItem.Name),
      (requestData.CreatedByID = childItem.MemberUserID),
      (requestData.CreatedByName = childItem.NickName),
      (requestData.CreatedForID = userData.UserID),
      (requestData.CreatedForName = userData.FullName),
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
      (requestData.CreatedForEmail = userData.Email),
      (requestData.Comments = ""),
      (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());

    // const requesteeDetail = childDetails.filter((obj) => obj.MemberUserID == childItem.MemberUserID);         // HMR-726 fixes
    // requestData.CreatedForEmail = requesteeDetail[0].Email;
    // console.log("################### requestee Detail - ", requesteeDetail);
    console.log("requestData - ", requestData);
    generateRequest(JSON.stringify(requestData), null);
  }

  var updateRequestStatus = async (requestID, reqStatus, reqStatusText) => {
    try {
      console.log(
        "INSIDE UPDATE STATUS  -- ",
        requestID,
        reqStatus,
        reqStatusText
      );
      if (requestID) {
        await coreService
          .updateRequestStatus(
            logUser.token,
            requestID,
            reqStatus,
            reqStatusText
          )
          .then(async (resp) => {
            if (resp.data.isSuccess == true) {
              await getAllReceivedRROperation(
                logUser.token,
                bookItem,
                userData,
                familyID
              );
              common.showAlertMsg(
                "Success",
                "Kindly start Re-recording",
                "success",
                3000
              );
            }
          });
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

  const takeReqAction = async (reqItem) => {
    if (reqItem.ReqStatusText == "Created") {
      common.showAlertMsg("Info", "Kindly start recording...", "info", 3000);
    } else if (
      reqItem.ReqStatusText == "Accepted" ||
      reqItem.ReqStatusText == "Re-record"
    ) {
      common.showAlertMsg("Info", "Kindly resume recording...", "info", 3000);
    } else if (reqItem.ReqStatusText == "Completed") {
      await updateRequestStatus(reqItem.RequestID, 10, "Re-record");
    } else {
      console.log("else - Path not exist");
    }
  };

  function renderRecordingList(List) {
    const renderItem = ({ item, index }) => {
      return (
        <View
          style={{
            width: 110,
            alignItems: "center",
            marginLeft: 8 * em,
            marginRight: 8 * em,
          }}
          key={item.RequestID}
        >
          <Image
            source={
              item.AvatarID == 1 || item.AvatarID == null
                ? icons.user_icon
                : { uri: userImagePath + item.AvatarID }
            }
            resizeMode="cover"
            style={{
              marginLeft: SIZES.base,
              width: 60 * em,
              height: 60 * em,
              borderRadius: (60 * em) / 2,
            }}
          />
          <View style={{ marginLeft: SIZES.base }}>
            <Text
              style={{
                marginTop: SIZES.base,
                ...FONTS.h3,
                color: COLORS.white,
              }}
              numberOfLines={1}
            >
              {item.CreatedByName}
            </Text>
          </View>

          {/*  <View
                style={{
                  marginRight: SIZES.base,
                  marginLeft: 16 * em,
                  flexDirection: "row",
                  alignItems: "center",
                //  width: 175
                }}
              >
                 <TouchableOpacity
                  onPress={() => {
                      console.log("CurrentlySelectedItem--  ", item);
                    //  setCurrentlySelectedItem(item);
                    // // getAllSentRROperation(item, "Request");
                     makeReadRequest(item, bookItem);
                  }}
                >
                  <Image
                    source={icons.read_req_icon}
                    style={{
                      marginLeft: SIZES.radius,
                      width: 30,
                      height: 30,
                      opacity: 100,
                      tintColor: COLORS.white,
                    }}
                  />
                </TouchableOpacity>
              </View> */}

          {/* Button Logic */}

          {/*             {
            item.ReqStatus !== "1" &&
            item.ReqStatus !== "7" ? (
              <Text style={styles.acceptedStatus}>Request Accepted</Text>
            ) : ( */}
          <View
            style={{
              flexDirection: "column",
              marginTop: SIZES.base,
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              style={[
                styles.button,
                {
                  alignSelf: "center",
                  marginLeft: SIZES.radius,
                  backgroundColor:
                    item.ReqStatus == "1"
                      ? COLORS.royalBlue
                      : item.ReqStatus == "7"
                      ? COLORS.lightRed
                      : COLORS.grouponGreen,
                },
              ]}
              onPress={async () => {
                await takeReqAction(item);
                await navigation.navigate("ReadRequestParent", {
                  // Added fix for HMR-769 then HMR-789
                  // bookList: { bookList },
                  // searchView: { searchView },
                });
              }}
            >
              <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                {item.ReqStatus == "1"
                  ? "Record"
                  : item.ReqStatus == "7"
                  ? "Re-Record"
                  : "Resume"}
              </Text>
            </TouchableOpacity>
            {/* (item.ReqStatus !== "1" || item.ReqStatus !== "7") && (
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        alignSelf: "center",
                        backgroundColor: COLORS.lightBlue,
                        marginVertical: SIZES.base,
                      },
                    ]}
                    onPress={async() => {
                      // await getAllBookPages(item.BookID);                      
                      // await uploadService.uploadBundle(item, bookPageList, logUser.token);
                      // await getAllReadRequest(logUser.token, userData);
                      // uploadBundle(item, userData.FullName)
                    }}
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      Upload
                    </Text>
                  </TouchableOpacity>
                ) */}
            {/* item.ReqStatus == "10" && (
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        alignSelf: "center",
                        backgroundColor: COLORS.primary,
                        marginVertical: SIZES.base,
                      },
                    ]}
                    onPress={() => //uploadBundle(item, userData.FullName)
                  {  updateRequestStatus(item.RequestId, 7, "Completed"); }
                    }
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                ) */}
          </View>
          {/*  )} */}
        </View>
      );
    };

    return (
      <View
        style={{
          flex: 1,
          marginLeft: SIZES.paddingLow,
          flexDirection: "row",
          marginTop: SIZES.base,
        }}
      >
        <FlatList
          removeClippedSubviews={true}
          data={List}
          renderItem={renderItem}
          keyExtractor={(item) => item.Key}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }

  function renderRemainingList(List) {
    const renderItem = ({ item, index }) => {
      return (
        <View
          style={{
            width: 110,
            alignItems: "center",
            marginLeft: 8 * em,
            marginRight: 8 * em,
          }}
          key={item.MemberUserID}
        >
          <Image
            source={
              item.AvatarID == 1 || item.AvatarID == null
                ? icons.user_icon
                : { uri: userImagePath + item.AvatarID }
            }
            resizeMode="cover"
            style={{
              marginLeft: SIZES.base,
              width: 60 * em,
              height: 60 * em,
              borderRadius: (60 * em) / 2,
            }}
          />

          {/* Book Info */}
          <View style={{ marginLeft: SIZES.base }}>
            <Text
              style={{
                marginTop: SIZES.base,
                ...FONTS.h3,
                color: COLORS.white,
              }}
              numberOfLines={1}
            >
              {item.NickName}
            </Text>
          </View>

          {/*  <View
                style={{
                  marginRight: SIZES.base,
                  marginLeft: 16 * em,
                  flexDirection: "row",
                  alignItems: "center",
                //  width: 175
                }}
              >
                 <TouchableOpacity
                  onPress={() => {
                      console.log("CurrentlySelectedItem--  ", item);
                    //  setCurrentlySelectedItem(item);
                    // // getAllSentRROperation(item, "Request");
                     makeReadRequest(item, bookItem);
                  }}
                >
                  <Image
                    source={icons.read_req_icon}
                    style={{
                      marginLeft: SIZES.radius,
                      width: 30,
                      height: 30,
                      opacity: 100,
                      tintColor: COLORS.white,
                    }}
                  />
                </TouchableOpacity>
              </View> */}

          {/* Button Logic */}

          {/*             {
            item.ReqStatus !== "1" &&
            item.ReqStatus !== "7" ? (
              <Text style={styles.acceptedStatus}>Request Accepted</Text>
            ) : ( */}
          <View
            style={{
              flexDirection: "column",
              marginTop: SIZES.base,
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              style={[
                styles.button,
                {
                  alignSelf: "center",
                  marginLeft: SIZES.radius,
                  backgroundColor: COLORS.darkBlue,
                },
              ]}
              onPress={() => {
                console.log("CurrentlySelectedItem--  ", item);
                makeReadRequest(item, bookItem);
              }}
            >
              <Text style={{ ...FONTS.h3, color: COLORS.white }}>Request</Text>
            </TouchableOpacity>
            {/* (item.ReqStatus !== "1" || item.ReqStatus !== "7") && (
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        alignSelf: "center",
                        backgroundColor: COLORS.lightBlue,
                        marginVertical: SIZES.base,
                      },
                    ]}
                    onPress={async() => {
                      // await getAllBookPages(item.BookID);                      
                      // await uploadService.uploadBundle(item, bookPageList, logUser.token);
                      // await getAllReadRequest(logUser.token, userData);
                      // uploadBundle(item, userData.FullName)
                    }}
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      Upload
                    </Text>
                  </TouchableOpacity>
                ) */}
            {/* item.ReqStatus == "10" && (
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        alignSelf: "center",
                        backgroundColor: COLORS.primary,
                        marginVertical: SIZES.base,
                      },
                    ]}
                    onPress={() => //uploadBundle(item, userData.FullName)
                  {  updateRequestStatus(item.RequestId, 7, "Completed"); }
                    }
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                ) */}
          </View>
          {/*  )} */}
        </View>
      );
    };

    return (
      <View
        style={{
          flex: 1,
          marginLeft: SIZES.paddingLow,
          flexDirection: "row",
          marginTop: SIZES.padding,
        }}
      >
        <FlatList
          removeClippedSubviews={true}
          data={List}
          renderItem={renderItem}
          keyExtractor={(item) => item.Key}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }
  function renderTitle() {
    return (
      <View style={{ flex: 1 }}>
        <View
          style={{
            paddingHorizontal: SIZES.padding,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            style={{
              marginLeft: SIZES.paddingLow,
              marginRight: SIZES.paddingLow,
            }}
            onPress={() => {
              navigation.goBack();
            }}
          >
            <Image
              source={icons.back_arrow_icon}
              resizeMode="contain"
              style={{
                width: 37 * em,
                height: 37 * em,
                tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>

          <View style={{ flex: 1, flexDirection: "row", alignItems: "center" }}>
            <Image
              source={
                bookItem.ImagePath
                  ? {
                      uri: appBookPath + bookItem.ImagePath + "/COVERFRONT.jpg",
                    }
                  : { uri: appBookPath + "defaultBook.jpg" }
              }
              resizeMode="cover"
              style={{
                width: 37 * em,
                height: 37 * em,
                borderRadius: 10,
                overflow: "hidden",
                marginRight: 8 * em,
              }}
            />
            <Text
              style={{
                ...FONTS.h2_1,
                color: COLORS.white,
                flex: 1,
                marginRight: 8 * em,
              }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {bookItem.Name}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity
              style={styles.headerText}
              onPress={() => {
                navigation.navigate("ReadRequestParent", {
                  bookList: { bookList },
                  searchView: false,
                });
              }}
            >
              <Image
                source={icons.record_icon1}
                resizeMode="cover"
                style={{
                  width: 49 * em,
                  height: 49 * em,
                  backgroundColor: COLORS.black,
                  borderRadius: 49 / 2,
                  marginBottom: 2,
                  marginRight: 8 * em,
                }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("ParentHome", {
                  // childData: childData,
                  // AvatarID: childData.AvatarID,
                });
              }}
            >
              <Image
                source={icons.home_icon}
                style={{
                  width: 49 * em,
                  height: 49 * em,
                  borderRadius: 49 / 2,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  function renderBookImg() {
    return (
      <View style={{ alignItems: "center", marginTop: -24 * hm }}>
        <Image
          source={
            bookItem.ImagePath
              ? {
                  uri: appBookPath + bookItem.ImagePath + "/COVERFRONT.jpg",
                }
              : { uri: appBookPath + "defaultBook.jpg" }
          }
          resizeMode="cover"
          style={{
            width: 120 * em,
            height: 120 * em,
            borderRadius: 20,
            overflow: "hidden",
          }}
        />
      </View>
    );
  }

  return (
    // <SafeAreaView style={{ flex: 1 }}>
    <View style={{ flex: 1, backgroundColor: "#00B0F0" }}>
      <ScrollView style={{ marginTop: SIZES.base }}>
        <View>{renderTitle()}</View>
        <View>
          <View style={{ marginTop: 8 * hm }}>
            {renderRecordingList(requesteeList)}
          </View>
          <View style={{ marginTop: 4 * hm, marginBottom: 24 * hm }}>
            {renderRemainingList(remChild)}
          </View>
        </View>
      </ScrollView>
    </View>
    // </SafeAreaView>
  );
};

export default InnerBookshelfParent;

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
    alignSelf: "flex-start",
    borderRadius: SIZES.radius,
  },
  textInput2: {
    ...FONTS.h4,
    flex: 1,
    fontSize: 18,
    color: COLORS.lightGray4,
    paddingTop: 4 * hm,
    // backgroundColor: COLORS.black,
    justifyContent: "center",
    // {color: COLORS.white, alignSelf:"center"}
  },
  underline: { textDecorationLine: "underline", lineHeight: 2 },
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
    width: 100,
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
