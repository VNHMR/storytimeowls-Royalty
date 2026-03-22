import React from "react";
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
} from "react-native";
import RNFS from "react-native-fs";
import _ from "underscore";
import { FONTS, COLORS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../services/coreService";
import config from "../config.json";
import common from "../services/common";
import PreviewModal from "./PreviewModal";

var bookLocalPath, token;
const imageURL = config.rapidServerPath + config.BookImagePath;

const Preview = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [demoPages, setDemoPages] = React.useState([]);
  var [filteredBooks, setFilterData] = React.useState();
  var [processView, setProcessView] = React.useState("DOWNLOAD");
  var [dirExists, setDirExists] = React.useState(false);
  var [progressPercent, setProgressPercent] = React.useState(0);
  var [loggedUser, setLoggedUser] = React.useState([]);
  var processPercent = 0;
  var bookList = route.params.bookList;
  var { bookItem } = route.params;
  var { wishList } = route.params;
  var { childItem } = route.params;
  var { reqDetail } = route.params;
  const [modalVisible, setModalVisible] = React.useState(false);
  const [ImagePath, setImagePath] = React.useState(imageURL);
  const [scrollViewWholeHeight, setScrollViewWholeHeight] = React.useState(1);
  const [scrollViewVisibleHeight, setScrollViewVisibleHeight] =
    React.useState(0);
  const [scrollViewWholeWidth, setScrollViewWholeWidth] = React.useState(1);
  const [scrollViewVisibleWidth, setScrollViewVisibleWidth] = React.useState(0);
  const [currentlySelectedItem, setCurrentlySelectedItem] = React.useState([]);
  const [connFamily, setConnFamily] = React.useState([]);
  const [filteredWL, setFilteredWL] = React.useState([]);
  const [familyDetails, setFamilyDetails] = React.useState([]);
  var [deviceResln, setDeviceResolution] = React.useState("");
  var [bookDir, setBookDir] = React.useState("");
  var [recFlag, setRecFlag] = React.useState(false);
  var [bookPageList, setBookPages] = React.useState([]);
  var [pageCount, setPageCount] = React.useState(config.PreviewLength);
  var recordFromName = route.params.recordFromName;
  var recordToName = route.params.recordToName;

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

  React.useEffect(() => {
    async function fetchData() {
      // console.log("Req Detail--  ", reqDetail);
      //  console.log("Preview Bookitem--  ", bookItem);
      // await coreService.getAllBooks().then((res) => {
      //   bookList = res;
      // });
      // console.log(
      //   "BOOKLIST IS - ",
      //   bookList.find((obj) => obj.Name == "Franny Flamingo's Hat Parade")
      // );
      childItem ? setRecFlag(true) : setRecFlag(false);
      var user = await common.getAsyncVal("LoggedUser");
      var userData = await common.getAsyncVal("LoggedUserData");
      setLoggedUser(() => {
        return user;
      });

      // const familyInfo = await common.getAsyncVal("FamilyDetails");
      // // console.log("FamilyData---   ", familyInfo[0]);

      //  setFamilyDetails(familyInfo);
      //  console.log("###wishList--  ", wishList);
      const filterWL = wishList.filter((key) => key.BookID == bookItem.BookID);
      //  console.log("filterWL---   ", filterWL);
      setFilteredWL(filterWL);
      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
      const filterFC = connFamilyInfo.filter(
        (key) => key.FamilyID != userData.FamilyID
      );

      // console.log("FamilyConnections- ", connFamilyInfo);
      setConnFamily(connFamilyInfo);

      bookDir =
        config.BookPhotos + bookItem.ImagePath + "/" + bookItem.Name + "/";
      // setBookDir(() => {
      //   return dir;
      // });
      await getAllBookPages();
      await common.getAsyncVal("RESOLUTION").then((res) => {
        deviceResln = res;
        setDeviceResolution(() => {
          return res;
        });
      });

      await loadBookPath();

      await downloadBook();
      //  setDeviceResolution(() => {
      //    return res;
      //  });

      // setImagePath(
      //   RNBackgroundDownloader.directories.documents +
      //     config.BookPhotos +
      //     bookItem.ImagePath +
      //     "/" +
      //     bookItem.Name +
      //     "/" +
      //     deviceResln +
      //     "/COVERFRONT/JPG"
      // );

      // coreService.getAllBooks().then((res) => {
      //   var relatedBooks = res.filter(
      //     (obj) =>
      //       obj.BookID != bookItem.BookID &&
      //       (obj.Author == bookItem.Author ||
      //         obj.Category == bookItem.Category ||
      //         obj.Tags == bookItem.Tags) &&
      //       obj.isPublished == 1
      //   );
      //   setFilterData(relatedBooks);
      // });
    }
    fetchData();
  }, [bookItem]);

  const loadBookPath = async () => {
    console.log("bookDir - ", bookDir);
    console.log("deviceResln - ", deviceResln);

    bookLocalPath =
      RNBackgroundDownloader.directories.documents + bookDir + deviceResln;
    // ABOVE LINE CREATES RESOLUTION FOLDER WHEN ONLY FEW FILES ZIPPED AND SENT TO CLIENT
    console.log("BookLocalPath - ", bookLocalPath);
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
      }

      console.log(processView, resp);
    });
  };

  const downloadBook = async () => {
    setProcessView("PROGRESS");
    var bundleURL = config.rapidServerPath;
    bundleURL +=
      loggedUser && loggedUser.token
        ? config.GetAllPages
        : config.GetPreviewPages;
    if (bookDir == "")
      bookDir =
        config.BookPhotos + bookItem.ImagePath + "/" + bookItem.Name + "/";
    bundleURL +=
      bookDir.split(" ").join("%20").split("'").join("%27") + deviceResln;
    // console.log("URL OF ZIP - " + bundleURL);
    if (!(loggedUser && loggedUser.token)) {
      bundleURL = bundleURL.split("preview//").join("preview/");
    } else {
      bundleURL = bundleURL.split("all//").join("all/");
    }
    console.log("URL OF ZIP - " + bundleURL);
    console.log(bookLocalPath);
    let task = RNBackgroundDownloader.download({
      id: "bookItem.BookID",
      url: bundleURL,
      headers: {
        Apikey: "XYZ",
        Authorization: loggedUser ? loggedUser.token : "",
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
    // console.log("Task---  ", task);
  };

  getAllBookPages = async () => {
    try {
      // setProcessView(true);
      var demoPageNumbers;
      await coreService.getAllBooks().then((res) => {
        res.filter((obj) => {
          // console.log(obj);
          if (bookItem.Name == obj.Name) {
            demoPageNumbers = obj.DemoPageID;
          }
        });
      });
      await coreService.getAllBookPages(bookItem.BookID).then((resp) => {
        // if (loggedUser && loggedUser.token) {
        //   // console.log("if");
        //   setBookPages(resp.data);
        // } else {
        //   // console.log('else');
        const demoPagesArray = demoPageNumbers.split(",");
        resp.data.filter((item) => {
          for (var i = 0; i < demoPagesArray.length; i++) {
            demoPagesArray[i] = demoPagesArray[i].toUpperCase().trim();
            if (demoPagesArray[i] == item.PageName) {
              demoPages.push(item);
            }
          }
        });
        //  console.log("Preview Pages--  ",demoPages);
        setBookPages(demoPages);
        //  }
        // setPageCount(
        //   loggedUser.token ? resp.data.length : config.PreviewLength
        // );
        // console.log("All Book Pages --- ", resp.data);
        //setProcessView(false);
      });
    } catch (err) {
      console.log("ERROR : " + err);
      // setProcessView(false);
    }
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
              width: 41 * em,
              height: 41 * hm,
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
    var isImgExist = JSON.stringify(
      RNFS.exists(
        appBookPath +
          bookList.find((key) => key.BookID == bookItem.BookID).ImagePath +
          "/COVERFRONT.jpg"
      )
    );
    // console.log("isImgExist--  ", isImgExist);
    return (
      <View>
        {/* <ImageBackground
                source={{ uri: imageURL + bookItem.ImagePath }}
                    resizeMode="cover"
                    style={{
                        position: 'absolute',
                      
                    }}
                /> */}

        {/* Color Overlay */}
        {/*  <View
                    style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        backgroundColor: COLORS.lightBlue
                    }}
                > 
                </View>*/}
        {/* Book Cover */}
        <View style={{ flex: 5, paddingTop: SIZES.paddingLow }}>
          <Image
            // source={{ uri: imageURL + bookItem.ImagePath }}
            source={
              isImgExist
                ? {
                    uri:
                      appBookPath +
                      bookList.find((key) => key.BookID == bookItem.BookID)
                        .ImagePath +
                      //images.bookImages.find((key) => key.name == bookItem.Name).UID +
                      "/COVERFRONT.jpg",
                  }
                : null
            }
            resizeMode="cover"
            style={{
              alignSelf: "center",
              marginLeft: SIZES.paddingLow,
              width: 220 * em,
              height: 220 * em,
              borderRadius: 20,
            }}
          />
          {/* Download/Process/Play */}
          {/* <View style={{ flex: 1, flexDirection:"row", padding: SIZES.paddingLow, backgroundColor:COLORS.gray, height:100 }} > */}
          {/*  <View
            style={{
              flex: 1,
              // flexDirection: "column",
              marginTop: 3 * em,
              padding: 20,
            }}
          >
            <TouchableOpacity
              style={{
                alignSelf: "flex-end",
                zIndex: 400,
                position: "absolute",
                right: 3.683 * em,
              }}
              onPress={() => {
                processView == "PLAY"
                  ? navigation.navigate("BookContent", {
                      bookItem: bookItem,
                      bookPages: bookPageList,
                      childItem: childItem,
                      recordFromName: recordFromName,
                      recordToName: recordToName,
                      recFlag: recordToName ? true : false,
                    })
                  : downloadBook();
              }}
            >
             
              <Image
                source={
                  processView === "DOWNLOAD"
                    ? icons.download_icon
                    : processView == "PROGRESS"
                    ? icons.loadingGIF
                    : icons.play_icon
                }
                resizeMode="cover"
                style={{
                  //zIndex:400,
                  // marginTop: 16,
                  // marginLeft: SIZES.paddingLow,
                  // padding: SIZES.paddingLow,
                  opacity: 100,
                  width: 42,
                  height: 42,
                  borderRadius: 5,
                  marginRight: 2,
                  // backgroundColor: COLORS.royalBlue,
                }}
              />
            </TouchableOpacity>
            {processView === "PROGRESS" && loggedUser ? (
              <Text
                style={{
                  ...FONTS.h5,
                  color: COLORS.white,
                  height: 20,
                  position: "relative",
                  bottom: 10,
                  left: 7,
                  alignSelf: "flex-end",
                  // textAlign: "right",
                }}
              >
                {progressPercent}%
              </Text>
            ) : null}
          </View> */}
          {/* </View> */}
          {/* </TouchableOpacity> */}

          <View
            style={{
              flex: 1,
              // flexDirection: "column",
              marginTop: 8 * em,
              // padding: 20,
            }}
          ></View>
          {processView == "PLAY" ? (
            <TouchableOpacity
              style={[
                styles.button,
                {
                  alignSelf: "center",
                  backgroundColor: COLORS.lightGreen,
                },
              ]}
              onPress={() => {
                // takeReqAction(item)
                // setCurrentlySelectedItem(bookItem);
                // setModalVisible(true);
                navigation.navigate("BookContent", {
                  bookItem: bookItem,
                  bookPages: bookPageList,
                  mode: "READ",
                  // childItem: childItem,
                  // recordFromName: recordFromName,
                  // recordToName: recordToName,
                  // recFlag: recordToName ? true : false,
                });
              }}
            >
              <Text style={{ ...FONTS.h3, color: COLORS.white }}>Preview</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Book Name and Author */}
        {/*  <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: COLORS.primary,
          }}
        >
          <Text style={{ ...FONTS.h2, color: COLORS.white }}>{bookItem.Name}</Text>
          <Text style={{ ...FONTS.body3, color: COLORS.white }}>
            {bookItem.Category}
          </Text>
        </View> */}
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
      <View style={{ flex: 1, flexDirection: "row" }}>
        {/* Description */}
        <ScrollView
          contentContainerStyle={{ paddingLeft: SIZES.paddingLow }}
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
            Description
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

  function OnModalClosed() {
    setModalVisible(false);
  }

  function renderBottomButtons() {
    return (
      <View style={{ flex: 1, alignItems: "flex-start" }}>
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
            onPress={() => navigation.navigate("ParentHome")}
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
            onPress={() => navigation.goBack()}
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
            onPress={() =>
              navigation.navigate("SubscriptionCart", {
                token: loggedUser.token,
                currentlySelectedItem: bookItem,
                reqDetail: reqDetail,
              })
            }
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
      >
        {headerData.map((item, index) => (
          <View
            style={{ flexDirection: "row" }}

            // key={index}
          >
            {console.log("ITEM--  ", item)}
            {_.filter(connFamily, (o) => o.FamilyID == item).map((obj, j) => (
              <View
                style={{
                  alignItems: "center",
                  width: 150,
                }}
              >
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
                      )
                  )}

                  {_.filter(filteredWL, (o) => o.FamilyID != item).map(
                    (obj, j) =>
                      obj.ReqStatus == "1" ? null : (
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
                            // common.showAlertMsg(
                            //   "Sorry!!!",
                            //   "Cart is Under-Construction...  ;-)",
                            //   "info",
                            //   3000
                            // )
                            console.log("CART BOOK ITEM---  ", item);
                            //  var selectedBook =   bookList.find((key) => key.BookID == item.BookID);
                            //  console.log("Selected Book Details---  ", selectedBook);
                            // navigation.navigate("Preview", {
                            //   bookItem: selectedBook,
                            //   wishList: wishList,
                            //  // bookName: item.BookName,
                            //   bookList: bookList,
                            // })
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

  if (bookItem) {
    return (
      <View
        style={
          ([styles.containerRow],
          { width: W, height: H, backgroundColor: COLORS.black })
        }
      >
        {/* <View>{renderTitle()}</View> */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: SIZES.radius,
            marginTop: 16,
            height: 30,
            alignItems: "flex-end",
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
                marginLeft: SIZES.padding,
                marginRight: SIZES.padding,
                marginTop: SIZES.padding,
                //  tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              ...FONTS.h1_1,
              color: COLORS.white,
              flexWrap: "wrap",
              textAlign: "center",
              fontWeight: "800",
            }}
          >
            {bookItem.Name}
          </Text>
        </View>
        <View style={[styles.containerRow, { width: W }]}>
          <View style={([styles.containerCol], { width: 250 * em })}>
            {renderBookImage()}
          </View>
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
                { width: 440 * em, height: 400 * hm, marginTop: 22 * hm },
              ]}
            >
              {renderBookDescription()}
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: "column",
                marginRight: 8 * em,
                width: 440 * em,
                // height: 450 * hm,
                // marginLeft: 8 * em,
                // backgroundColor:COLORS.primary
              }}
            >
              {renderFamilyConn()}
            </View>

            <View
              style={[
                styles.containerCol,
                {
                  width: 440 * em,
                  alignItems: "baseline",
                  height: 80 * hm,
                  // marginTop:4*hm,
                  // backgroundColor:COLORS.primary,
                  marginVertical: 8 * hm,
                },
              ]}
            >
              {renderBottomButtons()}
              {/* renderRelatedBooks(filteredBooks) */}
            </View>
          </View>
        </View>
        {/*  <PreviewModal
        ModalClosed={OnModalClosed}
        isVisible={modalVisible}
        item={bookPageList}
      //  OnSelectionChanged={callSuitableMethod}
        currentlySelectedItem={currentlySelectedItem}
      />  */}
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
});

export default Preview;
