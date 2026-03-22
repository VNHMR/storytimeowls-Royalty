import React, { useRef, useState, Fragment } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  ScrollView,
  Animated,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  BackHandler,
} from "react-native";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import coreService from "../services/coreService";
import { em, hm, W, H } from "../constants/uivar";
// import PlayerScreen from "react-native-sound-playerview";
import GestureRecognizer, {
  swipeDirections,
} from "react-native-swipe-gestures";
//import Icon from 'react-native-vector-icons/Ionicons';
import ActionButton from "react-native-circular-action-menu";
import Share from "react-native-share";
import RNFS from "react-native-fs";
import config from "../config.json";
import animationService from "../services/animationService";
import AnimationFactory from "../services/animationFactory";
import AudioPlayer from "../components/audioPlayer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import common from "../services/common";
import BGPageContent from "./BGPageContent";
import InformationModal from "./InformationModal";
import BGPageChild from "./BGPageChild";
import BGPageUpload from "./BGPageUpload";
import BGPageEnd from "./BGPageEnd";
import Orientation , { OrientationLocker, LANDSCAPE } from 'react-native-orientation-locker';

const imageURL = config.rapidServerPath + config.BookImagePath;
var Sound = require("react-native-sound");
var myBookPages = [];
const indicator = new Animated.Value(0);
const ANIMATION_DURATION = 10000;
var deviceResln, bookDir, bookLocalPath;

