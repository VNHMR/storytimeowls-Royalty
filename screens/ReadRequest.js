import React from "react";
import { useEffect, useState } from "react";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import {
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
import RNFS from "react-native-fs";
import { unzip } from "react-native-zip-archive";
import config from "../config.json";
import common from "../services/common";
import coreService from "../services/coreService";
import uploadService from "../services/uploadService";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import TokenModalList from "./TokenModalList";
import TokenPurchaseModal from "./TokenPurchaseModal";
import Cart from "./Cart";
const imageURL = config.rapidServerPath + config.BookImagePath;

function ReadRequest({ bookList, searchView }) {
  const navigation = useNavigation();
  //const ReadRequest = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [tpModalVisible, setTPModalVisible] = useState(false);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  var [famSubsTokenData, setFamSubsTokenData] = useState([]);
  var [notSubsFam, setNotSubsFam] = useState([]);
  var [readRequestList, setReadRequestList] = useState([]);
  var [inReadRequestList, setInReadRequestList] = useState([]);
  var [outReadRequestList, setOutReadRequestList] = useState([]);
  var [inReadRequestListFC, setInReadRequestListFC] = useState([]);
  var [filteredInRRList, setFilteredInRRList] = useState([]);
  var [filteredOutRRList, setFilteredOutRRList] = useState([]);
  var [filteredInRRListFC, setFilteredInRRListFC] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [mode, setUserMode] = useState("Record");
  var [requestee, setRequestee] = useState([]);
  var [reqId, setReqId] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  var [bookPageList, setBookPages] = useState([]);
  var [isRecorded, setIsRecorded] = useState(false);
  var [adminView, setAdminView] = useState(false);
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
  var [freeBookIDs, setFreeBookIDs] = useState([]);
  const [filteredBooks, setFilterData] = useState([]);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [connFamily, setConnFamily] = useState([]);
  const [plans, setPlans] = useState([]);
  var [reqFlow, setReqFlow] = useState("");
  var [recFlow, setRecFlow] = useState("");
  const isFocused = useIsFocused();
  var [finalTokenList, setFinalTokenList] = useState([]);
  var [familyTokens, setFamilyTokens] = useState();
  var [requestedItem, setRequestedItem] = useState("");
  var [isBtnEnable, setIsBtnEnable] = useState(false);
  var [isSubscribed, setIsSubscribed] = useState(false);
  const [loadingTime, setLoadingTime] = useState(0);

  useEffect(() => {
    async function fetchData() {
      setIsBtnEnable(false);
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      var myBookshelf = await common.getAsyncVal("FamilyBookshelf");
      var NotSubscribedFamilies = await common.getAsyncVal(
        "NotSubscribedFamilies"
      );
      setLogUser(loggedUser);
      userData = loggedUserData;
      setUserData(loggedUserData);

      const nonSubsFamIDs = NotSubscribedFamilies.map((family) =>
        String(family.FamilyID)
      ); // Converted FamilyID as String
      console.log("nonSubsFamIDs -", nonSubsFamIDs);
      setNotSubsFam(nonSubsFamIDs);
      await common.getAsyncVal("RESOLUTION").then((res) => {
        //  deviceResln = res;
        setDeviceResolution(() => {
          return res;
        });
      });

      if (isFocused) {
        if (!loggedUser || !loggedUserData) navigation.navigate("Login");
        else if (loggedUser && loggedUserData) {
          const startTime = performance.now(); // Record start time
          console.log(
            "----------------------------------- startTime- ",
            startTime
          );

          //  const familyInfo = await common.getAsyncVal("FamilyDetails");
          const familyData = await common.getAsyncVal("FamilyAdminData");
          const AllfamilyInfo = await common.getAsyncVal(
            "CompleteFamilyDetail"
          );
          //  var adminData = familyInfo.filter((obj) => obj.IsAdmin == 1);
          console.log(
            "NotSubscribedFamilies-     " +
              JSON.stringify(NotSubscribedFamilies)
          );
          if (loggedUserData.UserID == familyData.FamilyAdminID) {
            adminView = true;
            setAdminView(true);
          }
          if (familyData.isSubscribed) {
            isSubscribed = true;
            setIsSubscribed(true);
          }
          await getFreeBookIDs();
          await getFamilyTokenData(loggedUser.token, loggedUserData.FamilyID);
          await getAllReadRequest(loggedUser.token, loggedUserData);

          var childData = AllfamilyInfo.filter((obj) => obj.IsChildren == 1);
          setFamilyDetails(childData);

          const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
          setConnFamily(connFamilyInfo);
          setIsBtnEnable(true);

          // Calculate and save the loading time
          const loadTimeout = setTimeout(() => {
            const endTime = performance.now(); // Record end time
            console.log(
              "----------------------------------- startTime- ",
              startTime
            );
            console.log(
              "----------------------------------- endTime- ",
              endTime
            );
            setLoadingTime(endTime - startTime);
          }, 1000);

          console.log(
            "----------------------------------- Total LoadingTime- ",
            loadTimeout
          );
        }
      }
    }
    fetchData();
  }, [isFocused]);

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  const getFreeBookIDs = async () => {
    try {
      coreService
        .getFreeBookIDs()
        .then(async (res) => {
          console.log("---------------------------------FreeBookIDs", res);
          await common.setAsyncVal("FreeBookIDs", res);
          freeBookIDs = res;
          setFreeBookIDs(res);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getAllReadRequest = async (token, userData) => {
    try {
      // TODO: Either change name or fix filterRR() and call it
      await coreService
        .getAllReadRequest(userData.UserID, userData.FamilyID, token)
        .then((res) => {
          //  setReadRequestList(res.data);
          //  console.log("GET ALL READ REQUEST     " +JSON.stringify(res.data));
          // filterRR(res);
          if (adminView) {
            const filteredIncomingReq = res.data.INCOMINGREADREQUEST.filter(
              (obj) =>
                obj.ReqStatus != "8" &&
                obj.ReqStatus != "7" &&
                obj.FamilyID == userData.FamilyID
            );
            // console.log("GET ALL READ REQUEST     " +JSON.stringify(filteredIncomingReq));
            if (isSubscribed) {
              // || famSubsTokenData >= 0                        // Added fix for HMR-807
              // Added fix for free books

              setInReadRequestList(filteredIncomingReq);
              setFilteredInRRList(filteredIncomingReq);
            } else {
              // Added fix for HMR-798 and HMR-807
              const filteredIncomingOpenReq = filteredIncomingReq.filter(
                (
                  obj // obj.ReqStatus != "1" &&
                ) => freeBookIDs.includes(obj.BookID) // To show only free books to unsubscribed user
              );
              setInReadRequestList(filteredIncomingOpenReq);
              setFilteredInRRList(filteredIncomingOpenReq);
            }

            const filteredIncomingReqFC = res.data.INCOMINGREADREQUEST.filter(
              (obj) =>
                obj.ReqStatus != "8" &&
                obj.ReqStatus != "7" &&
                obj.FamilyID != userData.FamilyID &&
                obj.FamilyID != null
            );
            setInReadRequestListFC(filteredIncomingReqFC);
            setFilteredInRRListFC(filteredIncomingReqFC);
          } else {
            const filteredIncomingReqFC = res.data.INCOMINGREADREQUEST.filter(
              (obj) =>
                //  obj.ReqStatus != "1" &&
                obj.ReqStatus != "8" &&
                obj.ReqStatus != "7" &&
                obj.FamilyID != null
            );
            setInReadRequestListFC(filteredIncomingReqFC);
            setFilteredInRRListFC(filteredIncomingReqFC);
          }
          const filteredOutgoingReq = res.data.OUTGOINGREADREQUEST.filter(
            (obj) => obj.ReqStatus !== "8"
          );
          setOutReadRequestList(filteredOutgoingReq);
          setFilteredOutRRList(filteredOutgoingReq);
        })
        .catch((err) => {
          console.log("ERROR IN ReadRequest1:" + err);
          const log = common.callWriteLog(
            err,
            "Reading Corner: 1. getAllReadRequest()"
          );
        });
    } catch (err) {
      console.log("ERROR IN ReadRequest2:" + err);
      const log = await common.callWriteLog(
        err,
        "Reading Corner: 2. getAllReadRequest()"
      );
    }
  };

  // function filterRR(res)
  // {
  // const filteredIncomingReq = res.data.INCOMINGREADREQUEST.filter(
  //   (obj) =>
  //     obj.ReqStatus != "8" &&
  //     obj.ReqStatus != "7" &&
  //     obj.FamilyID == userData.FamilyID
  // );
  // setInReadRequestList(filteredIncomingReq);
  // setFilteredInRRList(filteredIncomingReq);

  // //console.log("GET ALL IN READ REQUEST---  ", filteredIncomingReq);
  // const filteredIncomingReqFC = res.data.INCOMINGREADREQUEST.filter(
  //   (obj) =>
  //     obj.ReqStatus != "8" &&
  //     obj.ReqStatus != "7" &&
  //     obj.FamilyID != userData.FamilyID &&
  //     obj.FamilyID != null
  // );
  // setInReadRequestListFC(filteredIncomingReqFC);
  // setFilteredInRRListFC(filteredIncomingReqFC);

  // // console.log(
  // //   "GET ALL INCOMING READ REQUEST---   ",
  // //   filteredIncomingReq
  // // );
  // const filteredOutgoingReq = res.data.OUTGOINGREADREQUEST.filter(
  //   (obj) => obj.ReqStatus !== "8"
  // );
  // setOutReadRequestList(filteredOutgoingReq);
  // setFilteredOutRRList(filteredOutgoingReq);
  // //  console.log(
  // //   "GET ALL OUTGOING READ REQUEST---   ",
  // //   filteredOutgoingReq
  // // );
  // }

  //SearchBar filter code
  function updateSearch(criteria) {
    console.log("criteria--  ", criteria);
    if (criteria) {
      // setCriteria(criteria);
      setFilteredInRRList(
        inReadRequestList.filter(
          (item) =>
            item.BookName.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );

      setFilteredInRRListFC(
        inReadRequestListFC.filter(
          (item) =>
            item.BookName.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );

      setFilteredOutRRList(
        outReadRequestList.filter(
          (item) =>
            item.BookName.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
    } else {
      setFilteredInRRList(inReadRequestList);
      setFilteredInRRListFC(inReadRequestListFC);
      setFilteredOutRRList(outReadRequestList);
    }
  }

  const onChangeSearch = (retVal) => {
    setFilterData(retVal);
  };

  var processPercent = 0;
  const downloadBundle = async (item, fromName, toName) => {
    console.log("INSIDE DOWNLOAD BUNDLE-  ", item, fromName, toName);

    var recFileName =
      item.BookName + "-" + fromName.trim() + "-" + toName.trim();
    var downloadFileName =
      item.BookName + "-" + fromName.trim() + "-" + toName.trim() + ".zip"; // name of the file on server
    console.log(recFileName);
    var retVal = 0;
    var recSavePath =
      appRecPath + item.BookName + "/" + fromName.trim() + "/" + toName.trim();
    var folderPath =
      RNBackgroundDownloader.directories.documents + "/Recordings/";
    var bundleDownloadURL = config.rapidServerPath + config.DownloadFileFromS3;
    var downloadFilePath = config.Recordings + downloadFileName; // path of the file on server
    console.log("FILE ON SERVER-  ", downloadFilePath);
    var task = RNBackgroundDownloader.download({
      id: String(item.RequestId),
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
        fromName.trim() +
        "/" +
        toName.trim() +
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
            fromName.trim() +
            "/" +
            toName.trim() +
            ".zip",
          folderPath +
            "/" +
            item.BookName +
            "/" +
            fromName.trim() +
            "/" +
            toName.trim(),
          "UTF-8"
        )
          .then((path) => {
            console.log(`UnZip completed at ${path}`);
            RNFS.unlink(
              folderPath +
                "/" +
                item.BookName +
                "/" +
                fromName.trim() +
                "/" +
                toName.trim() +
                ".zip"
            );
          })
          .catch((error) => {
            console.error(error);
            const log = common.callWriteLog(error, "Reading Corner");
          });
      })
      .error((error) => {
        console.log("Download cancelled due to error: ", error);
        common.showAlertMsg(
          "ERROR",
          "Recordings Not Downloaded, Please Try again",
          "danger",
          3000
        );
        RNFS.unlink(folderPath + item.BookName);
      });
  };

  const getTokenData = async (reqItem) => {
    var bookID = bookList.find((key) => key.Name == reqItem.BookName).BookID;
    await coreService
      .getTokenDataOfFamilyOrBook(logUser.token, bookID, reqItem.FamilyID)
      .then(async (tokens) => {
        if (tokens.data && tokens.data.length > 0) {
          finalTokenList = tokens.data;
          setFinalTokenList(tokens.data);
          setRequestedItem(reqItem);
        } else {
          await getFamilyTokenData(logUser.token, reqItem.FamilyID, reqItem);
        }
      });
  };

  const getFamilyTokenData = async (token, familyID, reqItem) => {
    await coreService
      .getSubscribedFamilyTokens(token, familyID)
      .then(async (tokens) => {
        if (familyID == userData.FamilyID) {
          familyTokens = tokens.data.length;
          setFamilyTokens(tokens.data.length);
        }
        if (reqItem) {
          finalTokenList = tokens.data;
          setFinalTokenList(tokens.data);
          setRequestedItem(reqItem);
        }
        if (tokens.data && tokens.data.length <= 0) {
          await coreService
            .getFamilyTokensCountOnSubs(token, familyID)
            .then((count) => {
              famSubsTokenData = count.data[0];
              setFamSubsTokenData(count.data[0]);
            });
        }
      });
  };

  const getSubsPlans = async () => {
    try {
      await coreService.GetSubscriptions().then((resp) => {
        setPlans(resp);
      });
    } catch (error) {
      console.log("ERROR in GetSubscriptions- ", error);
    }
  };

  const updateTokenStatus = async (TokenID) => {
    try {
      if (response.status === 200) {
        updateRequestStatus(props.RequestedItem.RequestId, "2", "Accepted");
        goToRelevantScreen(
          props.RequestedItem,
          props.UserData.FullName,
          props.RequestedItem.REQUESTOR
        );
      }
    } catch (error) {
      //console.log(error);
    }
  };

  var cleanBookStorage = async (bookID) => {
    var bookItm = bookList.find((key) => key.BookID === bookID);

    console.log("CLEANING IMAGES FOR-  ", bookItm.Name);
    var pagesLocalFolder = appBookPath + bookItm.ImagePath + "/" + bookItm.Name;
    console.log(pagesLocalFolder);
    await RNFS.exists(pagesLocalFolder).then((exists) => {
      console.log("IS THE BOOK EXIST IN THE DEVICE?   ", exists);
      if (exists) {
        RNFS.unlink(pagesLocalFolder);
      }
    });
  };

  const sleep = (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
  };
  const takeReqAction = async (reqItem) => {
    setReqFlow(reqItem.TYPE);
    var req1 =
      //  reqItem.TYPE == "OUTGOING"  ? reqItem.REQUESTEE.split(", ") :
      reqItem.REQUESTOR.split(", ");
    //TODO: Remove unnecessary keyValue code and function
    //console.log("take req action ", req1.length);
    if (req1.length > 1) {
      //console.log("setModalVisible(true);");
      setModalVisible(true);
      setupKeyValue(reqItem, reqItem.TYPE);
    } else {
      //console.log("setModalVisible(false);");
      if (reqItem.TYPE == "OUTGOING" && reqItem.ReqStatusText == "Created") {
        updateRequestStatus(reqItem.RequestId, "8", "Cancelled");
        getAllReadRequest(logUser.token, userData);
      } else if (
        reqItem.TYPE == "OUTGOING" &&
        (reqItem.ReqStatusText == "Completed" ||
          reqItem.ReqStatusText == "Re-record")
      ) {
        RNFS.exists(
          appRecPath +
            reqItem.BookName +
            "/" +
            reqItem.REQUESTEE +
            "/" +
            reqItem.REQUESTOR
        ).then((exists) => {
          if (exists) {
            console.log("if");
            setUserMode("Listen");
            goToRelevantScreen(
              reqItem,
              reqItem.REQUESTEE,
              reqItem.REQUESTOR,
              "Listen"
            );
          } else {
            console.log("else");
            setUserMode("Listen");
            downloadBundle(
              reqItem,
              reqItem.REQUESTEE.trim(),
              reqItem.REQUESTOR.trim()
            );
            goToRelevantScreen(
              reqItem,
              reqItem.REQUESTEE,
              reqItem.REQUESTOR,
              "Listen"
            );
          }
          //  getAllReadRequest(logUser.token, userData);
        });
      } else if (
        reqItem.TYPE == "INCOMING" &&
        reqItem.ReqStatusText == "Created"
      ) {
        // await getTokenData(reqItem);
        await getFamilyTokenData(logUser.token, reqItem.FamilyID, reqItem).then(
          async () => {
            if (finalTokenList && finalTokenList.length <= 0) {
              //console.log("final Token List ", finalTokenList.length)
              if (!famSubsTokenData) {
                common.showAlertMsg(
                  "Warning",
                  "All of the free tokens have been used.  “Subscribe” the family on the HOME Page to enjoy more recording fun.", // Added fix for HMR-708
                  "warning",
                  3000
                );
              } else {
                await sleep(500); // Adding sleep as Token Modal gets before the Loader disappears leading to Modal conflict in IoS
                setTPModalVisible(true);
                await getSubsPlans();
              }
            } else {
              //console.log("Else final Token List ", finalTokenList.length)
              await sleep(500); // Adding sleep as Token Modal gets before the Loader disappears leading to Modal conflict in IoS
              setModalVisible(true);
            }
          }
        );
      } else if (
        reqItem.TYPE == "INCOMING" &&
        reqItem.ReqStatusText == "Accepted"
      ) {
        //console.log("Incoming and Accepted");
        // await getTokenData(reqItem);
        goToRelevantScreen(reqItem, userData.FullName, reqItem.REQUESTOR, mode);
      } else if (
        reqItem.TYPE == "INCOMING" &&
        reqItem.ReqStatusText == "Re-record"
      ) {
        //console.log("RNFS.Exists");
        RNFS.exists(
          appRecPath +
            reqItem.BookName +
            "/" +
            reqItem.REQUESTEE +
            "/" +
            reqItem.REQUESTOR
        ).then((exists) => {
          if (exists) {
            console.log("if - Path exist");
            // setUserMode("Listen");
            goToRelevantScreen(
              reqItem,
              reqItem.REQUESTEE,
              reqItem.REQUESTOR,
              mode
            );
          } else {
            console.log("else - Path not exist");
            //  setUserMode("Listen");
            downloadBundle(
              reqItem,
              reqItem.REQUESTEE.trim(),
              reqItem.REQUESTOR.trim()
            );
            goToRelevantScreen(
              reqItem,
              userData.FullName,
              reqItem.REQUESTOR,
              mode
            );
          }
          // getAllReadRequest(logUser.token, userData);
        });
      }
      //TODO: Add more status handling here as code matures - e.g. rejected etc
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
          getAllReadRequest(logUser.token, userData);
          //  getAllWishlist();
        }
      }
    } catch (error) {
      console.log("ERROR IN updateRequest:" + error);
      const log = await common.callWriteLog(
        error,
        "Reading Corner: updateRequestStatus()"
      );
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

  function OnModalClosed() {}

  // TODO: If not needed, remove this function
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

  const goToRelevantScreen = async (item, fromName, toName, mode) => {
    console.log(
      " goToRelevantScreen => METHOD DATA IS - " + item,
      fromName,
      toName
    );
    // console.log("bookList in goToRelevantScreen- ", bookList[0]);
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

    console.log("BOOK PATH IS -" + bookPath);
    await RNFS.exists(bookPath).then(async (resp) => {
      //console.log("IS PATH EXIST  ", resp);
      var bookItem = bookList.filter(
        (bookList) => bookList.Name == item.BookName
      )[0];
      resp
        ? // getAllPagesNavigate(bookID, item.BookName, fromName, toName, mode)
          await RNFS.readDir(bookPath + "/").then((result) => {
            // number of files in a folder
            const numOfItems = result.length;
            console.log("NUMBER OF PAGES-   ", numOfItems);
            if (numOfItems > 8) {
              navigation.navigate("BookContent", {
                bookItem: bookItem, // bookList.filter((bookList) => bookList.Name == item.BookName)[0],
                bookPages: bookItem.DemoPageID.split(",").map((element) => {
                  return element.trim();
                }),
                //childItem: childItem,
                recordFromName: fromName.trim(),
                recordToName: toName.trim(),
                recFlag: true,
                mode: mode,
                isPurchased: true,
                reqItem: item,
                parentScreen: "ReadRequest",
              });
            } else {
              console.log("***** cleanBookStorage & move on to BookDetail  ");
              cleanBookStorage(bookID);
              navigation.navigate("BookDetail", {
                bookItem: bookItem, // bookList.filter((bookList) => bookList.Name == item.BookName)[0],
                bookList: bookList,
                //recordFromName: userData.FullName,
                recordFromName: fromName.trim(),
                recordToName: toName.trim(),
                childItem: "",
                mode: mode,
                wishList: null,
                familyID: item.FamilyID,
                parentScreen: "ReadRequest",
                isPurchased: true,
                reqItem: item,
              });
            }
          })
        : navigation.navigate("BookDetail", {
            bookItem: bookItem, // bookList.filter((bookList) => bookList.Name == item.BookName)[0],
            bookList: bookList,
            //recordFromName: userData.FullName,
            recordFromName: fromName.trim(),
            recordToName: toName.trim(),
            childItem: "",
            mode: mode,
            wishList: null,
            familyID: item.FamilyID,
            parentScreen: "ReadRequest",
            isPurchased: true,
            reqItem: item,
          });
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
          //childItem: childItem,
          recordFromName: fromName.trim(),
          recordToName: toName.trim(),
          recFlag: true,
          mode: mode,
          isPurchased: true,
        });
      });
    } catch (err) {
      console.log("ERROR in getAllPagesNavigate : " + err);
      const log = await common.callWriteLog(err, "Reading Corner");
    }
  };

  const getAllBookPages = async (bookID) => {
    try {
      await coreService.getAllBookPages(bookID).then((resp) => {
        bookPageList = resp.data;
        setBookPages(resp.data);
      });
    } catch (err) {
      console.log("ERROR in getAllBookPages : " + err);
      const log = await common.callWriteLog(err, "Reading Corner");
    }
  };

  function readReqInUI(readRequestList) {
    const renderItem = ({ item, index }) => {
      return (
        <View style={{ marginLeft: 16 * em }} key={index}>
          <View style={{ marginLeft: 16 * em, alignItems: "center" }}>
            <Image
              key={index}
              source={
                item.ImagePath
                  ? // bookList.find((key) => key.Name == item.BookName)
                    {
                      uri:
                        appBookPath +
                        item.ImagePath +
                        //  bookList.find((key) => key.Name == item.BookName).ImagePath
                        //images.bookImages.find((key) => key.name == item.BookName).UID
                        "/COVERFRONT.jpg",
                    }
                  : {
                      uri: appBookPath + "defaultBook.jpg",
                    }
              } // Or use require call directly
              resizeMode="cover"
              // style={{                        // Added fix for HMR-767
              //   width: 180,
              //   height: 180,
              //   borderRadius: 20,
              // }}
              style={{
                width: 120,
                height: 120,
                borderRadius: 20,
              }}
            />

            {/* Book Info */}
            <View>
              <View style={{ flexDirection: "row", alignSelf: "center" }}>
                <Text
                  style={{
                    ...FONTS.h3,
                    color: COLORS.lightGray,
                    marginHorizontal: 8,
                  }}
                >
                  {item.REQUESTOR}
                  {/* <Text>
                  {item.REQUESTOR && item.REQUESTEE ? " to " : ""}
                </Text>
                {item.REQUESTEE} */}
                </Text>
              </View>
            </View>

            {/* Button Logic */}

            {item.TYPE == "OUTGOING" &&
            item.ReqStatus !== "1" &&
            item.ReqStatus !== "7" ? (
              <Text style={styles.acceptedStatus}>Request Accepted</Text>
            ) : (
              <View style={{ flexDirection: "column", marginTop: SIZES.base }}>
                <TouchableOpacity
                  style={[
                    styles.button,
                    {
                      alignSelf: "center",
                      backgroundColor:
                        item.ReqStatus == "1"
                          ? COLORS.royalBlue
                          : item.ReqStatus == "10"
                          ? COLORS.lightRed
                          : COLORS.grouponGreen,
                    },
                  ]}
                  onPress={() => {
                    isBtnEnable
                      ? takeReqAction(item)
                      : common.showColorMsg(
                          "WAIT: ",
                          "Loading data...",
                          "warning",
                          3000,
                          "#e33843"
                        );
                  }}
                >
                  <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                    {item.ReqStatus == "1"
                      ? "Record Now"
                      : item.ReqStatus == "10"
                      ? "Re-Record"
                      : "Resume"}
                  </Text>
                </TouchableOpacity>
                {(item.ReqStatus !== "1" || item.ReqStatus !== "7") && (
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        alignSelf: "center",
                        backgroundColor: COLORS.lightBlue,
                        marginVertical: SIZES.base,
                      },
                    ]}
                    onPress={async () => {
                      await getAllBookPages(item.BookID);
                      await uploadService.uploadBundle(
                        item,
                        bookPageList,
                        logUser.token
                      );
                      console.log("uploaded and came here");
                      await getAllReadRequest(logUser.token, userData);
                      console.log("updated requests and came here");
                      // uploadBundle(item, userData.FullName)
                    }}
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      Upload
                    </Text>
                  </TouchableOpacity>
                )}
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
            )}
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
          keyExtractor={(item) => `${item.RequestId}`}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }

  var headerData = _.keys(
    _.countBy(inReadRequestListFC, function (inReadRequestListFC) {
      return inReadRequestListFC.FamilyID;
    })
  );

  function FamilyConnReq() {
    var isSubscribed;

    return (
      <View style={{ flex: 1 }}>
        <View>
          {headerData.map((item, index) => (
            <View key={item}>
              {notSubsFam.includes(item)
                ? (isSubscribed = false)
                : (isSubscribed = true)}

              <View
                style={{ flexDirection: "row" }}
                horizontal={true}
                key={item}
              >
                {_.filter(connFamily, (o) => o.FamilyID == item).map(
                  (obj, j) => (
                    <View
                      style={{ alignItems: "center", width: 180 }}
                      key={index}
                    >
                      <Text
                        style={{
                          ...FONTS.h2_1,
                          color: COLORS.lightGray4,
                          fontWeight: "bold",
                          width: 150 * em,
                          marginBottom: 8,
                          textAlign: "center",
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
                  )
                )}
                {isSubscribed ? (
                  <ScrollView
                    style={{ flexDirection: "row" }}
                    horizontal={true}
                  >
                    {_.filter(
                      filteredInRRListFC,
                      (o) => o.FamilyID == item
                    ).map((obj, j) => (
                      <View
                        style={{ margin: 24 * hm, alignItems: "center" }}
                        // key={j}
                        key={obj.RequestId}
                      >
                        <Image
                          key={obj.RequestId}
                          source={
                            obj.ImagePath
                              ? // bookList.find((key) => key.Name == obj.BookName)
                                {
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
                          }}
                        />
                        <Text
                          style={{
                            ...FONTS.body3,
                            color: COLORS.lightGray4,
                            fontWeight: "bold",
                            alignSelf: "center",
                            // marginLeft: SIZES.padding3,
                            marginTop: 8,
                          }}
                          key={j}
                        >
                          {obj.REQUESTOR}
                        </Text>

                        {_.filter(
                          inReadRequestListFC,
                          (ok) =>
                            ok.FamilyID == item &&
                            ok.REQUESTOR === obj.REQUESTOR &&
                            ok.BookName === obj.BookName
                        ).map((object, k) => (
                          <View
                            key={k}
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
                                  backgroundColor:
                                    obj.ReqStatus == "1"
                                      ? COLORS.royalBlue
                                      : obj.ReqStatus == "10"
                                      ? COLORS.lightRed
                                      : COLORS.grouponGreen,
                                },
                              ]}
                              onPress={() => {
                                //  console.log("FC ITEM--  ", object);
                                takeReqAction(object);
                              }}
                            >
                              <Text
                                style={{ ...FONTS.h3, color: COLORS.white }}
                              >
                                {obj.ReqStatus == "1"
                                  ? "Record Now"
                                  : obj.ReqStatus == "10"
                                  ? "Re-Record"
                                  : "Resume"}
                              </Text>
                            </TouchableOpacity>
                            {(object.ReqStatus !== "1" ||
                              object.ReqStatus !== "7") && (
                              <TouchableOpacity
                                style={[
                                  styles.button,
                                  {
                                    alignSelf: "center",
                                    backgroundColor: COLORS.lightBlue,
                                    marginVertical: SIZES.base,
                                  },
                                ]}
                                onPress={async () => {
                                  await getAllBookPages(object.BookID);
                                  await uploadService.uploadBundle(
                                    object,
                                    bookPageList,
                                    logUser.token
                                  );
                                  await getAllReadRequest(
                                    logUser.token,
                                    userData
                                  );
                                  // uploadBundle(object, userData.FullName)
                                }}
                              >
                                <Text
                                  style={{ ...FONTS.h3, color: COLORS.white }}
                                >
                                  Upload
                                </Text>
                              </TouchableOpacity>
                            )}
                            {/* object.ReqStatus == "10" && (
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
                          {  updateRequestStatus(object.RequestId, 7, "Completed");    }
                            }
                          >
                            <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                              Cancel
                            </Text>
                          </TouchableOpacity>
                        ) */}
                          </View>
                        ))}
                      </View>
                    ))}
                  </ScrollView>
                ) : (
                  <ScrollView
                    style={{ flexDirection: "row" }}
                    horizontal={true}
                  >
                    {_.filter(
                      filteredInRRListFC,
                      (o) =>
                        o.FamilyID == item && freeBookIDs.includes(o.BookID)
                    ).map((obj, j) => (
                      <View
                        style={{ margin: 24 * hm, alignItems: "center" }}
                        key={obj.RequestId}
                      >
                        <Image
                          key={obj.RequestId}
                          source={
                            obj.ImagePath
                              ? {
                                  uri:
                                    appBookPath +
                                    obj.ImagePath +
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
                          }}
                        />
                        <Text
                          key={j}
                          style={{
                            ...FONTS.body3,
                            color: COLORS.lightGray4,
                            fontWeight: "bold",
                            alignSelf: "center",
                            marginTop: 8,
                          }}
                        >
                          {obj.REQUESTOR}
                        </Text>

                        {_.filter(
                          inReadRequestListFC,
                          (ok) =>
                            ok.FamilyID == item &&
                            ok.REQUESTOR === obj.REQUESTOR &&
                            ok.BookName === obj.BookName
                        ).map((object, k) => (
                          <View
                            key={k}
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
                                  backgroundColor:
                                    obj.ReqStatus == "1"
                                      ? COLORS.royalBlue
                                      : obj.ReqStatus == "10"
                                      ? COLORS.lightRed
                                      : COLORS.grouponGreen,
                                },
                              ]}
                              onPress={() => {
                                takeReqAction(object);
                              }}
                            >
                              <Text
                                style={{ ...FONTS.h3, color: COLORS.white }}
                              >
                                {obj.ReqStatus == "1"
                                  ? "Record Now"
                                  : obj.ReqStatus == "10"
                                  ? "Re-Record"
                                  : "Resume"}
                              </Text>
                            </TouchableOpacity>
                            {(object.ReqStatus !== "1" ||
                              object.ReqStatus !== "7") && (
                              <TouchableOpacity
                                style={[
                                  styles.button,
                                  {
                                    alignSelf: "center",
                                    backgroundColor: COLORS.lightBlue,
                                    marginVertical: SIZES.base,
                                  },
                                ]}
                                onPress={async () => {
                                  await getAllBookPages(object.BookID);
                                  await uploadService.uploadBundle(
                                    object,
                                    bookPageList,
                                    logUser.token
                                  );
                                  await getAllReadRequest(
                                    logUser.token,
                                    userData
                                  );
                                }}
                              >
                                <Text
                                  style={{ ...FONTS.h3, color: COLORS.white }}
                                >
                                  Upload
                                </Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        ))}
                      </View>
                    ))}
                  </ScrollView>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  var reqheaderData = _.keys(
    _.countBy(outReadRequestList, function (outReadRequestList) {
      return [outReadRequestList.REQUESTOR];
    })
  );

  // var reqImgHeaderData = _.keys(
  //   _.countBy(outReadRequestList, function (outReadRequestList) {
  //     return outReadRequestList.REQUESTOR_AVATAR;
  //   })
  // );

  // TODO: Remove unnecessary conditions on button
  // function OnTPModalClosed() {
  //   setTPModalVisible(false);
  // }
  function readReqOutUI() {
    var pic = null,
      userPhoto;

    if (userData.AvatarID != 1 && userData.AvatarID != null) {
      pic = userImagePath + userData.AvatarID;
      userPhoto = { uri: pic };
    } else {
      userPhoto = icons.user_icon;
    }
    return (
      <View style={{ flex: 1 }}>
        <View>
          {reqheaderData.map((item, index) => (
            <View
              style={{ flexDirection: "row", marginBottom: SIZES.margin3 }}
              horizontal={true}
              key={index}
            >
              <View style={{ alignItems: "center", width: 180 }}>
                <Text
                  style={{
                    ...FONTS.h2_1,
                    color: COLORS.lightGray4,
                    fontWeight: "bold",
                    marginBottom: 8,
                  }}
                >
                  {item}{" "}
                </Text>

                {_.filter(familyDetails, (o) => o.NickName == item).map(
                  (obj, j) => (
                    <View key={j}>
                      {/* console.log("OBJ- ", obj.MemberUserID +"  "+ obj.FullName +"  "+ obj.AvatarID
                      ) */}
                      <Image
                        source={
                          obj.AvatarID != 1 && obj.AvatarID != null
                            ? { uri: userImagePath + obj.AvatarID }
                            : icons.child3_icon
                        }
                        // resizeMode="cover"
                        style={{
                          width: 100,
                          height: 100,
                          borderRadius: 100 / 2,
                        }}
                      />
                    </View>
                  )
                )}
              </View>
              <ScrollView
                style={{
                  flexDirection: "row", //marginBottom: SIZES.margin3
                }}
                horizontal={true}
              >
                {_.filter(filteredOutRRList, (o) => o.REQUESTOR === item).map(
                  (obj, j) => (
                    <View
                      key={j}
                      style={{ marginRight: 24 * hm, alignItems: "center" }}
                    >
                      <Image
                        key={j}
                        source={
                          obj.ImagePath
                            ? //  bookList.find((key) => key.Name == obj.BookName)
                              {
                                uri:
                                  appBookPath +
                                  obj.ImagePath +
                                  // bookList.find((key) => key.Name == obj.BookName).ImagePath
                                  "/COVERFRONT.jpg",
                              }
                            : {
                                uri: appBookPath + "defaultBook.jpg",
                              }
                        } // Or use require call directly
                        resizeMode="cover"
                        style={{
                          width: 120,
                          height: 120,
                          borderRadius: 20,
                        }}
                      />
                      <View>
                        <Text style={styles.sub_heading} key={j}>
                          To {obj.REQUESTEE}
                        </Text>

                        {obj.TYPE === "OUTGOING" && obj.ReqStatus == "2" ? (
                          <Text style={styles.acceptedStatus}>
                            Request Accepted
                          </Text>
                        ) : (
                          <View
                            style={{
                              flexDirection: "column",
                              marginTop: SIZES.base,
                              marginLeft: SIZES.paddingLow,
                            }}
                          >
                            <TouchableOpacity
                              style={[
                                styles.button,
                                {
                                  alignSelf: "center",
                                  backgroundColor:
                                    obj.ReqStatus == "7" ||
                                    obj.ReqStatus == "10"
                                      ? COLORS.lightGreen
                                      : COLORS.primary,
                                },
                              ]}
                              onPress={() => {
                                //  console.log("REQ ITEM OUT- ", obj);
                                takeReqAction(obj);
                              }}
                            >
                              <Text
                                style={{ ...FONTS.h3, color: COLORS.white }}
                              >
                                {obj.ReqStatus == "7" || obj.ReqStatus == "10"
                                  ? "Hear Now"
                                  : "Cancel"}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    </View>
                  )
                )}
              </ScrollView>
            </View>
          ))}
        </View>
      </View>
    );
  }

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
  //           Reading Corner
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
  //             navigation.navigate("Cart", {
  //               token: logUser.token,
  //               currentlySelectedItem: "",
  //             });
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

  // function bindModals() {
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
  //       {/* <Modal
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
  //                         borderRadius: 36 / 2,
  //                       }}
  //                     />
  //                     <Text style={[styles.modalText]}>{item.NickName}</Text>
  //                   </View>
  //                 </View>
  //               </TouchableOpacity>
  //             ))}
  //             <View style={{ marginBottom: 24 }}></View>
  //           </ScrollView>
  //         </View>
  //       </Modal> */}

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
  //                       borderRadius: 43 / 2,
  //                       // tintColor: COLORS.white,
  //                     }}
  //                   />
  //                   <Text style={[styles.modalText]}>Family Info</Text>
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
  //                       borderRadius: 43 / 2,
  //                     }}
  //                   />
  //                   <Text style={[styles.modalText]}>My Details</Text>
  //                 </View>
  //               </View>
  //             </TouchableOpacity>

  //             <TouchableOpacity
  //               onPress={() => {
  //                 setMenuModalVisible(false);
  //                 common.showAlertMsg(
  //                   "Sorry!!!",
  //                   "Settings is Under-Construction...  ;-)",
  //                   "info",
  //                   3000
  //                 );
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
  //                     source={icons.settings_icon}
  //                     style={{
  //                       marginLeft: 4 * em,
  //                       width: 43 * em,
  //                       height: 43 * em,
  //                       // backgroundColor: COLORS.white,
  //                       borderRadius: 43 / 2,
  //                     }}
  //                   />
  //                   <Text style={[styles.modalText]}>Settings</Text>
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
  //                   <Text style={[styles.modalText]}>Sync Books</Text>
  //                 </View>
  //               </View>
  //             </TouchableOpacity>
  //             <TouchableOpacity
  //               onPress={() => {
  //                 common.shareMessage();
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
  //                   <Text style={[styles.modalText]}>Share</Text>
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
  //                   <Text style={[styles.modalText]}>Log Out</Text>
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

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* <View style={{ height: 30, marginTop: SIZES.paddingLow }}>
    {renderTitle()}
    {bindModals()}    
    </View> */}
      <View style={{ flex: 1 }}>
        <TokenPurchaseModal
          ModalClosed={() => {
            setTPModalVisible(false);
          }}
          isVisible={tpModalVisible}
          RequestedItem={requestedItem}
          JWTToken={logUser.token}
          UserData={userData}
          Plans={plans}
          SubscriptionDetails={famSubsTokenData}
        />
        <TokenModalList
          ModalClosed={() => {
            setModalVisible(false);
          }}
          isVisible={modalVisible}
          TokenList={finalTokenList.slice(0, 10)}
          RequestedItem={requestedItem}
          JWTToken={logUser.token}
          UserData={userData}
          BookList={bookList}
          mode={mode}
          deviceResln={deviceResln}
        />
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
        <View style={styles.mainView}>
          <Text style={styles.headerText}>Incoming Requests</Text>
          <View style={{ flexDirection: "row" }}>
            {userData.UserTypeID == "2" ? (
              <Text style={styles.sub_heading}>
                Family Tokens: {familyTokens}{" "}
              </Text>
            ) : (
              <></>
            )}
            {/*  <TouchableOpacity
              style={{
                marginRight: 16 * em,
                backgroundColor: COLORS.secondary,
              }}
              onPress={() => {
                //callBookShelfTab();
                // navigation.navigate("ParentHome");
                common.showAlertMsg(
                  "Info",
                  "Re-Record feature is Underconstruction",
                  "info",
                  3000
                );
              }}
            >
              <Image
                source={icons.info_icon}
                resizeMode="center"
                style={{
                  width: 30,
                  height: 35,
                  marginTop: 3,
                  marginRight: 8 * em,
                  backgroundColor: COLORS.secondary,
                  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity> */}
          </View>
        </View>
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
              {readReqInUI(filteredInRRList)}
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
          {/* TODO: Pass Family Connection (Family-wize) Requested book list here */}
          <View style={{ marginHorizontal: 8 * em, marginBottom: 16 * hm }}>
            {FamilyConnReq()}
          </View>
        </View>

        <View style={styles.mainView}>
          <Text style={styles.headerText}>Outgoing Requests</Text>
        </View>
        {/* Section 3 */}
        <View style={{ marginVertical: 16 * hm }}>
          {/* TODO: Outgoing Requested book list here */}
          <View style={{ marginHorizontal: 8 * em, marginBottom: 16 * hm }}>
            {readReqOutUI()}
          </View>
        </View>
      </View>
    </View>
  );
}

export default ReadRequest;

const styles = StyleSheet.create({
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
  // MODAL STYLE
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    fontSize: 17,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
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

// Upload code shifted to uploadService.js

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

// const refreshBookData = async () => {
//   if (logUser && userData) {
//     await coreService.getAllBooksForce().then((res) => {
//       setBookList(res);
//       setFilterData(res);
//     });
//     getAllWishlist();
//     getAllReadRequest();
//   } else common.showAlertMsg("Error", "No User Data", "Error", 3000);
// };

//   const uploadBundle = async (item, userName) => {
//     // VALIDATE whether all pages with text are recorded
//     console.log("UploadBundle");
//     console.log("THIS IS THE ITEM ", item);
//     //  var fromList = (item.TYPE == "INCOMING"
//     //    ? item.REQUESTOR
//     //    : item.REQUESTEE
//     //  ).split(", ");

//     //  var reqList = (item.TYPE == "INCOMING"
//     //    ? item.RequestId
//     //    : item.RequestId
//     //  ).split(", ");
//     //  console.log("fromList--   ", fromList +" "+ fromList.length);
//     // console.log(reqList);
//     // for (var i = 0; i < fromList.length; i++) {
//     // var presentreq = reqList[i];
//     // console.log(presentreq);
//     // var toName = fromList[i];
//     var presentreq = item.TYPE == "INCOMING" ? item.RequestId : item.RequestId;
//     var toName = item.TYPE == "INCOMING" ? item.REQUESTOR : item.REQUESTEE;
//     var missingPages = await validateBundle(item, userName, toName);
//     if (missingPages == "") {
//       //NO FILES ARE MISSING FROM RECORDING

//       await zipBundle(item, userName, toName);
//       await updateRequestStatus(presentreq, "7", "Completed");
//       // await refreshBookData();
//       await getAllReadRequest(logUser.token, userData);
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

//       await coreService.updateTokenStatusToExhausted(
//         logUser.token,
//         item.RequestId
//       );
//       common.showAlertMsg(
//         "SUCCESS: (" + toName + ")",
//         "UPLOAD SUCCESSFUL ",
//         "success",
//         3000
//       );
//     }
//     // }
//   };

//   const zipBundle = async (item, userName, toName) => {
//     console.log("INSIDE ZIP BUNDLE");
//     var recPath =
//       RNBackgroundDownloader.directories.documents +
//       "/Recordings/" +
//       item.BookName +
//       "/" +
//       userName +
//       "/" +
//       toName +
//       "/";
//     zip(
//       recPath,
//       RNBackgroundDownloader.directories.documents +
//         "/Recordings/" +
//         item.BookName +
//         "-" +
//         userName +
//         "-" +
//         toName +
//         ".zip"
//     )
//       .then((path) => {
//         //setProcessView("PLAY");
//         console.log(path);
//         saveFileOnServer(item, userName, toName);
//       })
//       .catch((error) => {
//         console.log("Error in Zip Bundle:  ", error);
//         //setProcessView("DOWNLOAD");
//         const log = common.callWriteLog(error, "Reading Corner");
//       });
//   };

//   const validateBundle = async (item, userName, toName) =>
//  {
//   try{
//     console.log("INSIDE validateBundle");
//     // console.log(RNBackgroundDownloader.directories.documents);

//     var missingPages = "";
//     var fromName = item.TYPE == "INCOMING" ? item.REQUESTOR : item.REQUESTEE;
//     var retVal = 0;
//     var recPath =
//       RNBackgroundDownloader.directories.documents +
//       "/Recordings/" +
//       item.BookName +
//       "/" +
//       userName +
//       "/" +
//       toName +
//       "/";
//    // console.log("recPath-  ",recPath);
//   await getAllBookPages(bookList.find((key) => key.Name == item.BookName).BookID);  //images.bookImages.find((book) => book.name == item.BookName).id
//   var recPages = bookPageList.filter((obj) => obj.BookText != null && obj.BookText.length > 0);
//     //FOR LOOP HERE
//     for (var i = 0; i < recPages.length; i++) {
//       var result = await checkFileExists(
//         recPath,
//         recPages[i].PageName,
//         "m4a"
//         //Platform.select({ ios: "m4a", android: "mp3" })
//       );
//       missingPages += result ? result + ", " : "";
//     }

//     console.log("MISSING RECORDING (" + toName + "):", missingPages);
//     if (missingPages) {
//       common.showCustomMsg(
//         "MISSING RECORDING (" + toName + "):",
//         missingPages,
//         "warning",
//         4500,
//         500,
//         20,
//         "center"
//       );
//     }
//     return missingPages;
//   }
//   catch (error) {
//     console.log("ERROR IN validateBundle-- ", error);
//     const log = await common.callWriteLog(error, "Reading Corner");
//   }
// };

//   const saveFileOnServer = async (item, userName, toName) => {
//     console.log("Inside saveFileOnServer");
//     var fileFullPath =
//       appRecPath + item.BookName + "-" + userName + "-" + toName + ".zip";
//     var form = new FormData();
//     if (await RNFS.exists(fileFullPath)) {
//       if (Platform.OS === "android") {
//         const grants = await PermissionsAndroid.requestMultiple([
//           PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//           PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
//         ]);
//       }
//       RNFS.readFile(fileFullPath, "base64").then((file) => {
//         form.append("file", file);
//         coreService.SaveRecordings(
//           form,
//           item.BookName + "-" + userName + "-" + toName + ".zip",
//           "Recordings"
//         );
//       });
//     } else {
//       console.log("file doesnt exists");
//     }
//   };
