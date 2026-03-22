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
  ImageBackground,
} from "react-native";
import Modal from "react-native-modal";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import RNFS from "react-native-fs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import config from "../config.json";
import SelectListModal from "./SelectListModal";
//import HomeBG from "../assets/images/home2960x1440.jpg";
//import FamilyListModal from "./FamilyListModal";
//import { zip, unzip, unzipAssets, subscribe } from "react-native-zip-archive";

let bookData = Singleton.getInstance();

const imageURL = config.rapidServerPath + config.BookImagePath;

const ModeSelectionChild = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { childData } = route.params;
  const { bookItem } = route.params;
  const { currentSelectedItem } = route.params;
  //  const { remainingList } = route.params;
  var [childItems, setChildItems] = React.useState([0]);
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [bookList, setBookList] = useState([]);
  var [bookToBuy, setbookToBuy] = useState([]);
  const [searchValue, setSearchValue] = useState();
  const [adminData, setAdminData] = useState([]);
  //  const [showCart, setShowCart] = useState(true);
  const [filteredBooks, setFilterData] = useState();
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [finalKeyValuePair, setFinalKeyValuePair] = useState([]);
  var [searchView, setSearchView] = useState(false);
  var [defaultDone, setDefaultDone] = useState(false);
  const onChangeSearch = (retVal) => setFilterData(retVal);
  var [appDocPath] = React.useState(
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
      console.log("Mode selection for   ", childData);
      //  await downloadRec();
      // var date = utilities.getCurrentDate();

      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);

      const familyDetails = await common.getAsyncVal("FamilyDetails");
      const familyAdmin = await common.getAsyncVal("FamilyAdminData");
      setAdminData(familyAdmin);

      const childIinfo = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 1 &&
          familyDetails.IsACTIVE == 1 &&
          familyDetails.IsReader == 0
      );
      // await common.getAsyncVal("ChildrenData");
      setChildItems(childIinfo);

      await coreService.getAllBooks().then((res) => {
        // console.log("RESPONSE DATA - GETALLBOOKS -     " , res);
        setBookList(res);
        // setFilterData(res);
      });
      var res = await common.getAsyncVal("RESOLUTION");
      setDeviceResolution(() => {
        return res;
      });
    }
    fetchData();
  }, []);

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  const getAllPagesNavigate = async (childData) => {
    try {
      console.log("getAllPagesNavigate " + bookItem.BookID, bookItem.Name);
      await coreService.getAllBookPages(bookItem.BookID).then((resp) => {
        navigation.navigate("BookContentChild", {
          bookItem: bookItem,
          bookPages: resp.data,
          childItem: childData,
          mode: "READ",
          isPurchased: true,
          reqItem: currentSelectedItem,
          parentScreen: "ChildView-Bookshelf",
        });
      });
    } catch (err) {
      console.log("ERROR : " + err);
      common.callWriteLog(err, "In getAllPagesNavigate");
    }
  };

  const goToRelevantScreen = async (item, childData) => {
    console.log(
      " goToRelevantScreen => METHOD DATA IS - " +
        JSON.stringify(item.Name) +
        "        " +
        JSON.stringify(childData.NickName)
      // toName
    );

    var bookPath =
      appBookPath +
      item.ImagePath +
      "/" +
      item.Name + // item.BookName
      "/" +
      deviceResln;

    await RNFS.exists(bookPath).then(async (resp) => {
      resp
        ? getAllPagesNavigate(childData)
        : navigation.navigate("BookDetail", {
            bookItem: bookItem,
            childItem: childData,
            parentScreen: "ChildView-Bookshelf",
            isPurchased: true,
            bookList,
            mode: "READ",
            wishList: null,
          });
    });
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

  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }

  // const downloadRec = async ()=>
  // {
  //  await downloadDefaultRec(bookItem,"ReaderSTO","Default");
  //  await downloadDefaultRec(bookItem,"ReaderSTO2","Default");
  //  defaultDone = true;
  //  setDefaultDone(true);
  // }

  //  var processPercent = 0;
  //  const downloadDefaultRec = async (item, fromName, toName) => {
  //   // console.log("Expected LOG--  ", fromName +"   "+ toName);
  //   // console.log("item--   ", item);
  //   var recFileName = item.Name + "-" + fromName + "-" + toName; // item.BookName
  //   var downloadFileName = item.Name + "-" + fromName + "-" + toName + ".zip"; // name of the file on server
  //   console.log(recFileName);
  //   var retVal = 0;
  //   var recSavePath = appRecPath + item.Name + "/" + fromName + "/" + toName;
  //   var folderPath =
  //     RNBackgroundDownloader.directories.documents + "/Recordings/";
  //   var bundleDownloadURL = config.rapidServerPath + config.DownloadFile;
  //   var downloadFilePath = config.Recordings + downloadFileName; // path of the file on server
  //   console.log(downloadFilePath);
  //   var task = RNBackgroundDownloader.download({
  //     id: String(item.RequestId),
  //     url: bundleDownloadURL,
  //     headers: {
  //       Apikey: "XYZ",
  //       Authorization: logUser ? logUser.token : "",
  //       path: downloadFilePath,
  //     },
  //     destination:
  //       folderPath + "/" + item.Name + "/" + fromName + "/" + toName + ".zip",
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
  //         folderPath + "/" + item.Name + "/" + fromName + "/" + toName + ".zip",
  //         folderPath + "/" + item.Name + "/" + fromName + "/" + toName,
  //         "UTF-8"
  //       )
  //         .then((path) => {
  //           console.log(`UnZip completed at ${path}`);
  //           RNFS.unlink(
  //             folderPath +
  //               "/" +
  //               item.Name +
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

  const validatePIN = async (readPIN) => {
    console.log("Captcha- ", adminData.PIN);
    console.log("navMode- ", navMode);
    if (readPIN) {
      readPIN == adminData.PIN
        ? navMode == "CHILDVIEW"
          ? (setExitModalVisible(false),
            navigation.navigate("ChildrenHome", {
              childData: currentlySelectedItem,
              AvatarID: currentlySelectedItem.AvatarID,
            }))
          : (await common.removeKey("childDataRecord"),
            navigation.navigate("ParentHome"))
        : //common.showAlertMsg("ERROR", "Try Again", "warning", 3000);
          setValidationText("ERROR: Wrong PIN!");
      // setReadCaptcha("");
    } else {
      // common.showAlertMsg("ERROR", "Family PIN Please:", "warning", 3000);
      setValidationText("ERROR: Missing PIN!");
    }
  };

  function renderTopBar() {
    return (
      <View
        style={{
          flex: 1,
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

          {/* <Image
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
                  borderRadius: 30 / 2,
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
              </Text> */}
        </View>

        {/* Child Switch Modal */}
        <View
          style={{
            flexDirection: "row", //marginRight:60*em
            // backgroundColor: COLORS.primary,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("ChildrenHome", {
                childData: childData,
                AvatarID: childData.AvatarID,
              });
            }}
          >
            <Image
              source={icons.home_icon}
              style={{
                //  marginLeft: SIZES.radius,
                width: 80 * em,
                height: 80 * em,
                // backgroundColor: COLORS.lightBlue,
                borderRadius: 80 / 2,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function renderImgButtons() {
    return (
      <View style={{ alignItems: "center" }}>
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

        <View style={{ flexDirection: "row", marginTop: SIZES.padding }}>
          <TouchableOpacity
            onPress={async () => {
              //  await downloadRec().then((res) => {
              //   console.log("RES- ", res);
              navigation.navigate("InnerBookshelf", {
                childData: childData,
                bookItem: bookItem,
                currentSelectedItem: currentSelectedItem,
                // defaultDone
                // remainingList: remainingList,
              });
              //  })

              // //  setTimeout(() => {
              //   navigation.navigate("InnerBookshelf", {
              //     childData: childData,
              //     bookItem: bookItem,
              //     currentSelectedItem: currentSelectedItem,
              //     defaultDone
              //    // remainingList: remainingList,
              //   });
              // // }, 3000);
            }}
          >
            <Image
              source={icons.listen_icon}
              style={{
                //  marginLeft: SIZES.radius,
                width: 120 * em,
                height: 120 * em,
                // backgroundColor: COLORS.royalBlue,
                borderRadius: (120 * em) / 2,
              }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              goToRelevantScreen(bookItem, childData);
            }}
          >
            <Image
              source={icons.read_icon1}
              style={{
                marginLeft: SIZES.padding4,
                width: 120 * em,
                height: 120 * em,
                // backgroundColor: COLORS.lightBlue,
                borderRadius: (120 * em) / 2,
              }}
            />
          </TouchableOpacity>

          {
            // Commented this icon for beta release as per HMR-760
            /* <TouchableOpacity               
                onPress={() => {
                  common.showAlertMsg("Info", "Under-Construction", "info", 3000);
                }}
              >
                <Image
                  source={icons.record_icon1}
                  style={{
                    marginLeft: SIZES.padding4,
                    width: 120 * em,
                    height: 120 * em,     
                   // backgroundColor: COLORS.lightBlue,
                    borderRadius: 120 * em / 2,
                  }}
                />
              </TouchableOpacity> */
          }
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#00B0F0" }}>
      <View style={{ height: 80, marginTop: SIZES.radius }}>
        {renderTopBar()}
      </View>
      {/* Body Section */}
      <View style={{ marginTop: -12 * em }}>{renderImgButtons()}</View>
    </View>
  );
};

export default ModeSelectionChild;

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