const BookContent = ({ route }) => {
  var refPlayer = useRef();
  const navigation = useNavigation();
  var { bookshelfData } = route.params;
  var { bookItem } = route.params;
  var { bookPages } = route.params;
  var { recFlag } = route.params;
  var { mode } = route.params;
  var { isPurchased } = route.params;
  var { childItem } = route.params;
  var { familyID } = route.params;
  var { reqItem } = route.params;
  var { parentScreen } = route.params;
  var recordFromName = route.params.recordFromName;
  var recordToName = route.params.recordToName;
  var { showDemoOnly } = route.params; // For Bookstore demo pages

  //const [book, setBook] = React.useState(null);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [bookPageList, setBookPageList] = React.useState(bookPages);
  var [demoPages, setDemoPages] = React.useState([]);
  const [scrollViewWholeHeight, setScrollViewWholeHeight] = React.useState(1);
  const [scrollViewVisibleHeight, setScrollViewVisibleHeight] =
    React.useState(0);
  const [showStoryLineView, setShowStoryLineView] = React.useState(false);
  //const [audioRecorder, setShowAudioRecorder] = React.useState(false);
  const [showText, setShowText] = React.useState(true);
  const [showRecordingOption, setShowRecordingOption] = React.useState(false);
  const [showStartOverBtn, setShowStartOverBtn] = React.useState(false);
  var [isPlayingMusic, setIsPlayingMusic] = React.useState(false);
  var [isPlayingSound, setIsPlayingSound] = React.useState(false);
  var [isRecordingSound, setIsRecordingSound] = React.useState(false);
  var [isPermissionGranted, setIsPermissionGranted] = React.useState(true);
  var [currPgIndex, setCurrPgIndex] = React.useState(0);
  var [currPgText, setCurrPgText] = React.useState(" ");
  var [pageCount, setPageCount] = React.useState(config.PreviewLength);
  var [currentImage, setCurrentImage] = React.useState(imageURL);
  var [musicImage, setMusicImage] = React.useState(icons.music_icon);
  var [animation, setAnimation] = React.useState();
  var [comp, setComp] = React.useState();
  var [showRecorder, setShowRecorder] = React.useState(false);
  //var [processView, setProcessView] = React.useState(false);
  var [loggedUser, setLoggedUser] = React.useState([]);
  var [createdForAvatar, setCreatedForAvatar] = React.useState();
  const [modalVisible, setModalVisible] = React.useState(false);
  const indicator = new Animated.Value(0);
  //var token;
  //var loggedUser = [];
  var imgCount = 0;
  var totalImages = 0;

  // const stopMusicOnBackNavigation = () => {
  //   setMusicState(musicState.pause());
  // };
  // BackHandler.addEventListener("hardwareBackPress", () => {
  //   stopMusicOnBackNavigation();
  // });
  // Clear input on load
  React.useEffect(() => {
    const resetData = navigation.addListener("blur", () => {
      setCurrPgIndex(0);
      setCurrPgText(" ");
      setShowStoryLineView(false);
      setShowRecordingOption(recFlag);
      //if (isPurchased) {
      setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
      // } else {
      //   setShowStoryLineView(false);
      //  setCurrentImage(bookLocalPath + "/" + bookPages[0].PageName + ".jpg");
      //}
    });
    return resetData;
  }, [navigation]);

  React.useEffect(() => {
    async function fetchData() {
      Orientation.lockToLandscape();
      var user = await common.getAsyncVal("LoggedUser");
      setLoggedUser(() => {
        return user;
      });
      await loadBookPath(); // For Logged-in user
      setShowRecordingOption(recFlag);
      //setBookPageList(bookPages);
      //Non interruptive version of the getAllBookPages - Does not show Loader
      coreService.getAllBookPagesNI(bookItem.BookID).then((resp) => {
        if (user && user.token && isPurchased && !showDemoOnly) {
          console.log("IF FULLBOOK- ");
          var newArray = [];
          var rmvExtra = resp.data.filter(
            (object) =>
              !(
                object.PageName.includes("NotUsed") ||
                (object.BookText != null && object.BookText.includes("NotUsed"))
              )
          );

          var isT2Exist = rmvExtra.find(
            (object) => object.PageName == "TITLE2"
          ); // desiredFamily.includes(userData.FamilyID)
          console.log("IS TITLE2- ", isT2Exist);

          isT2Exist
            ? (newArray = rmvExtra.filter(
                (object) =>
                  object.PageName != "COPYRIGHT" && object.PageName != "TITLE1"
              ))
            : (newArray = rmvExtra.filter(
                (object) => object.PageName != "COPYRIGHT"
              ));
          //  var newArray = resp.data.filter((object) => object.PageName != "BG" && object.PageName != "COPYRIGHT" && object.PageName != "PROMO"); // REMOVED BG PAGE FROM PARENTVIEW
          if (mode == "Listen") {
            var newArrayR = newArray.filter(
              (object) =>
                //  object.PageName != "BG" &&                                // To fix HMR-637
                object.PageName != "COVERBACK"
            );
            setBookPageList(newArrayR);
            setPageCount(newArrayR.length);
          } else if (mode == "READ") {
            if (isPurchased == true) {
              var newArrayR = newArray.filter(
                (object) =>
                  object.PageName != "BG" && object.PageName != "COVERBACK"
                // &&  object.PageName != "PROMO"
              );
            } else
              var newArrayR = newArray.filter(
                (object) => object.PageName != "BG"
              );
            setBookPageList(newArrayR);
            setPageCount(newArrayR.length);
          } else {
            setBookPageList(newArray);
            setPageCount(newArray.length);
          }
        } else {
          console.log("ELSE DEMO");
          const demoPagesArray = bookItem.DemoPageID.split(",").map((el) => {
            return el.toUpperCase().trim();
          });

          resp.data.filter((item) => {
            for (var i = 0; i < demoPagesArray.length; i++) {
              if (demoPagesArray[i] == item.PageName) {
                demoPages.push(item);
              }
            }
          });
          setBookPageList(demoPages);
          setPageCount(demoPagesArray.length);
          // console.log("### DEMO PAGES-  ", demoPagesArray +"   "+ JSON.stringify(demoPages)+"    "+ demoPagesArray.length);
        }
      });

      // getAllBookPages();
      if (!(user && user.token) || !isPurchased) {
        setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
      }

      // if (!(loggedUser && loggedUser.token)) {        // From SWIPE LEFT
      //  pageCount = bookPageList.length;
      // }
      // console.log("PAGE COUNT- ", pageCount);

      if (reqItem) {
        createdForAvatar = reqItem.REQUESTEE_AVATAR;
        // allFamilyData.filter(
        //   (avtr) => avtr.MemberUserID == reqItem.CreatedForID
        // )[0].AvatarID;
        setCreatedForAvatar(createdForAvatar);
      }
    }
    fetchData();
  }, [bookItem]);

  // Sound Code
  Sound.setCategory("Playback");
  var [musicState, setMusicState] = React.useState(
    new Sound(require("../constants/s1-ambient-music.mp3"))
  );

  const loadBookPath = async () => {
    deviceResln = await common.getAsyncVal("RESOLUTION");
    bookDir = "book-photos/" + bookItem.ImagePath + "/" + bookItem.Name + "/";
    // bookLocalPath = RNBackgroundDownloader.directories.documents + "/" + bookDir;
    bookDir =
      "book-photos/" +
      bookItem.ImagePath +
      "/" +
      bookItem.Name +
      "/" +
      deviceResln;
    // bookLocalPath = RNBackgroundDownloader.directories.documents + "/" + bookDir;
    bookLocalPath =
      RNBackgroundDownloader.directories.documents + "/" + bookDir;
    if (Platform.OS === "android") bookLocalPath = "file://" + bookLocalPath;
    if (await RNFS.exists(bookLocalPath)) {
      setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
    } else {
      //console.log("DIR DOES NOT EXIST");
      //NAVIGATE TO BOOK DETAILS - ASK TO DOWNLOAD THE BOOK
    }
  };

  const onToggleRecorder = () => {
    setShowRecorder(!showRecorder);
  };

  function playPause() {
    //  var playState = "paused" ? music.play() : music.pause();
    // console.log("BEFORE PRESS -", isPlayingMusic);
    if (!isPlayingMusic) {
      setMusicImage(icons.pause_icon);
      setMusicState(musicState.play());
    } else if (isPlayingMusic) {
      setMusicImage(icons.music_icon);
      setMusicState(musicState.pause());
    }
    setIsPlayingMusic(!isPlayingMusic);
    // console.log("AFTER PRESS -", isPlayingMusic);
  }

  //console.clear();
  //console.log("TOTAL IMAGES IN API --- ", bookPageList.length);

  // TODO : All book pages - Move to BookDetails
  // getAllBookPages = async () => {
  //   try {
  //     // setProcessView(true);
  //     var resp = await coreService.getAllBookPages(bookItem.BookID).then((resp) => {
  //       setBookPages(resp.data);
  //       setPageCount(
  //         loggedUser.token ? resp.data.length : config.PreviewLength
  //       );
  //       //setProcessView(false);
  //     });
  //   } catch (err) {
  //     console.log("ERROR : " + err);
  //     // setProcessView(false);
  //   }
  // };

  const LineDivider = () => {
    return (
      <View style={{ width: 1, paddingVertical: 5 }}>
        <View
          style={{
            flex: 1,
            borderLeftColor: COLORS.lightGray2,
            borderLeftWidth: 1,
          }}
        />
      </View>
    );
  };

  function hideStoryLine() {
    setShowText(!showText);
  }

  function toggleRecordingOption() {
    setShowRecordingOption(!showRecordingOption);
  }

  function renderStoryLine() {
    return (
      <View
        style={
          {
            //opacity: bookItem.opacity,
            //backgroundColor: bookItem.backgroundColor,
          }
        }
      >
        <Text
          style={{
            position: "absolute",
            color: bookItem.color,
            textShadowColor: "gray",
            borderColor: COLORS.white,
            textShadowOffset: { width: -4, height: 2 },
            textShadowRadius: 30,
            marginTop: bookItem.marginTop * hm,
            marginLeft: bookItem.marginLeft * em,
            marginBottom: bookItem.marginBottom * hm,
            marginRight: bookItem.marginRight * em,
            width: bookItem.width * em,
            height: "auto", //TODO : revisit this
            //maxHeight: bookItem.height * hm, //TODO : revisit this
            paddingTop: bookItem.paddingTop * hm,
            paddingLeft: bookItem.paddingLeft * em,
            paddingBottom: bookItem.paddingBottom * hm,
            paddingRight: bookItem.paddingRight * em,
            backgroundColor: `${bookItem.backgroundColor}`,
            borderRadius: bookItem.borderRadius,
            overflow: "hidden",
            fontSize: bookItem.fontSize * em,
            fontFamily: bookItem.fontFamily,
          }}
        >
          {currPgText.replaceAll("<br>", "\n")}
        </Text>

        {/* {showStartOverBtn ? (
          <TouchableOpacity
            style={{
              flex: 1,
              height: 40,
              backgroundColor: COLORS.primary,
              marginHorizontal: SIZES.base,
              marginVertical: SIZES.base,
              borderRadius: SIZES.radius,
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={() => onSwipe()}
          >
            <Text style={{ ...FONTS.h3, color: COLORS.white }}>Start Over</Text>
          </TouchableOpacity>
        ) : null} */}
      </View>
    );
  }

  // function renderBookInfoSection() {
  //   return (
  //     <View style={{ flex: 1 }}>
  //       <Image
  //         source={backgroundImage}
  //         resizeMode="contain"
  //         style={{
  //           width: W,
  //           height: H,
  //           borderRadius: 17,
  //         }}
  //       />
  //     </View>
  //   );
  // }

  // function renderBookAnimations() {
  // }
  // function renderBookContent() {
  //   const indicatorSize =
  //     scrollViewWholeHeight > scrollViewVisibleHeight
  //       ? (scrollViewVisibleHeight * scrollViewVisibleHeight) /
  //         scrollViewWholeHeight
  //       : scrollViewVisibleHeight;

  //   const difference =
  //     scrollViewVisibleHeight > indicatorSize
  //       ? scrollViewVisibleHeight - indicatorSize
  //       : 1;

  //   return (
  //     <View
  //       style={{ flex: 1, flexDirection: "row", padding: SIZES.padding }}
  //     ></View>
  //   );
  // }

  function renderBottomButton() {
    return (
      <View style={{ flex: 1, flexDirection: "row" }}>
        {/* Go Home Button */}
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: COLORS.primary,
            marginHorizontal: SIZES.base,
            marginVertical: SIZES.base,
            borderRadius: SIZES.radius,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ ...FONTS.h3, color: COLORS.lightBlue }}>API Call</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function OnRestart() {
    console.log("OnRestart");
    if (mode != "READ") {
      if (refPlayer && refPlayer.current)
        refPlayer.current.audioRecorderPlayer.stopPlayer();
    }
    setCurrPgIndex(0);
    setCurrPgText(" ");
    setShowStoryLineView(false);
    setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
  }

  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }

  const swipeConfig = {
    velocityThreshold: 0.3,
    directionalOffsetThreshold: 80,
  };

  if (bookItem) {
    // const indicatorSize = scrollViewWholeHeight > scrollViewVisibleHeight ? scrollViewVisibleHeight * scrollViewVisibleHeight / scrollViewWholeHeight : scrollViewVisibleHeight
    // const difference = scrollViewVisibleHeight > indicatorSize ? scrollViewVisibleHeight - indicatorSize : 1
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.lightGray }}>
        {mode && mode == "Record" ? (
          <InformationModal
            ModalClosed={OnModalClosed}
            isVisible={modalVisible}
          />
        ) : null}
        {showRecordingOption &&
        isPermissionGranted &&
        bookPageList[currPgIndex].PageName != undefined &&
        bookPageList[currPgIndex].PageName != "COVERBACK" ? (
          // && bookPageList[currPgIndex].PageName != "PROMO"
          //&& bookPageList[currPgIndex].BookText

          <View
            style={{
              margin: 10,
              //  marginTop: -10,                  // for horizontal setup
              padding: 13,
              // backgroundColor: "#ccc",
              borderRadius: 20,
              //  top: 10 * em,
              alignItems: "center",
              position: "absolute",
              width: 59 * em,
              zIndex: 300,
              height: 103 * em,
              flexDirection: "row",
              ...Platform.select({
                ios: { zIndex: 350 },
                //  android: { elevation: 300 },
              }),
            }}
          >
            <AudioPlayer
              ref={refPlayer}
              key={
                bookPageList ? bookPageList[currPgIndex].PageName : "COVERFRONT"
              }
              fileName={
                bookPageList ? bookPageList[currPgIndex].PageName : "COVERFRONT"
              }
              onStopRecording={(fileUrl) => {
                console.log("AUDIO FILE PATH IS - ", fileUrl);
              }}
              onPermissionGranted={(isPer) => {
                isPermissionGranted = isPer;
                setIsPermissionGranted(isPer);
              }}
              mode={mode}
              isPlaying={isPlayingSound}
              isRecording={isRecordingSound}
              recordFromName={recordFromName.trim()}
              recordToName={recordToName.trim()}
              bookName={bookItem.Name}
            />
          </View>
        ) : null}

        {/* :null} */}
        {/* Play-Pause Button */}
        {/*  <TouchableOpacity
          onPress={playPause}
          style={{
            top: 10 * em,
            left: 15 * em,
            width: 35 * em,
            height: 35 * em,
            zIndex: 300,
            radius: 30,
            ...Platform.select({
              ios: { zIndex: 350 },
              //  android: { elevation: 300 },
            }),
            //backgroundColor: "gray",
          }}
        >
          <Image
            style={{
              width: 30 * em,
              height: 30 * em,
              ...Platform.select({
                ios: { zIndex: 350 },
                //   android: { elevation: 300 },
              }),
            }}
            source={musicImage}
          />
        </TouchableOpacity> */}
        {/* <Swipeable renderLeftActions={this.renderLeftActions}>
        <Text>"hello"</Text>
      </Swipeable> */}

        {/* <Swipeable renderLeftActions={renderLeftActions} renderRightActions={renderRightActions}> */}
        <Image
          source={{ uri: currentImage }}
          resizeMode="stretch"
          style={{
            position: "absolute",
            width: W,
            height: H,
            top: 0,
            left: 0,
          }}
        />
        {/* {processView == true ? (
          <Image
            source={icons.loadingGIF}
            resizeMode="stretch"
            style={{
              position: "absolute",
              width: 50 * em,
              height: 100 * hm,
              top: 300 * hm,
              left: 340 * em,
            }}
          />
        ) : (
          <></>
        )} */}
        {showStoryLineView && showText ? (
          <View style={{ flex: 2, backgroundColor: COLORS.lightGray }}>
            {renderStoryLine()}
            {/* {renderBookText()} */}
          </View>
        ) : null}
        {/* Description */}
        {/* <View style={{ flex: 2 }}>{renderBookContent()}</View> */}
        {/* <View style={{ zIndex: 90, }}>{renderBottomButton()}</View> */}
        {/* <View>{renderBackNext(bookPageList)}</View> */}
        {/* Gesture Handler */}
        <View
          style={{
            //display: "flex",
            flexDirection: "row", // Aligns items in a row
            justifyContent: "flex-end", // Aligns items to the right
            alignItems: "flex-start", // Aligns items to the top
            alignSelf: "flex-end", // Ensures the view only takes up the width of its content
            //backgroundColor: COLORS.lightRed
          }}
        >
          {mode &&
          mode == "Record" &&
          bookPageList[currPgIndex].PageName !== "COVERBACK" ? (
            <TouchableOpacity
              style={{
                marginTop: SIZES.radiusLow,
                marginLeft: 5 * em,
                width: 45 * em,
                height: 45 * em,
                //alignSelf: "flex-start",
                borderRadius: (45 * em) / 2,
                backgroundColor: COLORS.white,
                ...Platform.select({
                  ios: { zIndex: 350 },
                }),
              }}
              onPress={() => setModalVisible(true)}
            >
              <Image
                source={icons.info_icon}
                style={{
                  width: 45 * em,
                  height: 45 * em,
                  tintColor: COLORS.lightBlue,
                  borderRadius: (45 * em) / 2,
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    //   android: { elevation: 300 },
                  }),
                }}
              />
            </TouchableOpacity>
          ) : null}

          {mode &&
          mode != "READ" &&
          currentImage != bookLocalPath + "/BG.jpg" ? (
            <Image
              source={
                reqItem
                  ? { uri: userImagePath + reqItem.REQUESTOR_AVATAR }
                  : icons.child3_icon
              }
              style={{
                //position: "absolute",
                //alignSelf: "flex-end",
                //  marginTop: SIZES.radius,
                //  marginRight: 50 * em,
                width: 80 * em,
                height: 80 * em,
                // backgroundColor: 'rgba(52, 52, 52, 0.8)',
                borderRadius: (80 * em) / 2,
                borderColor: "gray",
                borderWidth: 3,
                marginLeft: 10, // Add margin to space between images
              }}
              resizeMode="cover"
            />
          ) : null}
        </View>

        <View style={{ display: "flex", flexDirection: "row" }}>
          <GestureRecognizer
            onSwipe={(direction) => onSwipe(direction)}
            config={swipeConfig}
            style={{
              width: W,
              height: H,
              ...Platform.select({
                ios: { zIndex: 200 },
                android: { elevation: 200 },
              }),
            }}
          />
          {/* <RNVoiceRecorder style={{zIndex:500 }}> HELLO</RNVoiceRecorder> */}
        </View>
        {/*  BG Page */}
        {mode != "READ" && bookPageList[currPgIndex].PageName == "BG" ? (
          <View
            style={{
              position: "absolute",
              width: W,
              height: H,
              top: 0,
              left: 0,
            }}
            pointerEvents="none" // Allows touches to pass through to GestureRecognizer
          >
            <BGPageChild
              createdForAvatar={createdForAvatar}
              childItem={childItem}
              reqItem={reqItem}
              mode={mode}
            />
          </View>
        ) : null}
        {/*  THE END Page */}
        {
          //mode != "READ" &&
          bookPageList[currPgIndex].PageName == "PROMO" ? (
            <View
              style={{
                position: "absolute",
                width: W,
                height: H,
                top: 0,
                left: 0,
              }}
              pointerEvents="none" // Allows touches to pass through to GestureRecognizer
            >
              <BGPageEnd mode={mode} />
            </View>
          ) : null
        }
        {/*  RESUME-UPLOAD Page */}
        {mode == "Record" &&
        bookPageList[currPgIndex].PageName == "COVERBACK" ? (
          <View
            style={{
              position: "absolute",
              width: W,
              height: H,
              top: 0,
              left: 0,
            }}
            pointerEvents="box-none" // Allows touches to pass through to GestureRecognizer
          >
            <BGPageUpload
              bookItem={bookItem}
              reqItem={reqItem}
              bookPageList={bookPageList}
              OnRestart={OnRestart}
            />
          </View>
        ) : null}
        {currPgIndex != 0 ? (
          <View
            style={{
              position: "absolute",
              left: 0,
              top: (H - 50) / 2 /*, backgroundColor:'#00B0F0'*/,
              backgroundColor: "rgba(0,0,0,.2)",
            }}
          >
            <TouchableOpacity
              onPress={() => {
                onSwipe("SWIPE_RIGHT");
                setIsPlayingSound(false);
              }}
              style={{
                //marginTop: 20 * em,
                //marginTop: 100*em,
                marginLeft: Platform.OS === "ios" ? 20 * em : 0,
                //alignSelf:"center",
                width: 50 * em,
                height: 50 * em,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //android: { elevation: 400 },
                }),
                //  backgroundColor: COLORS.gray1,
              }}
            >
              <Image
                style={{
                  width: 50 * em,
                  height: 50 * em,
                  //  borderRadius: 25,
                  //  marginLeft: 16 * em,
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    //   android: { elevation: 300 },
                  }),
                }}
                source={icons.back_icon}
              />
            </TouchableOpacity>
          </View>
        ) : null}
        <View
          style={{
            position: "absolute",
            right: 0,
            top: (H - 50) / 2,
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,.2)" /*, backgroundColor:'#00B0F0'*/,
          }}
        >
          <TouchableOpacity
            // onPress={async() =>{onSwipe("SWIPE_LEFT")}}
            onPress={() => onSwipe("SWIPE_LEFT")}
            style={{
              //alignSelf:"flex-end",
              //marginLeft: W-160 * em,

              //marginRight: 20 * em,
              width: 50 * em,
              height: 50 * em,
              ...Platform.select({
                ios: { zIndex: 350 },
                // android: { elevation: 350 },
              }),
              // backgroundColor: COLORS.lightGray,
            }}
          >
            <Image
              style={{
                width: 50 * em,
                height: 50 * em,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                }),
              }}
              source={icons.next_icon}
            />
          </TouchableOpacity>
        </View>

        {/* /Rest of App come ABOVE the action button component!/ */}
        {/* <View style={{flex:1, backgroundColor: '#f3f3f3', top:20*em, zIndex:250}}> */}
        {/*Rest of App come ABOVE the action button component!*/}
        <ActionButton
          buttonColor="rgba(231,76,60,1)"
          position="right"
          radius={80}
          style={{
            ...Platform.select({
              ios: { zIndex: 300 },
              android: { elevation: 300 },
            }),
          }}
        >
          {/* mode == "READ" ? (
            <View />
          ) : (
            <ActionButton.Item
              buttonColor={COLORS.white}
              title="Audio"
              onPress={() => toggleRecordingOption()}
              //onPress={(props) => recorder.RNVoiceRecorder.Record({})}
            >
              <Image
                source={
                  showRecordingOption ? icons.noRecord_icon : icons.record_icon
                }
                style={{
                  tintColor: COLORS.royalBlue,
                  width: 20 * em,
                  height: 20 * em,
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    //   android: { elevation: 300 },
                  }),
                }}
              />
              
            </ActionButton.Item>
          ) */}
          <ActionButton.Item
            buttonColor={COLORS.white}
            title="Hide"
            onPress={() => hideStoryLine()}
            //onPress={(props) => recorder.RNVoiceRecorder.Record({})}
          >
            <Image
              source={showText ? icons.hide_icon : icons.show_icon}
              style={{
                //  tintColor: COLORS.royalBlue,
                width: 25 * em,
                height: 25 * em,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                }),
              }}
            />
            {/* <Icon name="android-create" style={{fontSize: 20, height: 22, color: 'white'}} /> */}
          </ActionButton.Item>

          {/* <ActionButton.Item
            buttonColor={COLORS.white}
            title="Play"
            onPress={() => toggleRecordingOption()}
            //onPress={(props) => recorder.RNVoiceRecorder.Record({})}
          >
            <Image
              source={icons.play_icon}
              style={{
                width: 20 * em,
                height: 20 * em,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                }),
              }}
            /> */}
          {/* <Icon name="android-create" style={{fontSize: 20, height: 22, color: 'white'}} /> */}
          {/* </ActionButton.Item> */}
          <ActionButton.Item
            buttonColor={COLORS.white}
            title="StartOver"
            onPress={() => OnRestart()}
          >
            <Image
              source={icons.startOver}
              style={{
                // tintColor: COLORS.white,
                // backgroundColor:COLORS.royalBlue,
                width: 25 * em,
                height: 25 * em,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                }),
              }}
            />
          </ActionButton.Item>
          <ActionButton.Item
            buttonColor={COLORS.white}
            title="Exit"
            onPress={() => {
              if (refPlayer && refPlayer.current) {
                refPlayer.current.audioRecorderPlayer.stopPlayer();
              }

              if (childItem && mode == "Listen") {
                navigation.navigate("BookShelfChild", { childData: childItem });
              } else {
                // if (mode != "READ") {}
                navigation.navigate(loggedUser ? "ParentHome" : "Home");
              }
            }}
          >
            <Image
              source={icons.home_icon}
              style={{
                borderRadius: 10 * em,
                width: 30 * em,
                height: 30 * em,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                }),
              }}
            />
            {/* <Icon name="android-done" style={{fontSize: 20, height: 22, color: 'white'}} /> */}
          </ActionButton.Item>
        </ActionButton>
        {/* : <></> */}
      </View>
    );
  } else {
    return <Fragment />;
  }

  var textLength = 0;
  var pageName = "COVERFRONT";
  async function onSwipe(gestureName) {
    // console.log("BOOK PAGES COUNT in OnSwipe ------   ", pageCount);
    console.log(gestureName);
    //  console.log("currPgIndex  --- ",currPgIndex);
    const { SWIPE_UP, SWIPE_DOWN, SWIPE_LEFT, SWIPE_RIGHT } = swipeDirections;
    //this.setState({gestureName: gestureName});
    //LogBox.Alert(gestureName);
    if (bookPageList && bookPageList[1].PageName) {
      switch (gestureName) {
        //case SWIPE_UP:
        //break;
        //case SWIPE_DOWN:
        //break;
        case SWIPE_LEFT:
          // isPermissionGranted = true;     // use it to ask permission on every page
          // setIsPermissionGranted(true);

          // if(currPgIndex == 1){ currPgIndex = 21 }
          //console.log(refPlayer.current.onStopRecord);
          //DESTROY AUDIO PLAYER WITH KEY = {bookPageList[currPgIndex].PageName}
          if (refPlayer && refPlayer.current) {
            //console.log("Inside Ref Player left");
            refPlayer.current.onStopRecord();
            refPlayer.current.onStopPlay(); // Not working at all
            refPlayer.current.audioRecorderPlayer.stopPlayer();
          }

          if (!(loggedUser && loggedUser.token)) {
            pageCount = bookPageList.length;
          }
          console.log("BEFORE LEFT SWIPE" + currPgIndex, currentImage);
          if (currPgIndex < pageCount - 1) {
            setShowStoryLineView(
              bookPageList[currPgIndex + 1].BookText
                ? bookPageList[currPgIndex + 1].BookText
                : ""
            );
            if (
              loggedUser &&
              (bookPageList[currPgIndex + 1].PageName == "PROMO" ||
                (bookPageList[currPgIndex + 1].PageName == "COVERBACK" &&
                  isPurchased == true &&
                  mode == "Record"))
            ) {
              // To remove Ghost-image issue with THE END
              setCurrentImage(bookLocalPath + "/BG.jpg");
            } else {
              setCurrentImage(
                bookLocalPath +
                  "/" +
                  bookPageList[currPgIndex + 1].PageName +
                  ".jpg"
              );
            }
            //AudioPlayer.
            //  setCurrentImage(imageURL + bookPageList[currPgIndex + 1].PageImage);
            //  var nextPageText= bookPageList[currPgIndex + 1].BookText
            if (bookPageList[currPgIndex + 1].BookText) {
              setCurrPgText(bookPageList[currPgIndex + 1].BookText);
            }
            setCurrPgIndex(currPgIndex + 1);
          } else if (currPgIndex == pageCount - 1) {
            setShowStoryLineView(true);
            if (loggedUser && loggedUser.token) {
              setCurrPgText("Book Finished. Start over.");
              setMusicState(musicState.pause());
              setMusicImage(icons.music_icon);
              navigation.navigate("SimilarBooks", {
                bookItem: bookItem,
                bookPages: bookPageList,
                childItem: childItem,
                recordFromName: recordFromName,
                recordToName: recordToName,
                recFlag: recordToName ? true : false,
                mode: mode,
                isPurchased_Param: isPurchased,
                bookshelfData_Param: bookshelfData,
                parentScreen: parentScreen,
                reqItem: reqItem,
              });
            } else {
              setMusicState(musicState.pause());
              setMusicImage(icons.music_icon);
              // setCurrPgText("Kindly Login & Subscribe To Enjoy The Book");
              setCurrPgText(
                "Register for Storytime Owls for your little readers to enjoy stories narrated by your family and friends. Free trial books are available. An extended library is available for subscribers."
              );
            }
          }
          console.log("TOTAL PAGES - " + bookPageList.length);
          // console.log("currPgIndex - " + currPgIndex);
          // console.log("bookPageList[currPgIndex].PageName - " + bookPageList[currPgIndex].PageName);

          // console.log(bookPageList[currPgIndex]);
          //   bindPageAnimation(
          //     bookItem.BookID,
          //     bookPageList[currPgIndex].BookPageID
          //   );
          break;

        case SWIPE_RIGHT:
          // isPermissionGranted = true;
          // setIsPermissionGranted(true);
          if (refPlayer && refPlayer.current && currPgIndex != 0) {
            //console.log("Inside Ref Player Right");
            refPlayer.current.onStopRecord();
            refPlayer.current.onStopPlay(); // Not working at all
            refPlayer.current.audioRecorderPlayer.stopPlayer();
          }
          //  textLength = bookPageList[currPgIndex - 1].BookText.length;
          //DESTROY AUDIO PLAYER WITH KEY = {bookPageList[currPgIndex].PageName}
          pageName = bookPageList[currPgIndex].PageName;
          console.log("BEFORE RIGHT SWIPE" + currPgIndex, currentImage);
          // console.log(
          //   "NEW IMAGE ---  ",
          //   bookLocalPath +
          //     "/" +
          //     bookPageList[currPgIndex - 1].PageName +
          //     ".jpg"
          // );
          // if (!(textLength === 0 || pageName === "COVERFRONT")) {
          //   setShowStoryLineView(true);
          // } else {
          //   setShowStoryLineView(false);
          // }

          if (currPgIndex > 0) {
            setShowStoryLineView(
              bookPageList[currPgIndex - 1].BookText
                ? bookPageList[currPgIndex - 1].BookText
                : ""
            );
            if (
              loggedUser &&
              bookPageList[currPgIndex - 1].PageName == "PROMO"
            ) {
              // To remove Ghost-image issue with THE END
              setCurrentImage(bookLocalPath + "/BG.jpg");
            } else {
              setCurrentImage(
                bookLocalPath +
                  "/" +
                  bookPageList[currPgIndex - 1].PageName +
                  ".jpg"
              );
            }
            // setCurrentImage(imageURL + bookPageList[currPgIndex - 1].PageImage);
            setCurrPgText(bookPageList[currPgIndex - 1].BookText);
            setCurrPgIndex(currPgIndex - 1);
          } else if (currPgIndex == 0) {
            setCurrPgText("Swipe Left to see next page");
            setShowStoryLineView(true);
          }
          console.log("TOTAL PAGES - " + bookPageList.length);
          // console.log("currPgIndex - " + currPgIndex);
          // console.log("bookPageList[currPgIndex].PageName - " + bookPageList[currPgIndex].PageName);
          // console.log(bookPageList[currPgIndex - 1]);
          //   bindPageAnimation(
          //     bookItem.BookID,
          //     bookPageList[currPgIndex - 1].BookPageID
          //   );
          break;
        default:
          break;
      }
    } else {
      console.log("BookDetails not downloaded - Rejecting Swipe.");
      common.showColorMsg(
        "WAIT: ",
        "Loading data...",
        "warning",
        3000,
        "#e33843"
      );
    }
  }

  // async function bindPageAnimation(pageId, bookId) {
  //   animation = new AnimationFactory();
  //   setAnimation(animation);
  //   cmp = null;
  //   animation.loadAnimation(pageId, bookId).then((cmp) => {
  //     console.log(
  //       "🚀 ~ file: BookContent.js ~ line 35 ~ PageId -" +
  //         pageId +
  //         " BookID - " +
  //         bookId +
  //         " - bindPageAnimation ~ comp.then ~ cmp",
  //       cmp
  //     );
  //     console.log(cmp);
  //     setComp(cmp);
  //   });
  // };

  // renderLeftActions = (progress, dragX) => {
  //   console.log('LEFT');
  //   const trans = dragX.interpolate({
  //     inputRange: [0, 50, 100, 101],
  //     outputRange: [-20, 0, 0, 1],
  //  });
  //  return (
  //   <RectButton onPress={this.close}>
  //     <Animated.Text
  //       style={[
  //         {
  //           transform: [{ translateX: trans }],
  //         },
  //       ]}>
  //       Archive
  //     </Animated.Text>
  //   </RectButton>
  // );
  // };

  // renderRightActions = (progress, dragX) => {
  //   console.log('RIGHT');
  //   const trans = dragX.interpolate({
  //     inputRange: [0, 50, 100, 101],
  //     outputRange: [-20, 0, 0, 1],
  //  });
  //  return (
  //   <RectButton onPress={this.close}>
  //     <Animated.Text
  //       style={[
  //         {
  //           transform: [{ translateX: trans }],
  //         },
  //       ]}>
  //       Archive
  //     </Animated.Text>
  //   </RectButton>
  // );
};

