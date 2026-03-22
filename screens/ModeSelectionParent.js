import React from "react";
import { useState, useEffect } from "react";
import { View, TouchableOpacity, StyleSheet, Image } from "react-native";
import Modal from "react-native-modal";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import RNFS from "react-native-fs";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import config from "../config.json";

let bookData = Singleton.getInstance();

const imageURL = config.rapidServerPath + config.BookImagePath;

const ModeSelectionParent = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { childData } = route.params;
  const { bookItem } = route.params;
  const { bookshelfData } = route.params;
  const { deviceResln } = route.params;
  const { familyID } = route.params;
  var [childItems, setChildItems] = React.useState([0]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [bookList, setBookList] = useState([]);
  const [adminData, setAdminData] = useState([]);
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
      // console.log("Mode selection for   ", childData);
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
    }
    fetchData();
  }, []);

  const takeReqAction = async (item) => {
    var bookPath =
      appBookPath +
      item.ImagePath +
      //  bookList.find((key) => key.Name == item.BookName).ImagePath +
      //images.bookImages.find((key) => key.name == item.BookName).UID +
      "/" +
      item.Name +
      "/" +
      deviceResln;
    var bookID = bookList.find((key) => key.Name == item.Name).BookID;
    //bookID = images.bookImages.find((key) => key.name == item.BookName).id;

    console.log("BOOK PATH IS -" + bookPath);
    await RNFS.exists(bookPath).then(async (resp) => {
      //console.log("IS PATH EXIST  ", resp);
      var bookItem = bookList.filter(
        (bookList) => bookList.Name == item.Name
      )[0];
      resp
        ? // getAllPagesNavigate(bookID, item.BookName, fromName, toName, mode)
          await RNFS.readDir(bookPath + "/").then((result) => {
            // number of files in a folder
            const numOfItems = result.length;
            console.log("NUMBER OF PAGES-   ", numOfItems);
            if (numOfItems > 8) {
              navigation.navigate("BookDetail", {
                bookItem: bookItem, // item,
                loggedUser: logUser,
                loggedUserData: userData,
                bookshelfData: bookshelfData,
                parentScreen: "Bookshelf",
                bookList,
                mode: "READ",
                wishList: null,
                familyID: userData ? userData.FamilyID : null,
                isPurchased: true,
              });
            } else {
              console.log("***** cleanBookStorage & move on to BookDetail  ");
              cleanBookStorage(bookID);
              navigation.navigate("BookDetail", {
                bookItem: bookItem, // item,
                loggedUser: logUser,
                loggedUserData: userData,
                bookshelfData: bookshelfData,
                parentScreen: "Bookshelf",
                bookList,
                mode: "READ",
                wishList: null,
                familyID: userData ? userData.FamilyID : null,
                isPurchased: true,
              });
            }
          })
        : navigation.navigate("BookDetail", {
            bookItem: bookItem, // item,
            loggedUser: logUser,
            loggedUserData: userData,
            bookshelfData: bookshelfData,
            parentScreen: "Bookshelf",
            bookList,
            mode: "READ",
            wishList: null,
            familyID: userData ? userData.FamilyID : null,
            isPurchased: true,
          });
    });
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
              navigation.navigate("ParentHome", {
                // childData: childData,
                // AvatarID: childData.AvatarID,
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
          {
            // Commented this icon for beta release as per HMR-760
            <TouchableOpacity
              onPress={async () => {
                navigation.navigate("InnerBookshelfAdult", {
                  childData: childData,
                  bookItem: bookItem,
                  currentSelectedItem: null,
                  // defaultDone
                  // remainingList: remainingList,
                });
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
          }
          <TouchableOpacity
            onPress={() => {
              takeReqAction(bookItem);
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
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("InnerBookshelfParent", {
                bookItem: bookItem,
                familyID: familyID,
              });
            }}
          >
            <Image
              source={icons.record_icon1}
              style={{
                marginLeft: SIZES.padding4,
                width: 120 * em,
                height: 120 * em,
                // backgroundColor: COLORS.lightBlue,
                borderRadius: (120 * em) / 2,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#00B0F0" }}>
      <View style={{ height: 80, marginTop: SIZES.radius }}>
        {renderTopBar()}
      </View>
      <View style={{ marginTop: -12 * em }}>{renderImgButtons()}</View>
    </View>
  );
};

export default ModeSelectionParent;
