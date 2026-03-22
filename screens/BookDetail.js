import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  FlatList,
  ScrollView,
  Animated,
  StyleSheet,
  Platform,
} from "react-native";
import RNFS from "react-native-fs";
import Modal from "react-native-modal";
import { FONTS, COLORS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../services/coreService";
import config from "../config.json";
import common from "../services/common";
import _ from "underscore";
import SubscriptionModal from "./subscriptionModal";

var bookLocalPath, token;
const imageURL = config.rapidServerPath + config.BookImagePath;
const userImagePath = config.rapidServerPath + config.UserImagePath;

const BookDetail = ({ route, navigation }) => {
  var processPercent = 0;
  var { bookItem } = route.params;
  var { bookList } = route.params;
  var { mode } = route.params;
  var { familyID } = route.params;
  var { parentScreen } = route.params;
  var { reqItem } = route.params;
  var recordFromName = route.params.recordFromName;
  var recordToName = route.params.recordToName;

  // From BookCategory/Similar books
  var { bookshelfData } = route.params;
  // var { childItem } = route.params;

  // From Preview
  //  var { bookItem } = route.params;
  var { wishList } = route.params; // When coming from WL tab
  var { childItem } = route.params;
  var { reqDetail } = route.params; // for childBookcontent also
  var { defRecAvatar } = route.params; // for childBookcontent Default req
  // From childView InnerBookshelf
  var { isPurchased } = route.params;
  var { showDemoOnly } = route.params; // For Bookstore demo pages
  var [isInitialized, setIsInitialized] = React.useState(false);
  var [bookDir, setBookDir] = React.useState("");
  var [userData, setUserData] = React.useState([]);
  var [demoPages, setDemoPages] = React.useState([]);
  var [filteredBooks, setFilterData] = React.useState();
  var [processView, setProcessView] = React.useState("DOWNLOAD");
  const [subsPlans, setSubsPlans] = useState([]);
  const [connFamily, setConnFamily] = React.useState([]);
  var [familyIDs, setFamilyIDs] = React.useState([]);
  const [csvFamilyIDs, setCsvFamilyIDs] = React.useState([]);
  var [subscribedFam, setSubscribedFam] = React.useState([]);
  var [selectedFamilyID, setSelectedFamilyID] = React.useState([]);
  var [nonSubscribedFam, setNonSubscribedFam] = React.useState([]);
  const [filteredWL, setFilteredWL] = React.useState([]); // For families in WL
  const [familyNotInWL, setFamilyNotInWL] = React.useState([]); // For families not in WL
  const [filteredFamilyArray, setFilteredFamilyArray] = React.useState([]);
  var [isPurchased, setIsPurchased] = React.useState(isPurchased);
  var [progressPercent, setProgressPercent] = React.useState(0);
  const [ImagePath, setImagePath] = React.useState(imageURL);
  const [scrollViewWholeHeight, setScrollViewWholeHeight] = React.useState(1);
  const [scrollViewVisibleHeight, setScrollViewVisibleHeight] =
    React.useState(0);
  const [scrollViewWholeWidth, setScrollViewWholeWidth] = React.useState(1);
  const [scrollViewVisibleWidth, setScrollViewVisibleWidth] = React.useState(0);
  const [subsModalVisible, setSubsModalVisible] = useState(false);
  var [deviceResln, setDeviceResolution] = React.useState("");
  var [bookDir, setBookDir] = React.useState("");
  var [recFlag, setRecFlag] = React.useState(false);
  var [bookPageList, setBookPages] = React.useState([]);
  var [cartItems, setCartItems] = useState([]);
  var [famWL, setFamWL] = useState([]);
  var [pageCount, setPageCount] = React.useState(config.PreviewLength);

  const indicator = new Animated.Value(0);
  const [numOfLines, setNumOfLines] = React.useState(1);
  const [hasMore, setHasMore] = React.useState(false);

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
  const onTextLayout = (e) => {
    //we are checking if the original text lines are above our minimum number of lines
    setHasMore(e.nativeEvent.lines.length > numOfLines);
    //storing original number of lines
    setNumOfLines(e.nativeEvent.lines.length);
  };

  useEffect(() => {
    async function fetchData() {
      bookLocalPath = null;
      console.log(
        "PARENT SCREEN -  ",
        parentScreen +
          "   " +
          isPurchased +
          "   " +
          JSON.stringify(bookItem.Name)
      );
      console.log("MODE IN BOOKDETAIL-  ", mode);
      var user = await common.getAsyncVal("LoggedUser");
      var logUserData = await common.getAsyncVal("LoggedUserData");
      userData = user;
      setUserData(user);
      var notSubscribedFam = await common.getAsyncVal("NotSubscribedFamilies");
      setNonSubscribedFam(notSubscribedFam);

      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");

      if (connFamilyInfo) {
        setConnFamily(connFamilyInfo);

        const connfamilyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
        familyIDs = connfamilyIDs;
        setFamilyIDs(connfamilyIDs);
        // console.log("### FamilyID --  ", connfamilyIDs);
        var csvFamilyIDs = connfamilyIDs
          .map(function (d) {
            return JSON.stringify(d);
          })
          .join()
          .trim();
        // console.log("### csvFamilyIDs --  ", csvFamilyIDs);
        setCsvFamilyIDs(csvFamilyIDs);

        //  await getSubscribedFamiliesFilter(csvFamilyIDs, user.token);
        coreService.GetSubscriptions().then((resp) => {
          setSubsPlans(resp);
          // console.log("### SUBS PLAN --  ", resp);
        });

        // if (bookshelfData) {
        //   // await buyForFamily(bookshelfData);
        //   const purchasedFam = String(bookshelfData.FamilyID).split(", "); // Useful for Bookstore and Buy For section

        //   const desiredFamily = purchasedFam.map((str) => {
        //     return Number(str);
        //   });
        //   isPurchased = desiredFamily.includes(userData.FamilyID);
        //   setIsPurchased(desiredFamily.includes(userData.FamilyID));
        //   setFilteredFamilyArray(
        //     familyIDs.filter((value) => !desiredFamily.includes(value))
        //   );
        //   // console.log("Filtered Family - ", familyIDs.filter((value) => !desiredFamily.includes(value)));
        // } else {
        //   if (parentScreen == "Wishlist") {
        //     const myBookshelf = await common.getAsyncVal("FamilyBookshelf");
        //     const isBookPurchased = myBookshelf.find(
        //       (obj) => obj.BookID == bookItem.BookID
        //     );
        //     console.log("myBookshelf- ", myBookshelf[0]);

        //     isPurchased = isBookPurchased ? true : false;
        //     isBookPurchased ? setIsPurchased(true) : setIsPurchased(false); // setIsPurchased(isBookPurchased? true : false)
        //   } else if (
        //     parentScreen == "ChildView-Bookshelf" || parentScreen == "Bookshelf" || parentScreen == "ReadRequest"
        //   ) {
        //     isPurchased = isPurchased;
        //     setIsPurchased(isPurchased);
        //   } else {
        //     isPurchased = false;
        //     setIsPurchased(false);
        //   }
        // }
      }

      await getAllBookPages();
      await setPathModeFilters(isPurchased);

      // From Preview Screen
      if (wishList) {
        var bookWL = wishList.filter((key) => key.BookID == bookItem.BookID);
        setFilteredWL(bookWL);
        //  console.log("Filtered WL - ", bookWL);

        const famNotInWL = connFamilyInfo.filter((md) =>
          bookWL.every((fd) => fd.FamilyID !== md.FamilyID)
        ); // filter an array of objects with another array of objects
        //  console.log("family Not In WL - ", famNotInWL);
        setFamilyNotInWL(famNotInWL);
      }
      setIsInitialized(true);
    }
    fetchData();
  }, [bookItem]);

  // async function buyForFamily(bookshelfData) {
  //   const purchasedFam = bookshelfData.FamilyID.split(", ");
  //    console.log("Purchased Family - ", purchasedFam);

  //   const desiredFamily = purchasedFam.map((str) => {
  //     return Number(str);
  //   });
  //     console.log("Desired Family - ", desiredFamily);
  //   setIsPurchased(desiredFamily.includes(loggedUserData.FamilyID));
  //   setFilteredFamilyArray(familyIDs.filter((value) => !desiredFamily.includes(value)));
  //    console.log("Filtered Family - ", familyIDs.filter((value) => !desiredFamily.includes(value)));
  // }

  const getSubscribedFamiliesFilter = async (famIDs, token) => {
    try {
      await coreService
        .getSubscribedFamilies(famIDs, token)
        .then(async (res) => {
          console.log("getSubscribedFamilies-    ", res.data.length);
          subscribedFam = res.data;
          setSubscribedFam(res.data);
          const arrfamilyIDs =
            "[" + res.data.map(({ FamilyID }) => FamilyID) + "]";
          var nonSubscribed = familyIDs.filter(
            (x) => !arrfamilyIDs.includes(x)
          );
          console.log("nonSubscribed- " + nonSubscribed);
          nonSubscribedFam = nonSubscribed;
          setNonSubscribedFam(nonSubscribed);
          await common.setAsyncVal("NonSubscribedFamilies", nonSubscribed);
        })
        .catch((err) => {
          console.log(err);
          common.callWriteLog(err, "BookDetails - getSubscribedFamilies");
        });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "BookDetails - getSubscribedFamilies");
    }
  };

  const getWishlist = async (familyIDs, token) => {
    try {
      //  console.log("GET ALL WISHLIST");
      await coreService
        .getAllWishlist(familyIDs, token)
        .then((res) => {
          const filteredWL = res.data.INCOMINGWISHLIST.filter(
            (obj) => obj.ReqStatus != "8" && obj.BookID == bookItem.BookID // && obj.ReqStatus != "9"
          );
          // console.log("### GET ALL WISHLIST---  ", filteredWL);
          famWL = filteredWL;
          //  setWishList(filteredWL);
          // const filteredIncomingReq = res.data.INCOMINGWISHLIST.filter(
          //   (obj) =>
          //     obj.ReqStatus != "8" &&
          //     obj.ReqStatus != "9" // Status 9 for Purchased
          // );
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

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
      await getWishlist(selectedFamily.FamilyID, userData.token);
      var assembleData =
        famWL && famWL.length > 0
          ? famWL[0]
          : { ...bookItem, ...selectedFamily };
      cartItems = [...oldCartData, assembleData];
      common.setAsyncVal("CartData", cartItems);
      common.showAlertMsg("Info", "Item added to cart", "info", 3000);
    }
  }

  const setPathModeFilters = async (isPurchased) => {
    childItem ? setRecFlag(true) : setRecFlag(false);
    bookDir =
      config.BookPhotos + bookItem.ImagePath + "/" + bookItem.Name + "/";
    setImagePath(
      RNBackgroundDownloader.directories.documents +
        config.BookPhotos +
        bookItem.ImagePath +
        "/" +
        bookItem.Name +
        "/" +
        deviceResln +
        "/COVERFRONT/JPG"
    );
    await common.getAsyncVal("RESOLUTION").then((res) => {
      deviceResln = res;
      setDeviceResolution(() => {
        return res;
      });
    });

    bookLocalPath =
      RNBackgroundDownloader.directories.documents + bookDir + deviceResln;
    // ABOVE LINE CREATES RESOLUTION FOLDER WHEN ONLY FEW FILES ZIPPED AND SENT TO CLIENT
    //console.log("BookLocalPath - ", bookLocalPath);
    //setDirExists(await RNFS.exists(bookLocalPath));
    await RNFS.exists(bookLocalPath).then((resp) => {
      if (resp) {
        processView = "PLAY";
        setProcessView("PLAY");
        console.log("DIR EXISTS");
      } else {
        processView = "DOWNLOAD";
        setProcessView("DOWNLOAD");
        console.log("DIR DOES NOT EXIST");
        if (parentScreen == "ChildView-Bookshelf") {
          downloadBook(userData, isPurchased);
        }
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

  const downloadBook = async (userData, isPurchased) => {
    setProcessView("PROGRESS");
    var bundleURL = config.rapidServerPath;
    bundleURL +=
      userData && userData.token && isPurchased
        ? // bundleURL += userData && userData.token && (isPurchased || mode !== "READ")   // TODO: Remove mode after adding isPurchased in DB
          config.GetAllPages
        : config.GetPreviewPages;
    if (bookDir == "")
      bookDir =
        config.BookPhotos + bookItem.ImagePath + "/" + bookItem.Name + "/";
    bundleURL +=
      bookDir.split(" ").join("%20").split("'").join("%27") + deviceResln;
    // console.log("URL OF ZIP - " + bundleURL);

    // if (userData && userData.token && (isPurchased || mode !== "READ")) {
    if (userData && userData.token && isPurchased) {
      bundleURL = bundleURL.split("all//").join("all/");
    } else {
      bundleURL = bundleURL.split("preview//").join("preview/");
    }

    console.log("URL OF ZIP - " + bundleURL);
    console.log("bookLocalPath-- ", bookLocalPath);
    let task = RNBackgroundDownloader.download({
      id: "bookItem.BookID",
      url: bundleURL,
      headers: {
        Apikey: "XYZ",
        Authorization: userData ? userData.token : "",
      },
      destination: bookLocalPath + ".zip",
    })
      .begin((expectedBytes) => {
        console.log(`Going to download ${expectedBytes} bytes!`);
        setProcessView("PROGRESS");
      })
      .progress((percent) => {
        processPercent = Number(percent * 100);
        setProgressPercent(parseFloat(processPercent).toFixed(0));
        console.log("Downloaded: " + processPercent + "%");
      })
      .done(() => {
        console.log("Download is done!");
        unzip(bookLocalPath + ".zip", bookLocalPath, "UTF-8")
          .then((path) => {
            //console.log(`UnZip completed at ${path}`);
            RNFS.unlink(bookLocalPath + ".zip");
            setProcessView("PLAY");
          })
          .catch((error) => {
            console.error(error);
            setProcessView("DOWNLOAD");
          });
      })
      .error((error) => {
        console.log("Download canceled due to error: ", error);
        setProcessView("DOWNLOAD");
      });
  };

  const getAllBookPages = async () => {
    try {
      // if (
      //   userData && userData.token && isPurchased
      // )
      console.log("Else flow" + bookItem.DemoPageID);
      bookList.filter((item) => {
        if (bookItem.Name == item.Name) {
          setBookPages(
            bookItem.DemoPageID.split(",").map((element) => {
              return element.trim();
            })
          );
        }
      });
      console.log("BOOK DEMO PAGES -", bookPageList);
      // }
    } catch (err) {
      console.log("ERROR : " + err);
      // setProcessView(false);
    }
  };

  const playBookPages = async () => {
    const ps =
      parentScreen == "ChildView-Bookshelf" ||
      parentScreen == "ChildView-Bookstore"
        ? true
        : false;
    processView == "PLAY"
      ? navigation.navigate(ps == true ? "BookContentChild" : "BookContent", {
          bookItem: bookItem,
          bookPages: bookPageList,
          childItem: childItem,
          recordFromName: recordFromName,
          recordToName: recordToName,
          recFlag: recordToName && parentScreen != "Bookshelf" ? true : false,
          mode: mode,
          isPurchased: isPurchased,
          familyID: familyID,
          reqDetail: reqDetail,
          reqItem: reqItem,
          bookshelfData: bookshelfData,
          parentScreen: parentScreen,
          showDemoOnly: showDemoOnly,
          defRecAvatar: defRecAvatar,
        })
      : downloadBook(userData, isPurchased);
  };

  const LineDivider = () => {
    return (
      <View style={{ width: 1, paddingVertical: 5, height: 120 * hm }}>
        <View
          style={{
            flex: 1,
            borderLeftColor: COLORS.lightGray2,
            borderLeftWidth: 1,
          }}
        ></View>
      </View>
    );
  };

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
          justifyContent: "flex-start",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={{ marginLeft: SIZES.padding }}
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
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            margintop: 8,
            height: 80 * hm,
          }}
        >
          <Text style={{ ...FONTS.h2, color: COLORS.white }}>
            {bookItem.Name}
          </Text>
          {/* <Text style={{ ...FONTS.h3, color: COLORS.white }}>Author Name</Text> */}
        </View>
      </View>
    );
  }

  function renderBookImage() {
    var isImgExist = RNFS.exists(
      appBookPath + bookItem.ImagePath + "/COVERFRONT.jpg"
      // bookList.find((key) => key.BookID == bookItem.BookID)
    );
    return (
      <View
        style={{
          flex: 5,
          padding: SIZES.paddingLow,
          // borderWidth: 1,
          // borderColor: 'red'
        }}
      >
        {/* Book Cover */}
        <TouchableOpacity
          style={{
            alignSelf: "center",
            marginLeft: SIZES.paddingLow,
            width: 230 * em,
            height: 230 * em,
            borderRadius: 17 * em,
            overflow: "hidden",
          }}
          onPress={() => playBookPages()}
        >
          <ImageBackground
            style={{
              alignSelf: "center",
              marginLeft: SIZES.paddingLow,
              width: 230 * em,
              height: 230 * em,
              borderRadius: 17 * em,
              overflow: "hidden",
            }}
            // imageStyle={{ borderRadius: 17 * em }}
            source={
              isImgExist
                ? {
                    uri: appBookPath + bookItem.ImagePath + "/COVERFRONT.jpg",
                    // bookList.find((key) => key.BookID == bookItem.BookID)
                  }
                : { uri: appBookPath + "defaultBook.jpg" }
            }
            resizeMode="cover"
          >
            {/* PERCENTAGE DISPLAY */}
            {processView === "PROGRESS" && userData ? (
              <Text
                style={{
                  ...FONTS.h5,
                  color: COLORS.darkBlue,
                  zIndex: 410,
                  // position: "relative",
                  marginTop: "82%",
                  marginLeft: "72 %",
                  width: 37 * em,
                  height: 37 * em,
                  fontWeight: "bold",
                  position: "absolute",
                  paddingLeft: 20 * em,
                  margin: 7 * em,
                }}
              >
                {progressPercent}%
              </Text>
            ) : null}
            {/* PLAY BUTTON */}
            <TouchableOpacity
              // style={{
              //   zIndex: 400,
              //   position: "relative",
              // }}
              onPress={() => playBookPages()}
            >
              {/* Download/Process/Play */}
              {isInitialized ? (
                <Image
                  resizeMode="contain"
                  source={
                    processView === "DOWNLOAD"
                      ? icons.download_icon
                      : processView == "PROGRESS"
                      ? icons.loadingGIF
                      : icons.next_arrow_icon1
                  }
                  style={{
                    marginTop: "75%",
                    marginLeft: "75%",
                    width: 45 * em,
                    height: 45 * em,
                    //  position: "absolute",
                    borderRadius: 7 * em,
                    // opacity:"50%",
                    // backfaceVisibility:"visible",
                    backgroundColor: COLORS.white,
                    paddingLeft: 17 * em,
                    margin: 7 * em,
                  }}
                />
              ) : null}
            </TouchableOpacity>
          </ImageBackground>
        </TouchableOpacity>
      </View>
    );
  }

  function renderBookDescription() {
    const indicatorSize =
      scrollViewWholeHeight > scrollViewVisibleHeight
        ? (scrollViewVisibleHeight * scrollViewVisibleHeight) /
          scrollViewWholeHeight
        : scrollViewVisibleHeight;
    const difference =
      scrollViewVisibleHeight > indicatorSize
        ? scrollViewVisibleHeight - indicatorSize
        : 1;
    return (
      <View style={{ flex: 1, flexDirection: "row", marginTop: 17 * hm }}>
        {/* Description */}
        <ScrollView
          contentContainerStyle={{ paddingLeft: SIZES.padding2 }}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onContentSizeChange={(width, height) => {
            setScrollViewWholeHeight(height);
          }}
          onLayout={({
            nativeEvent: {
              layout: { x, y, width, height },
            },
          }) => {
            setScrollViewVisibleHeight(height);
          }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: indicator } } }],
            { useNativeDriver: false }
          )}
        >
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.white,
              marginBottom: 10 * hm,
              marginTop: 6 * hm,
            }}
          >
            {"Description "}
          </Text>
          <Text
            onTextLayout={onTextLayout}
            style={{ ...FONTS.body2, color: COLORS.white }}
          >
            {bookItem.StoryLine}
          </Text>
        </ScrollView>
        {/* Custom Scrollbar */}
        {numOfLines > 2 ? (
          <View
            style={{ width: 4, height: "100%", backgroundColor: COLORS.gray }}
          >
            <Animated.View
              style={{
                width: 4,
                height: indicatorSize,
                backgroundColor: COLORS.lightGray4,
                transform: [
                  {
                    translateY: Animated.multiply(
                      indicator,
                      scrollViewVisibleHeight / scrollViewWholeHeight
                    ).interpolate({
                      inputRange: [0, difference],
                      outputRange: [0, difference],
                      extrapolate: "clamp",
                    }),
                  },
                ],
              }}
            />
          </View>
        ) : null}
      </View>
    );
  }

  {
    /* Book Info */
  }
  function renderBookInfo() {
    // const indicatorSize =
    // scrollViewWholeWidth > scrollViewVisibleWidth
    //   ? (scrollViewVisibleWidth * scrollViewVisibleWidth) /
    //     scrollViewWholeWidth
    //   : scrollViewVisibleWidth;
    // const difference =
    // scrollViewVisibleWidth > indicatorSize
    //   ? scrollViewVisibleWidth - indicatorSize
    //   : 1;
    return (
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          paddingTop: 13 * hm,
          //margin: SIZES.paddingLow,
          height: 150 * hm,
          borderRadius: SIZES.radius,
          borderColor: COLORS.white,
          // backgroundColor:COLORS.primary
        }}
      >
        {/*  <ScrollView
          contentContainerStyle={{ paddingLeft: SIZES.padding2 }}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onContentSizeChange={(width, height) => {
            setScrollViewWholeWidth(width);
          }}
          onLayout={({
            nativeEvent: {
              layout: { x, y, width, height },
            },
          }) => {
            setScrollViewVisibleWidth(width);
          }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: indicator } } }],
            { useNativeDriver: false }
          )}
        > */}

        {/* Rating */}
        {/* <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={{ ...FONTS.h3, color: COLORS.white }}>
            {bookItem.Category}
          </Text>
          <Text style={{ ...FONTS.body4, color: COLORS.white }}>Category</Text>
        </View> 

        <LineDivider />*/}
        {/* Author */}
        <View
          style={{
            flex: 1,
            marginLeft: 12 * em,
            paddingHorizontal: SIZES.radius,
            alignItems: "center",
          }}
        >
          <Text style={{ ...FONTS.h3, color: COLORS.white }}>
            {bookItem.Author}
          </Text>
          <Text style={{ ...FONTS.body4, color: COLORS.white }}>Author</Text>
        </View>

        <LineDivider />
        {/* Pages */}
        <View
          style={{
            flex: 1,
            // width:100*em,
            paddingHorizontal: SIZES.radius,
            alignItems: "center",
          }}
        >
          <Text style={{ ...FONTS.h3, color: COLORS.white }}>
            {bookItem.PageCount}
          </Text>
          <Text style={{ ...FONTS.body4, color: COLORS.white }}>Pages</Text>
        </View>

        <LineDivider />

        {/* Language */}
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={{ ...FONTS.h3, color: COLORS.white }}>
            {bookItem.Language}
          </Text>
          <Text style={{ ...FONTS.body4, color: COLORS.white }}>Language</Text>
        </View>
        {/* </ScrollView>
       
       <View
       style={{ width: "100%", height: 4, backgroundColor: COLORS.gray }}
     >
       <Animated.View
         style={{
           height: 4,
           width: indicatorSize,
           backgroundColor: COLORS.lightGray4,
           transform: [
             {
               
              translateX: Animated.multiply(
                 indicator,
                 scrollViewVisibleWidth / scrollViewWholeWidth
               ).interpolate({
                 inputRange: [0, difference],
                 outputRange: [0, difference],
                 extrapolate: "clamp",
               }),
             },
           ],
         }}
       />
     </View> */}
      </View>
    );
  }

  function renderRelatedBooks(myBooks) {
    const renderItem = ({ item, index }) => {
      var imageLocalPath =
        appBookPath + item.ImagePath + "/" + "COVERFRONT.jpg";

      return (
        <View style={{ marginLeft: 8 }}>
          {/* Book Cover */}
          {/* <Text style={{...FONTS.h3, color: COLORS.white}}>{imageURL + item.bookCover}</Text> */}
          <TouchableOpacity
            style={
              {
                //padding: 2*em,
              }
            }
            onPress={() =>
              navigation.navigate("BookDetail", {
                bookItem: item,
                bookList,
                wishList: wishList, // For WL Preview Only
                parentScreen: parentScreen,
                familyID: familyID,
              })
            }
          >
            <Image
              // source={{ uri: imageURL + item.ImagePath }}
              source={{ uri: imageLocalPath }}
              //appBookPath +  bookList.find((key) => key.Name == item.BookName).ImagePath + "/" + "COVERFRONT.jpg"
              resizeMode="cover"
              style={{
                marginLeft: SIZES.paddingLow,
                width: 70 * em,
                // minWidth: 180,
                height: 70 * em,
                borderRadius: 20,
              }}
            />
          </TouchableOpacity>
          {/* Book Info */}
          {/*  <View style={{ marginLeft: SIZES.margin3 }}>
            <Text
              style={{
               // marginTop: SIZES.radius,
                paddingRight: SIZES.padding,
                ...FONTS.h3,
                color: COLORS.white,
                maxWidth: 50 * em,
              }}
              numberOfLines={1}
            >
              {item.Name}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginLeft: SIZES.margin2,
            }}
          >
            {/* <TouchableOpacity
              onPress={() => navigation.navigate("BookDetail", { bookItem: item, bookList })
              }
            >
              <Image
                source={icons.download_icon}
                style={{
                  width: 30,
                  height: 30,
                  margin: 10,
                  // tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity> */}

          {/*<Image
              source={icons.cart_icon}
              style={{
                marginLeft: SIZES.radius,
                width: 30,
                height: 30,
              }}
            />
          </View> */}
        </View>
      );
    };

    return (
      <View style={{ flex: 1 }}>
        {/* Books */}
        <View style={{ flex: 1, marginTop: SIZES.padding }}>
          <FlatList
            removeClippedSubviews={true}
            data={myBooks}
            renderItem={renderItem}
            keyExtractor={(item) => `${item.BookID}`}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </View>
    );
    return renderItem;
  }
  const closeModal = () => {
    setSubsModalVisible(false);
  };

  function renderNotPurchasedFam(familyArray) {
    const renderItem = ({ item, index }) => {
      return (
        <View style={{ marginLeft: 8 * em }} key={index}>
          {/* {_.filter(connFamily, (o) => o.FamilyID === item).map((obj, j) => ( */}
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("ProductScreen", {
                // Added as HMR-729 fix
                familyID: item.FamilyID,
              });
              // setSelectedFamilyID(item);
              // setSubsModalVisible(true);
              // // checkAndAddToCart(obj);
            }}
          >
            <Image
              source={
                item.FamilyAvatarID == null || item.FamilyAvatarID == "1"
                  ? icons.family_icon
                  : { uri: userImagePath + item.FamilyAvatarID }
              }
              // resizeMode="cover"

              style={{
                marginLeft: SIZES.paddingLow,
                width: 60 * em,
                height: 60 * em,
                borderRadius: (60 * em) / 2,
              }}
            />
          </TouchableOpacity>
          {/*  ))} */}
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
            style={{ marginBottom: 16 * hm }}
            data={familyArray}
            renderItem={renderItem}
            keyExtractor={(item) => `${item.FamilyID}`}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
          <TouchableOpacity
            style={{
              // marginLeft: SIZES.base,
              marginRight: SIZES.base,
              backgroundColor: COLORS.black,
              alignSelf: "center",
              marginBottom: 30 * hm,
            }}
            onPress={() => {
              // navigation.navigate("Cart", {
              //   token: userData.token,
              //   currentlySelectedItem: bookItem,
              // });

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
                width: 47 * em,
                height: 47 * em,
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

  function renderBottomButtons() {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "flex-start",
          //justifyContent: "flex-end", marginBottom: 16 * em,
        }}
      >
        <Text style={{ ...FONTS.h3, color: COLORS.white }}>Go to...</Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            marginTop: 8 * hm,
          }}
        >
          <TouchableOpacity
            style={[
              styles.button,
              {
                alignSelf: "center",
                backgroundColor: COLORS.royalBlue,
              },
            ]}
            onPress={() =>
              navigation.navigate("ParentHome", { defaultHeader: 1 })
            }
          >
            <Text style={{ ...FONTS.h3, color: COLORS.white }}>BookStore</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              {
                alignSelf: "center",
                backgroundColor: COLORS.royalBlue,
              },
            ]}
            //onPress={() => navigation.goBack()}
            onPress={() =>
              navigation.navigate("ParentHome", { defaultHeader: 2 })
            }
          >
            <Text style={{ ...FONTS.h3, color: COLORS.white }}>Wishlist</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              {
                alignSelf: "center",
                backgroundColor: COLORS.royalBlue,
              },
            ]}
            onPress={() => navigation.navigate("SubscriptionCart")}
          >
            <Text style={{ ...FONTS.h3, color: COLORS.white }}>Cart</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  var headerData = _.keys(
    _.countBy(connFamily, function (connFamily) {
      return connFamily.FamilyID;
    })
  );

  function renderFamilyConn() {
    return (
      <ScrollView
        style={{ flex: 1, flexDirection: "row", paddingLeft: SIZES.paddingLow }}
        horizontal={true}
        persistentScrollbar={true}
      >
        {headerData.map((item, index) => (
          <View
            style={{ flexDirection: "row" }}

            // key={index}
          >
            {_.filter(connFamily, (o) => o.FamilyID == item).map((obj, j) => (
              <View style={{ alignItems: "center", width: 150 }}>
                {/* console.log("OBJ--  ", obj) */}
                <Text
                  style={{
                    ...FONTS.h3,
                    color: COLORS.lightGray4,
                    fontWeight: "bold",
                    alignSelf: "center",
                    // width: 150 * em,
                    // marginLeft: SIZES.padding3,
                    marginBottom: 4,
                  }}
                  key={j}
                >
                  {obj.FamilyName}{" "}
                </Text>
                <View>
                  <Image
                    source={
                      obj.FamilyAvatarID
                        ? { uri: userImagePath + obj.FamilyAvatarID }
                        : icons.user_icon
                    }
                    // resizeMode="cover"
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 50 / 2,
                    }}
                  />
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    marginTop: 4 * em, //marginHorizontal: 8 * em,
                    // backgroundColor: COLORS.primary
                  }}
                >
                  {_.filter(filteredWL, (o) => o.FamilyID == item).map(
                    (obj, j) =>
                      obj.ReqStatus == "9" ? (
                        <View
                          style={{
                            marginHorizontal: 8 * em,
                            marginTop: 2 * em,
                          }}
                        >
                          <Text
                            style={{
                              ...FONTS.h3,
                              color: COLORS.grouponGreen,
                              fontWeight: "bold",
                              alignSelf: "center",
                              marginBottom: 4,
                            }}
                          >
                            Owns
                          </Text>
                        </View>
                      ) : (
                        <View
                          style={{
                            flex: 1,
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Image
                            source={icons.heart_fill_icon}
                            resizeMode="cover"
                            style={{
                              width: 16,
                              height: 16,
                              marginBottom: 2,
                              marginTop: 4 * em,
                              tintColor: "#34adff",
                              justifyContent: "flex-end",
                              alignItems: "baseline",
                            }}
                          />

                          <TouchableOpacity
                            style={{
                              // marginLeft: SIZES.base,
                              marginRight: SIZES.base,
                              marginLeft: 8,
                              marginTop: 4 * em,
                              backgroundColor: COLORS.black,
                              alignSelf: "flex-end",
                            }}
                            onPress={() => {
                              checkAndAddToCart(obj);
                            }}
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
                      )
                  )}

                  {_.filter(familyNotInWL, (o) => o.FamilyID == item).map(
                    (obj, j) => (
                      <TouchableOpacity
                        style={{
                          // marginLeft: SIZES.base,
                          marginRight: SIZES.base,
                          marginLeft: 8,
                          marginTop: 4 * em,
                          backgroundColor: COLORS.black,
                          alignSelf: "flex-end",
                        }}
                        onPress={() => {
                          checkAndAddToCart(obj);
                        }}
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
                    )
                  )}
                </View>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    );
  }

  function bindModals() {
    return (
      <Modal
        isVisible={subsModalVisible}
        // deviceWidth={(SIZES.width)/4}
        // deviceHeight={SIZES.height}
        onSwipeComplete={() => setSubsModalVisible(false)}
        swipeDirection="right"
        onBackdropPress={() => setSubsModalVisible(false)}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        // customBackdrop={<View style={{ flex: 1 }} />}
        // animationInTiming ="500"
        // animationOutTiming ="500"
        // onRequestClose={() => {
        //   setChildModalVisible(!childModalVisible);
        // }}
        style={{
          // ...Platform.select({
          //   ios: { zIndex: 480 },
          //   android: { elevation: 400 },
          // }),
          marginTop: 0,
          marginRight: 0,
          marginBottom: 0,
          color: "white",
          // backgroundColor:"gray",
          //left : SIZES.width - 30 * em,
          // height: SIZES.height / 2,
          borderColor: "white",
          border: "2px",
          // width:SIZES.width/2
        }}
        // animationType="fade"
        // transparent={true}
        // supportedOrientations={["portrait", "landscape"]}
      >
        <SubscriptionModal
          plans={subsPlans}
          isVisible={subsModalVisible}
          closeModal={closeModal}
          familyID={selectedFamilyID}
        />
      </Modal>
    );
  }

  if (bookItem) {
    return (
      <View
        style={
          ([styles.containerRow],
          {
            width: W,
            height: H,
            backgroundColor: COLORS.black,
            paddingVertical: SIZES.radius,
          })
        }
      >
        {/* <View>{renderTitle()}</View> */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: SIZES.radius,
            alignItems: "center",
            height: H * 0.1, //50 * hm,
          }}
        >
          <TouchableOpacity
            style={{ marginLeft: SIZES.paddingLow }}
            onPress={() => navigation.goBack()}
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
              ...FONTS.h1_1,
              color: COLORS.white,
              flexWrap: "wrap",
              //marginTop: 8 * hm,
              fontWeight: "800",
              marginLeft: 17 * em,
            }}
          >
            {bookItem.Name}
          </Text>
        </View>
        <View style={[styles.containerRow, { width: W }]}>
          <View
            style={{
              flex: 1,
              flexDirection: "column",
              backgroundColor: COLORS.black,
            }}
          >
            <View
              style={[
                styles.containerCol,
                { width: 440 * em, height: 400 * hm, marginTop: 12 * hm },
              ]}
            >
              {renderBookDescription()}
            </View>
            <View
              style={[
                styles.containerCol,
                {
                  width: 440 * em,
                  //    height: 120 * hm, //marginTop:45*hm, backgroundColor:COLORS.primary,  marginBottom:16 * hm
                },
              ]}
            >
              {renderBookInfo()}
            </View>
            {userData ? (
              <View
                style={[
                  styles.containerCol,
                  {
                    width: W,
                    height: 120 * hm,
                    // marginTop:4*hm,
                    // backgroundColor:COLORS.primary,
                    marginBottom: 8 * hm,
                  },
                ]}
              >
                {mode != "Listen" &&
                // parentScreen != "Bookshelf" &&
                // parentScreen != "ReadRequest" &&
                parentScreen != "ChildView-Bookshelf" &&
                parentScreen != "ChildView-Bookstore" &&
                nonSubscribedFam.length > 0 // Added fix for IAP
                  ? renderNotPurchasedFam(nonSubscribedFam)
                  : null}
                {/* {bindModals()} */}
              </View>
            ) : (
              <View
                style={[
                  styles.containerCol,
                  {
                    width: 440 * em,
                    height: 120 * hm,
                    // marginTop:4*hm,
                    // backgroundColor:COLORS.primary,
                    marginBottom: 8 * hm,
                  },
                ]}
              >
                {renderRelatedBooks(filteredBooks)}
              </View>
            )}
          </View>
          <View
            style={
              ([styles.containerCol],
              {
                position: "absolute",
                right: 0,
                width: 250 * em,
                height: 250 * em,
                marginHorizontal: 20 * em,
              })
            }
          >
            {renderBookImage()}
          </View>
        </View>
        {/*  <View style={[styles.containerRow],{ width:W, height:150*hm}}>
        <View style={[styles.containerCol], { width: 250 * em, height:150*hm}}>
             {renderBottomButton()}
        </View>
      </View> */}
      </View>
    );
  } else {
    return <></>;
  }
};