export default BookContent;

// //let dirs = RNFetchBlob.fs.dirs;
// const url =
//   "http://hearmeread.com/exapi/api/file/assets/book-photos/O2Xv80d3x51lT_PUKGZn7HWEmolcWOfFwZ2KHkQI";

// function downloadPages() {
//   var filePath = `${RNFS.DocumentDirectoryPath}/bookStoreApp.png`;
//   RNFS.downloadFile({
//     fromUrl: url,
//     toFile: filePath,
//   }).promise.then((r) => {
//     //  this.setState({ isDone: true })
//     console.log("File Path---", filePath);
//   });
// }

//function downloadPages() {
//   RNFetchBlob.config({
//     fileCache : true,
//     appendExt : 'png',
//     path : dirs.DocumentDir + '/bookPage'
//   })
//   .fetch('GET', url,
//   { apikey: "XYZ"  })
//   .then((res) => {
//     console.log('Response---',res);
//     console.log('The file saved to ', res.path())
//  //   imageView = <Image source={{ uri : Platform.OS === 'android' ? 'file://' + res.path() : '' + res.path() }}/>
//   })
// }

// const downloadPages = (url) => {
//   let dirs = RNFetchBlob.fs.dirs
//   try {
//     if (Platform.OS === 'android') {
//       const configOptions = { fileCache: true }
//       RNFetchBlob.config(configOptions)
//        .fetch('GET', url,
//   { apikey: "XYZ"  })
//     .then((resp) => {
//           console.log('Response---',resp);
//           console.log('The file saved to ', resp.path())
//          // var response=  resp.readFile('base64');
//          var response=  resp.base64();
//           console.log("resp---", response);
//     })
//     .then(async base64Data => {
//       base64Data = `data:application/pdf;base64,` + base64Data
//     //  await Share.open({ url: base64Data })
//      // console.log('Response---',resp);
//     //  console.log('The file saved to ', resp.path());
//       // remove the image or pdf from device's storage
//     //  await RNFS.unlink(filePath)
//     })
// } else {
//   RNFetchBlob
//     .config({
//       fileCache: true,
//       path: dirs.DocumentDir + `/${itemPDF.fileName}`
//     })
//     .fetch('GET', url,
//     { apikey: "XYZ"  })
//     .then(async (res) => {

//       // the temp file path
//       if (res && res.path()) {
//         const filePath = res.path()
//         let options = {
//           type: 'application/pdf',
//           url: filePath
//         }
//       // await Share.open(options)
//       //  await RNFS.unlink(filePath)
//       }
//     })
//     .catch((error) => {
//       console.log(error)
//     })
//     }
//   } catch (error) {
//    console.log('download: ', error)
//  }
// }
