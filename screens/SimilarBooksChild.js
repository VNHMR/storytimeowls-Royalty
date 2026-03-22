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

var bookLocalPath, token;
const imageURL = config.rapidServerPath + config.BookImagePath;
const userImagePath = config.rapidServerPath + config.UserImagePath;

const SimilarBooksChild = ({ route, navigation }) => {
  var { bookItem } = route.params;
  var { mode } = route.params;
  var { childItem } = route.params;
  var { familyID } = route.params;
  var { reqDetail } = route.params;
  var { reqItem } = route.params;
  var { bookPages } = route.params;
  var { isPurchased } = route.params;
  var { recordFromName } = route.params;
  var { recordToName } = route.params;
  var { bookshelfData } = route.params;
  var { parentScreen } = route.params;
  var { defRecAvatar } = route.params; // for Default req

  var [loggedUser, setloggedUser] = useState();
  var [userData, setUserData] = useState([]);
  var [filteredBooks, setFilterData] = useState();
  var [bookList, setBookList] = useState([]);
  var [existedChild, setExistedChild] = useState();
  var [cartItems, setCartItems] = useState([]);
  var [recorders, setRecorders] = useState([]);
  var [BSFamList, setBSFamList] = useState([]);
  var [isPurchased, setIsPurchased] = React.useState(isPurchased);
  var [bookshelfData, setBookshelfData] = React.useState([]);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [connFamily, setConnFamily] = React.useState([]);
  var [familyIDs, setFamilyIDs] = React.useState([]);
  var [filteredFamilyArray, setFilteredFamilyArray] = React.useState([]);
  const [readerModalVisible, setReaderModalVisible] = useState(false);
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
      var userData = await common.getAsyncVal("LoggedUserData");
      setUserData(userData);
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

      // CODE FOR BUY FOR SECTION
      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
      if (connFamilyInfo) {
        setConnFamily(connFamilyInfo);
        const famIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
        familyIDs = famIDs;
        setFamilyIDs(famIDs);

        var csvFamilyIDs = familyIDs
          .map(function (d) {
            return JSON.stringify(d);
          })
          .join()
          .trim();

        await getBookstoreFamilyList(csvFamilyIDs, user.token);
      }
    }
    fetchData();
  }, []);

  const getBookstoreFamilyList = async (familyIDs, token) => {
    try {
      await coreService
        .getBookstoreFamilyList(familyIDs, token)
        .then(async (res) => {
          setBSFamList(res.data);
          await setupBuyForData(res.data, bookItem.BookID);
        })

        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const setupBuyForData = async (BSFamList, bookID) => {
    var bookShelfData = BSFamList.find(
      (o) => o.BookID == bookID //bookItem.BookID
    );
    bookshelfData = bookShelfData;
    setBookshelfData(bookShelfData);
    // console.log("bookShelfData :   " + bookShelfData);
    // if (bookshelfData) {
    //   const purchasedFam = bookShelfData.FamilyID.split(", ");
    //   const desiredFamily = purchasedFam.map((str) => {
    //     return Number(str);
    //   });
    //   console.log("ISPURCHASED :" + desiredFamily.includes(userData.FamilyID));
    //   setIsPurchased(desiredFamily.includes(userData.FamilyID));
    //   var famArr = familyIDs.filter((value) => !desiredFamily.includes(value));
    //   setFilteredFamilyArray(famArr);
    // }
  };

  function getImage(parentScreen, childItem) {
    var image = "",
      name = "",
      ps = parentScreen.trim();
    if (ps == "ChildView-Bookshelf") {
      image = icons.book_shelf_icon1;
      name = "Bookshelf";
    } else if (ps == "ChildView-Bookstore") {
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
          <TouchableOpacity
            onPress={async () => {
              await setupBuyForData(BSFamList, item.BookID);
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
            if (parentScreen == "ChildView-Bookshelf") {
              navigation.navigate("BookShelfChild", { childData: childItem });
            } else if (parentScreen == "ChildView-Bookstore") {
              navigation.navigate("ChildrenHome", {
                childData: childItem,
                AvatarID: childItem.AvatarID,
              });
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
            navigation.navigate("InnerBookshelf", {
              childData: childItem,
              bookItem: bookItem,
              currentSelectedItem: reqItem,
              //  remainingList: remainingList,
            });
            // existedChild && reqItem && mode == "Listen"                                     // commented to fix HMR-732
            //   ? navigation.navigate("InnerBookshelf", {
            //       childData: childItem,
            //       bookItem: bookItem,
            //       currentSelectedItem: reqItem,
            //       //  remainingList: remainingList,
            //     })
            //   : navigation.navigate("BookContentChild", {
            //       bookItem: bookItem,
            //       bookPages: bookPages,
            //       childItem: childItem,
            //       recordFromName: recordFromName,
            //       recordToName: recordToName,
            //       recFlag: recordToName ? true : false,
            //       mode: mode,
            //       isPurchased: isPurchased,
            //       familyID: familyID,
            //       reqDetail: reqDetail,
            //       reqItem: reqItem,
            //       parentScreen: parentScreen,
            //       defRecAvatar: defRecAvatar
            //     });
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
      </View>
    );
  }

  async function checkAndAddToCart(selectedFamily) {
    var ocd = await common.getAsyncVal("CartData");
    var oldCartData = ocd ? ocd : [];
    const found =
      oldCartData.length > 0
        ? oldCartData.some(
            (obj) =>
              obj.BookID === bookItem.BookID &&
              obj.FamilyID === selectedFamily.FamilyID
          )
        : false;
    console.log(" ITEM Found- ", found);
    if (found) {
      common.showAlertMsg(
        "info",
        "Item already added to cart",
        "warning",
        3000
      );
    } else {
      // await getWishlist(selectedFamily.FamilyID, userData.token);
      var assembleData = { ...bookItem, ...selectedFamily };
      cartItems = [...oldCartData, assembleData];
      common.setAsyncVal("CartData", cartItems);
      common.showAlertMsg("Info", "Item added to cart", "info", 3000);
    }
  }

  function renderBuyForSection(familyIDArray) {
    const renderItem = ({ item, index }) => {
      return (
        <View style={{ marginLeft: 8 * em }} key={index}>
          {_.filter(connFamily, (o) => o.FamilyID === item).map((obj, j) => (
            <TouchableOpacity
              key={j}
              onPress={() => {
                checkAndAddToCart(obj);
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
        {/* existedChild ? (
          <></>
        ) : bookshelfData ? (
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
              Yay! All your connected families have this book.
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
          </View>
        ) */}
      </View>
    </View>
  );
};

export default SimilarBooksChild;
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
});