const styles = StyleSheet.create({
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "600",
  },
  customButton: {
    height: 90 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    marginLeft: 30 * em,
    marginTop: 20 * hm,
    width: 100 * em,
    borderRadius: SIZES.radiusLow,
  },
  containerRow: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    width: W,
    height: H,
    margin: 0 * em,
    left: 0 * em,
  },
  containerCol: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    marginHorizontal: 8 * em,
  },
  button: {
    width: 150,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    // paddingHorizontal: SIZES.base,
    marginRight: SIZES.base,
    // backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
  },
  // MODAL STYLE
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    fontSize: 20,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
  },
  modalBtn: {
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
    height: 100 * hm,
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
});

export default BookDetail;

// function renderBottomButton() {
//   return (
//     <View style={{ flex: 1, flexDirection: "row" }}>
//       {/* Bookmark */}
//       {/*  <TouchableOpacity
//         style={{
//           width: 60,
//           backgroundColor: COLORS.secondary,
//           marginLeft: SIZES.padding,
//           marginVertical: SIZES.base,
//           borderRadius: SIZES.radius,
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//         onPress={() => console.log("Bookmark")}
//       >
//         <Image
//           source={icons.bookmark_icon}
//           resizeMode="contain"
//           style={{
//             width: 25,
//             height: 25,
//             tintColor: COLORS.lightGray2,
//           }}
//         />
//       </TouchableOpacity> */}

//       {/* Start Reading */}
//       <TouchableOpacity
//         style={{
//           flex: 1,
//           height: 50,
//           backgroundColor: COLORS.primary,
//           marginHorizontal: SIZES.base,
//           marginTop: SIZES.base,
//           borderRadius: SIZES.radius,
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//         onPress={() => downloadBook()}
//       >
//         <Text style={{ ...FONTS.h3, color: COLORS.white }}>
//           Start Reading
//         </Text>
//       </TouchableOpacity>
//     </View>
//   );
// }
