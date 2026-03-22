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

const InnerBookshelfAdult = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { childData } = route.params;
  const { currentSelectedItem } = route.params;
  const { bookItem } = route.params;

  var [msgReaders, setMsgReaders] = useState(["Loading data..."]);
  var [msgRecorder, setMsgRecorder] = useState(["Loading data..."]);
  //  const { remainingList } = route.params;
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [bookList, setBookList] = useState([]);
  var [readerList, setReaderList] = useState();
  var [recorders, setRecorders] = useState([]);
  var [familyDetails, setFamilyDetails] = useState([]);
  const [adminData, setAdminData] = useState([]);
  const [filteredBooks, setFilterData] = useState();
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [finalKeyValuePair, setFinalKeyValuePair] = useState([]);
  const [alreadySentRR, setAlreadySentRR] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  var [defRecAvatar, setDefRecAvatar] = useState();
  var [defaultRecFlag, setDefaultRecFlag] = useState();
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
      console.log("------------InnerBookshelf----------  ");
      console.log("------------Recordings & Requests----------  ");
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);
      await isDefaultRec(loggedUser.token);
      const familyDetails = await common.getAsyncVal("FamilyDetails");
      const familyAdmin = await common.getAsyncVal("FamilyAdminData");
      setAdminData(familyAdmin);

      // var filteredFamily = familyDetails.filter(
      //   (familyDetails) =>
      //     familyDetails.IsChildren == 0 &&
      //     familyDetails.IsACTIVE == 1 &&
      //     familyDetails.IsReader == 1
      // );
      // setFamilyDetails(filteredFamily);
      // await setupKeyValue(filteredFamily);

      await coreService.getAllBooks().then((res) => {
        // console.log("RESPONSE DATA - GETALLBOOKS -     " , res);
        setBookList(res);
        setFilterData(res);
      });
      // await getAllSentRROperation(loggedUser.token, bookItem);

      // if (currentSelectedItem) {
      //   var recorderList = currentSelectedItem.CreatedForID.split(",");
      //   recorders = readerList;
      //  setRecorders(recorderList);
      //     if(recorderList.length <= 0)
      //    { msgRecorder = "No Recording Available" ;
      //     setMsgRecorder("No Recording Available");
      //    }
      //   }
      //   else{ msgRecorder = "No Recording Available" ;
      //   setMsgRecorder("No Recording Available");
      //  }
      var res = await common.getAsyncVal("RESOLUTION");
      setDeviceResolution(() => {
        return res;
      });
    }
    fetchData();
  }, []);

  // const getCurrentDate = () => {
  //   var date = new Date().getDate();
  //   var month = new Date().getMonth() + 1;
  //   var year = new Date().getFullYear();

  //   return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  // };

  // // var getAllSentRROperation = async (token, bookItem) => {
  // //   try {
  // //     const RR_Data = {
  // //       BookId: bookItem.BookID,
  // //       CreatedById: childData.MemberUserID,
  // //     };
  // //     await coreService.getSentRR(RR_Data, token).then((res) => {
  // //       var pairRR = setupKeyValueSentRR(res.data);
  // //       var remainingList = familyKeyValuePair.filter(
  // //         (x) => !pairRR.find((y) => y.Key === x.Key)
  // //       );
  // //       setReaderList(remainingList);

  // //       if(remainingList.length <= 0)
  // //      { msgReaders = "All readers have been invited." ;
  // //       setMsgReaders("All readers have been invited.");}
  // //     });
  // //   } catch (error) {
  // //     console.log("ERROR--- ", error);
  // //     if (error.response.status != 200) {
  // //       common.showAlertMsg("ERROR", error, "warning", 3000);
  // //       common.callWriteLog(error, "Error in getAllSentRROperation");
  // //     }
  // //   }
  // // };

  // // const getChildBookshelfData = async (childId, token) => {
  // //   try {
  // //     await coreService
  // //     .getChildBookShelf(childId, token)
  // //       .then((res) => {
  // //         setChildBookshelf(res.data);
  // //       //  console.log("getChildBookshelfData--  ", res.data);
  // //       })
  // //       .catch((err) => console.log(err));
  // //   } catch (err) {
  // //     console.log("ERROR :" + err);
  // //   }
  // // };

  // async function setupKeyValue(obj) {
  //   var name = [];
  //   var id = [];
  //   var pic = [];
  //   var fullName = [];

  //   id = obj.map(function (o) {
  //     return o.MemberUserID;
  //   });
  //   name = obj.map(function (o) {
  //     if (o.NickName == "null" || o.NickName == "" || o.NickName == null)
  //       return o.FullName;
  //     else
  //       return o.NickName;
  //   });
  //   pic = obj.map(function (o) {
  //     return o.AvatarID;
  //   });
  //   fullName = obj.map(function (o) {
  //     return o.FullName;
  //   });

  //   const pair = id.map((id, index) => {
  //     return {
  //       Key: id,
  //       Value1: name[index],
  //       Value2: pic[index],
  //       Value3: fullName[index],
  //     };
  //   });
  //   //  console.log("PAIR-  ", pair);
  //   familyKeyValuePair = pair;
  //   setFamilyKeyValuePair(pair);
  // }

  // var generateRequest = async (requestData, emailPairWL) => {
  //   try {
  //     var reqData = JSON.parse(requestData);
  //     if (reqData.BookID) {
  //       await coreService.generateRequest(
  //         reqData,
  //         emailPairWL,
  //         logUser.token
  //       ).then(async (response) => {
  //         //  console.log("RR RESPONSE-- ", response.data);
  //         common.showAlertMsg(
  //           "Add",
  //           "Request Sent successfully",
  //           "success",
  //           3000
  //         );
  //         await getAllSentRROperation(logUser.token, bookItem);
  //       })
  //     }
  //   } catch (error) {
  //     console.log("ERROR--   ", error);
  //     if (!(error.response.status == 200)) {
  //       setFinalKeyValuePair([]);
  //       common.showAlertMsg(
  //         "ERROR",
  //         error.response.data.error,
  //         "warning",
  //         3000
  //       );
  //       common.callWriteLog(error, "Error in generateRequest");
  //     }
  //   }
  // };

  // function makeReadRequest(receivedKeyValue, bookItem) {
  //   (requestData.Subject = "Please read " + bookItem.Name + " to me!"),
  //     (requestData.BookID = bookItem.BookID),
  //     (requestData.BookName = bookItem.Name),
  //     (requestData.CreatedByID = childData.MemberUserID),
  //     (requestData.CreatedByName = childData.NickName.trim()),
  //     (requestData.CreatedForID = receivedKeyValue.Key), // requesteeId),
  //     (requestData.CreatedForName = receivedKeyValue.Value3.trim()), // requesteeName),
  //     (requestData.TypeOfReq = 2),
  //     (requestData.TypeOfReqName = "ReadRequest"),
  //     (requestData.AdminID = adminData.FamilyAdminID),
  //     (requestData.AdminName = (
  //       adminData.FirstName +
  //       " " +
  //       adminData.LastName
  //     ).trim()),
  //     (requestData.FamilyID = adminData.FamilyID),
  //     (requestData.FamilyName = adminData.FamilyName.trim()),
  //     (requestData.Comments = ""),
  //     (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());

  //   const requesteeDetail = familyDetails.filter(
  //     (obj) => obj.MemberUserID == receivedKeyValue.Key
  //   );
  //   requestData.CreatedForEmail = requesteeDetail[0].Email;
  //   generateRequest(JSON.stringify(requestData), null);
  // }

  var processPercent = 0;
  // const downloadBundle = async (item, fromName, toName) => {
  //   var recFileName = item.Name + "-" + fromName.trim() + "-" + toName.trim(); // item.BookName
  //   var downloadFileName = item.Name + "-" + fromName.trim() + "-" + toName.trim() + ".zip"; // name of the file on server
  // //  console.log(recFileName);
  //   var retVal = 0;
  //   var recSavePath = appRecPath + item.Name + "/" + fromName.trim() + "/" + toName.trim();
  //   var folderPath =
  //     RNBackgroundDownloader.directories.documents + "/Recordings/";
  //   var bundleDownloadURL = config.rapidServerPath + config.DownloadFileFromS3;
  //   var downloadFilePath = config.Recordings + downloadFileName; // path of the file on server
  //   console.log("downloadFilePath-  ", downloadFilePath);
  //   var task = RNBackgroundDownloader.download({
  //     id: String(item.RequestId),
  //     url: bundleDownloadURL,
  //     headers: {
  //       Apikey: "XYZ",
  //       Authorization: logUser ? logUser.token : "",
  //       path: downloadFilePath,
  //     },
  //     destination:
  //       folderPath + "/" + item.Name + "/" + fromName.trim() + "/" + toName.trim() + ".zip",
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
  //         folderPath + "/" + item.Name + "/" + fromName.trim() + "/" + toName.trim() + ".zip",
  //         folderPath + "/" + item.Name + "/" + fromName.trim() + "/" + toName.trim(),
  //         "UTF-8"
  //       )
  //         .then((path) => {
  //           console.log(`UnZip completed at ${path}`);
  //           RNFS.unlink(
  //             folderPath +
  //             "/" +
  //             item.Name +
  //             "/" +
  //             fromName.trim() +
  //             "/" +
  //             toName.trim() +
  //             ".zip"
  //           );
  //         })
  //         .catch((error) => {
  //           console.error(error);
  //           common.callWriteLog(error, "Error in unlinking");
  //         });
  //     })
  //     .error((error) => {
  //       console.log("Download canceled due to error: ", error);
  //       common.showAlertMsg(
  //         "ERROR",
  //         "Recordings Not Found, Please Try again",
  //         "danger",
  //         3000
  //       );
  //       RNFS.unlink(folderPath +
  //         item.BookName);
  //       common.callWriteLog(error, "Download canceled due to error");
  //     });
  // };

  const downloadBundleDefault = async (item, fromName, toName) => {
    var recFileName = item.Name + "-" + fromName.trim() + "-" + toName.trim(); // item.BookName
    var downloadFileName =
      "Default/" +
      item.Name +
      "-" +
      fromName.trim() +
      "-" +
      toName.trim() +
      ".zip"; // name of the Default recording file on server
    var retVal = 0;
    var recSavePath =
      appRecPath + item.Name + "/" + fromName.trim() + "/" + toName.trim();
    var folderPath =
      RNBackgroundDownloader.directories.documents + "/Recordings/";
    var bundleDownloadURL = config.rapidServerPath + config.DownloadFileFromS3;
    var downloadFilePath = config.Recordings + downloadFileName; // path of the file on server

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
        item.Name +
        "/" +
        fromName.trim() +
        "/" +
        toName.trim() +
        "/" +
        recFileName +
        ".zip", // Device download path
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
            item.Name +
            "/" +
            fromName.trim() +
            "/" +
            toName.trim() +
            "/" +
            recFileName +
            ".zip",
          folderPath + item.Name + "/" + fromName.trim() + "/" + toName.trim(),
          "UTF-8"
        )
          .then((path) => {
            console.log(`UnZip completed at ${path}`);
            RNFS.unlink(
              folderPath +
                item.Name +
                "/" +
                fromName.trim() +
                "/" +
                toName.trim() +
                "/" +
                recFileName +
                ".zip"
            ); // To delete the zip file from device
          })
          .catch((error) => {
            console.error("Error in unlinking-  ", error);
            common.callWriteLog(error, "Error in unlinking");
          });
      })
      .error((error) => {
        console.log("Download canceled due to error: ", error);
        common.showAlertMsg(
          "ERROR",
          "Recordings Not Found, Please Try again",
          "danger",
          3000
        );
        RNFS.unlink(folderPath + item.BookName);
        common.callWriteLog(error, "Download canceled due to error");
      });
  };

  const checkDefaultRec = async (itemName, token) => {
    await coreService
      .checkIfFileExists(itemName, token)
      .then((fileExists) => {
        if (fileExists.data.success == true && fileExists.data.status == 200) {
          setDefaultRecFlag(true);
          setDefRecAvatar(fileExists.data.defaultReader);
        } else if (
          fileExists.data.success == false &&
          fileExists.data.status == 200
        ) {
          setDefaultRecFlag(false);
        }
      })
      .catch((error) => {
        console.error("1. Error checking file1:  ", error.message);
        common.callWriteLog(error, "CALLING checkDefaultRec");
        if (error.message == "Request failed with status code 404") {
          setDefaultRecFlag(false);
          console.log("File does not exist:   ", error);
        }
      });
  };

  const isDefaultRec = async (token) => {
    // console.log("IS DEFAULT REC EXISTS???");
    var bookDir = config.Recordings + bookItem.Name + "/";
    var bookLocalPath =
      RNBackgroundDownloader.directories.documents +
      bookDir +
      "ReaderSTO/Default";
    var bookLocalPath2 =
      RNBackgroundDownloader.directories.documents +
      bookDir +
      "ReaderSTO2/Default";

    await RNFS.exists(bookLocalPath).then((resp) => {
      // console.log("BookLocalPath - ", bookLocalPath + "   " + resp);
      if (resp) {
        defaultRecFlag = true;
        setDefaultRecFlag(true);
        // console.log("DEFAULT REC EXISTS IN LOCAL");
      } else {
        defaultRecFlag = false;
        setDefaultRecFlag(false);
        // console.log("DEFAULT REC DOES NOT EXIST IN LOCAL");
        checkDefaultRec(bookItem.Name, token);
      }
    });

    var relatedBooks = bookList.filter(
      (book) =>
        book.BookID != bookItem.BookID &&
        (book.Author == bookItem.Author ||
          book.Category == bookItem.Category ||
          book.Tags == bookItem.Tags) &&
        book.isPublished == 1
    );
    setFilterData(relatedBooks);
  };

  const getAllPagesNavigate = async (famObj, childData) => {
    try {
      console.log("getAllPagesNavigate " + bookItem.BookID, bookItem.Name);
      await coreService.getAllBookPages(bookItem.BookID).then((resp) => {
        navigation.navigate("BookContentChild", {
          bookItem: bookItem,
          bookPages: resp.data,
          childItem: childData,
          recordFromName: famObj.FullName,
          recordToName: childData.NickName,
          recFlag: true, //(recordToName && parentScreen != "Bookshelf") ? true : false,
          mode: "Listen",
          isPurchased: true,
          familyID: famObj.FamilyID,
          reqDetail: famObj,
          reqItem: currentSelectedItem,
          parentScreen: "ParentView-Bookshelf",
          // bookshelfData:bookshelfData
        });
      });
    } catch (err) {
      console.log("ERROR : " + err);
      common.callWriteLog(err, "In getAllPagesNavigate");
    }
  };

  const goToRelevantScreen = async (item, obj, childData) => {
    // console.log(
    //   " goToRelevantScreen => METHOD DATA IS - " + JSON.stringify(item) +"        "+
    //   JSON.stringify(childData)
    //   // toName
    // );

    var bookPath =
      appBookPath +
      item.ImagePath +
      "/" +
      item.Name + // item.BookName
      "/" +
      deviceResln;

    await RNFS.exists(bookPath).then(async (resp) => {
      console.log("-----------------------resp", resp);
      resp
        ? getAllPagesNavigate(obj, childData)
        : navigation.navigate("BookDetail", {
            bookItem: item,
            bookList,
            recordFromName: userData.FullName.trim(),
            recordToName: "LilJohn", //childData.NickName.trim(),
            mode: "Listen",
            wishList: null,
            childItem: null, // childData,
            familyID: userData.FamilyID,
            parentScreen: "ParentView-Bookshelf",
            isPurchased: true,
            reqDetail: obj,
            reqItem: currentSelectedItem,
          });
    });
  };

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

  // function renderRemainingList(List) {
  //   const renderItem = ({ item, index }) => {
  //     return (
  //       <View style={{ marginLeft: 8, width: 130, alignItems: "center" }} key={index}>
  //         <TouchableOpacity
  //           onPress={() => {
  //             console.log("CurrentlySelectedItem--  ", item);
  //             makeReadRequest(item, bookItem);
  //           }}
  //         >
  //           <Image
  //             // source={(item.Value2 !== 1 || item.Value2 !== null) ? { uri: userImagePath + item.Value2 } : icons.user_icon}
  //             source={
  //               item.Value2 == 1 || item.Value2 == null
  //                 ? icons.user_icon
  //                 : { uri: userImagePath + item.Value2 }
  //             }
  //             resizeMode="cover"
  //             style={{
  //               marginLeft: SIZES.base,
  //               width: 80,
  //               height: 80,
  //               borderRadius: 80 / 2,
  //             }}
  //           />
  //         </TouchableOpacity>
  //         {/* Book Info */}
  //         <View style={{ marginLeft: SIZES.base, }}>
  //           <Text
  //             style={{
  //               marginTop: SIZES.radius,
  //               ...FONTS.h3,
  //               color: COLORS.white,
  //             }}
  //             numberOfLines={1}
  //           >
  //             {item.Value1}
  //           </Text>
  //         </View>

  //         {/*  <View
  //               style={{
  //                 marginRight: SIZES.base,
  //                 marginLeft: 16 * em,
  //                 flexDirection: "row",
  //                 alignItems: "center",
  //               //  width: 175
  //               }}
  //             >
  //                <TouchableOpacity
  //                 onPress={() => {
  //                     console.log("CurrentlySelectedItem--  ", item);
  //                   //  setCurrentlySelectedItem(item);
  //                   // // getAllSentRROperation(item, "Request");
  //                    makeReadRequest(item, bookItem);
  //                 }}
  //               >
  //                 <Image
  //                   source={icons.read_req_icon}
  //                   style={{
  //                     marginLeft: SIZES.radius,
  //                     width: 30,
  //                     height: 30,
  //                     opacity: 100,
  //                     tintColor: COLORS.white,
  //                   }}
  //                 />
  //               </TouchableOpacity>
  //             </View> */}
  //       </View>
  //     );
  //   };

  //   return (
  //     <View style={{ flex: 1, marginLeft: SIZES.padding4 }} >

  //       <View style={{ flexDirection: "row", marginTop: SIZES.paddingLow, }}>
  //         <View style={{ width: 150 * em }}>
  //           <Image
  //             source={icons.read_req_icon1}
  //             resizeMode="cover"
  //             style={{
  //               alignSelf: "center",
  //               // marginLeft: SIZES.paddingLow,
  //               width: 100 * em,
  //               height: 100 * em,
  //               borderRadius: 100 * em / 2,
  //             }}
  //           />
  //           <Text
  //             style={{
  //               ...FONTS.h2,
  //               color: COLORS.white,
  //               alignSelf: "center",
  //               marginTop: SIZES.radiusLow,
  //               // marginLeft: SIZES.paddingLow,
  //               // marginVertical: SIZES.paddingLow,
  //             }}
  //           >
  //             Invite Reader
  //           </Text>
  //         </View>
  //         {List && List.length > 0 ? (
  //           <FlatList
  //             removeClippedSubviews ={true}
  //             data={List}
  //             renderItem={renderItem}
  //             keyExtractor={item => item.Key}
  //             horizontal
  //             showsHorizontalScrollIndicator={false}
  //           />
  //         ) : (
  //           <Text
  //             style={[
  //               styles.textInput2, { color: "green", alignSelf: "center", marginLeft: 64 * em },
  //             ]}
  //           >
  //             {msgReaders}
  //           </Text>
  //         )}
  //       </View>
  //     </View>
  //   );
  // }

  function renderRecordingList() {
    // pass List = Recorders
    // const renderItem = ({ item, index }) => {
    //   return (
    //     <View key={index}>
    //       {_.filter(familyDetails, (o) => o.MemberUserID == item.trim()).map((obj) => (
    //         <View key={index} style={{ marginLeft: 8, width: 130, alignItems: "center" }}>
    //           <TouchableOpacity
    //             onPress={async () => {
    //               await downloadBundle(bookItem, userData.FullName.trim(), childData.NickName.trim());
    //               await goToRelevantScreen(bookItem, obj, childData);
    //             }}
    //           >
    //             <Image
    //               // source={(obj.Value2 == 1 || obj.Value2 == null) ? icons.user_icon : { uri: userImagePath + obj.Value2 }}
    //               source={
    //                 obj.AvatarID == 1 || obj.AvatarID == null
    //                   ? icons.user_icon :
    //                   { uri: userImagePath + obj.AvatarID }
    //               }
    //               resizeMode="cover"
    //               style={{
    //                 marginLeft: SIZES.base,
    //                 width: 80,
    //                 height: 80,
    //                 borderRadius: 80 / 2,
    //               }}
    //             />
    //           </TouchableOpacity>

    //           <View key={index} style={{ marginLeft: SIZES.base, }}>
    //             <Text
    //               style={{
    //                 marginTop: SIZES.radius,
    //                 ...FONTS.h3,
    //                 color: COLORS.white,
    //               }}
    //               numberOfLines={1}
    //             >
    //               {
    //               //!obj.NickName || (obj.NickName == "null" || obj.NickName == "" || obj.NickName == null) ?
    //                 userData.FullName
    //                // : obj.NickName
    //               }
    //             </Text>
    //           </View>

    //           {/*  <View
    //             style={{
    //             //  backgroundColor:COLORS.primary,
    //               marginRight: SIZES.base,
    //               marginLeft: 16 * em,
    //               flexDirection: "row",
    //               alignItems: "center",
    //             //  width: 175
    //             }}
    //           >
    //              <TouchableOpacity
    //               onPress={() => {
    //               //  console.log("recordFromName--  ", userData.FullName);
    //                 downloadBundle(bookItem, userData.FullName, childData.NickName);
    //                 navigation.navigate("BookDetail", {
    //                   bookItem: bookItem,
    //                   bookList,
    //                   recordFromName: userData.FullName,
    //                   recordToName: childData.NickName,
    //                   childItem: childData,
    //                   mode: "Listen"
    //                 });
    //             }}
    //             >
    //               <Image
    //                 source={icons.play_icon}
    //                 style={{
    //                   marginLeft: SIZES.radius,
    //                   width: 30,
    //                   height: 30,
    //                   opacity: 100,
    //                   tintColor: COLORS.royalBlue,
    //                 }}
    //               />
    //             </TouchableOpacity>
    //           </View> */}
    //         </View>
    //       ))}
    //     </View>
    //   );
    // };

    return (
      <View style={{ flex: 1, marginLeft: SIZES.padding4 }}>
        <View style={{ flexDirection: "row" }}>
          <View style={{ width: 150 * em, alignItems: "center" }}>
            <Image
              source={icons.listen_icon}
              resizeMode="cover"
              style={{
                backgroundColor: COLORS.white,
                width: 100 * em,
                height: 100 * em,
                borderRadius: (100 * em) / 2,
              }}
            />
            <Text
              style={{
                ...FONTS.h2,
                color: COLORS.white,
                marginTop: SIZES.radiusLow,
              }}
            >
              Listen
            </Text>
          </View>
          {defaultRecFlag ? (
            <View style={{ marginLeft: 8, width: 130, alignItems: "center" }}>
              <TouchableOpacity
                onPress={async () => {
                  await downloadBundleDefault(
                    bookItem,
                    "Reader" + defRecAvatar + "STO",
                    "Default"
                  );
                  navigation.navigate("BookDetail", {
                    bookItem: bookItem,
                    bookList,
                    recordFromName: "Reader" + defRecAvatar + "STO",
                    recordToName: "Default",
                    childItem: null, //childData,
                    mode: "Listen",
                    wishList: null,
                    familyID: userData.FamilyID,
                    parentScreen: "ChildView-Bookshelf",
                    isPurchased: true,
                    reqDetail: null,
                    reqItem: currentSelectedItem,
                    defRecAvatar: defRecAvatar,
                  });
                }}
              >
                <Image
                  //  source={require("../assets/icons/Mom.png")}

                  source={
                    defRecAvatar == "GPa"
                      ? icons.GPa_icon
                      : defRecAvatar == "GMa"
                      ? icons.GMa_icon
                      : defRecAvatar == "Dad"
                      ? icons.Dad_icon
                      : icons.Mom_icon
                  }
                  resizeMode="cover"
                  style={{
                    marginLeft: SIZES.base,
                    width: 80,
                    height: 80,
                    borderRadius: 80 / 2,
                  }}
                />
              </TouchableOpacity>

              <View style={{ marginLeft: SIZES.base }}>
                <Text
                  style={{
                    marginTop: SIZES.radius,
                    ...FONTS.h3,
                    color: COLORS.white,
                  }}
                  numberOfLines={1}
                >
                  {defRecAvatar == "GPa"
                    ? "Grandpa Owl"
                    : defRecAvatar == "GMa"
                    ? "Grandma Owl"
                    : defRecAvatar == "Dad"
                    ? "Daddy Owl"
                    : "Mama Owl"}
                </Text>
              </View>
            </View>
          ) : (
            <></>
          )}
          {/* {(List && List.length > 0) ?
            <FlatList
              removeClippedSubviews ={true}
              data={List}
              renderItem={renderItem}
              keyExtractor={(item, index) => index}
              horizontal
              showsHorizontalScrollIndicator={false}
            />
            :
            defaultRecFlag ? <></> :
            <Text style={[styles.textInput2, { color: "green", alignSelf: "center", marginLeft: 64 * em }]}>{msgRecorder}</Text>
          } */}
        </View>
      </View>
    );
  }

  function renderTitle() {
    return (
      <View style={{ flex: 1 }}>
        {/* Header */}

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
                width: 77 * em,
                height: 77 * em,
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
                width: 47 * em,
                height: 47 * em,
                borderRadius: 10,
                overflow: "hidden",
                alignSelf: "center",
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
                  width: 80 * em,
                  height: 80 * em,
                  borderRadius: 80 / 2,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#00B0F0" }}>
      {/* Body Section */}
      <ScrollView style={{ marginTop: SIZES.radius }}>
        {/* Books Section */}
        <View style={{ marginBottom: 8 * hm }}>{renderTitle()}</View>
        <View>
          <View style={{ marginTop: 4 * hm }}>{renderRecordingList()}</View>
          <View
            style={{
              marginTop: 20 * hm,
              borderBottomColor: COLORS.lightGray,
              borderBottomWidth: StyleSheet.hairlineWidth,
            }}
          />
          {/* <View>
            {renderRemainingList(readerList)}
          </View> */}
        </View>

        {/* {readerList.length > 0 || recorders.length > 0 ? (
          <View>
            <View style={{ marginTop: 24 * hm }}>
              {renderRecordingList(recorders)}
            </View>
            <View style={{ marginTop: 12 * hm }}>
              {renderRemainingList(readerList)}
            </View>
          </View>
        ) : (
          <Image
            source={icons.child3_icon}
            style={{
              marginLeft: SIZES.radius,
              backgroundColor: COLORS.black,
              borderRadius: 100 / 2,
              alignSelf: "flex-start",
              justifyContent: "space-evenly",
              width: 200,
              height: 200,

              tintColor: COLORS.white,
            }}
            resizeMode="cover"
          />
        )
        } */}
      </ScrollView>
    </View>
  );
};

export default InnerBookshelfAdult;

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
});
