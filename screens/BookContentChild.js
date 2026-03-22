import React, { useRef } from "react";
import { useNavigation } from "@react-navigation/native";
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
import { BackHandler } from "react-native";
import BGPageChild from "./BGPageChild";
import BGPageEnd from "./BGPageEnd";
import { Fragment } from "react";

const imageURL = config.rapidServerPath + config.BookImagePath;
var Sound = require("react-native-sound");
var myBookPages = [];
const indicator = new Animated.Value(0);
const ANIMATION_DURATION = 10000;
var deviceResln, bookDir, bookLocalPath;

const BookContentChild = ({ route }) => {
  var refPlayer = useRef();
  const navigation = useNavigation();
  var { bookItem } = route.params;
  var { bookPages } = route.params;
  var { recFlag } = route.params;
  var { mode } = route.params;
  var { isPurchased } = route.params;
  var { childItem } = route.params;
  var { familyID } = route.params;
  var { reqDetail } = route.params;
  var { reqItem } = route.params;
  var { defRecAvatar } = route.params; // for Default req
  var { parentScreen } = route.params;
  var recordFromName = route.params.recordFromName;
  var recordToName = route.params.recordToName;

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
  var [currPgIndex, setCurrPgIndex] = React.useState(0);
  var [currPgText, setCurrPgText] = React.useState(" ");
  var [pageCount, setPageCount] = React.useState(config.PreviewLength);
  var [currentImage, setCurrentImage] = React.useState(imageURL);
  var [musicImage, setMusicImage] = React.useState(icons.music_icon);
  var [animation, setAnimation] = React.useState();
  var [comp, setComp] = React.useState();
  var [existedChild, setExistedChild] = React.useState();
  var [isAutoPlay, setIsAutoPlay] = React.useState(true); // Added to fix Similar Books Screen recording play issue
  var [showRecorder, setShowRecorder] = React.useState(false);
  //var [processView, setProcessView] = React.useState(false);
  var [loggedUser, setLoggedUser] = React.useState([]);
  var [createdForAvatar, setCreatedForAvatar] = React.useState();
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
      var user = await common.getAsyncVal("LoggedUser");
      setLoggedUser(() => {
        return user;
      });
      await loadBookPath(); // For Logged-in user

      existedChild = await common.getAsyncVal("Loggedchild");
      setExistedChild(existedChild);
      // setPageCount(user && user.token ? bookPages.length : config.PreviewLength);
      // console.log("PAGE COUNT- ", user && user.token ? bookPages.length : config.PreviewLength);
      setShowRecordingOption(recFlag);
      //setBookPageList(bookPages);

      coreService.getAllBookPagesNI(bookItem.BookID).then((resp) => {
        if (user && user.token && (isPurchased || mode == "Listen")) {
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
          console.log("IS TITLE- ", isT2Exist);
          isT2Exist
            ? (newArray = rmvExtra.filter(
                (object) =>
                  object.PageName != "COVERBACK" &&
                  object.PageName != "COPYRIGHT" &&
                  object.PageName != "TITLE1"
              ))
            : (newArray = rmvExtra.filter(
                (object) =>
                  object.PageName != "COVERBACK" &&
                  object.PageName != "COPYRIGHT"
              ));

          if (mode == "READ") {
            var newArrayR = newArray.filter(
              (object) => object.PageName != "BG"
            );
            setBookPageList(newArrayR);
            setPageCount(newArrayR.length);
            // console.log("PAGE COUNT- ", (newArray).length);
            // console.log("NEW PAGES are set - " + JSON.stringify(newArray));
          } else if (mode == "Listen") {
            setBookPageList(newArray);
            setPageCount(newArray.length);
            // console.log("PAGE COUNT- ", (newArray).length);
            // console.log("NEW PAGES are set - " + JSON.stringify(newArray));
          } // RECORD MODE
          else {
            // var newArray = (resp.data).filter(object => object.PageName != "BG");
            // let nameArr = ["BG","COVERBACK"];
            // var newArray = (resp.data).filter(object => !nameArr.includes(object.PageName));
            setBookPageList(resp.data);
            setPageCount(resp.data.length);
            // console.log("PAGES are set - " + JSON.stringify(resp.data));
          }
        } else {
          console.log("else");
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
          // console.log("PAGES are set - " + JSON.stringify(demoPages));
          // console.log("PAGE COUNT- ", config.PreviewLength);
        }
        // console.log("PAGES are set - " + bookPageList);
      });

      // getAllBookPages();
      if (!(user && user.token) || !isPurchased) {
        // console.log("FOR PREVIEW")
        // var pageName = bookPages[0].PageName
        //   ? bookPages[0].PageName
        //   : bookPages[0];
        setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
        // console.log(bookPageList[0]);
        //console.log(bookLocalPath + "/" + bookPages[0].PageName + ".jpg");
      }

      // if (!(loggedUser && loggedUser.token)) {        // From SWIPE LEFT
      //  pageCount = bookPageList.length;
      // }
      // console.log("PAGE COUNT- ", pageCount);

      // var allFamilyData = await common.getAsyncVal("FamilyDetails");
      if (reqItem && reqDetail) {
        createdForAvatar = reqDetail.AvatarID;
        // allFamilyData.filter(
        //   (avtr) => avtr.MemberUserID == reqItem.CreatedForID
        // )[0].AvatarID;
        setCreatedForAvatar(reqDetail.AvatarID);
      } else if (defRecAvatar) {
        if (defRecAvatar == "GPa") {
          setCreatedForAvatar(icons.GPa_icon);
        } else if (defRecAvatar == "GMa") {
          createdForAvatar = icons.GMa_icon;
        } else if (defRecAvatar == "Dad") {
          createdForAvatar = icons.Dad_icon;
        } else {
          createdForAvatar = icons.Mom_icon;
        }
      }
    }
    fetchData();
  }, [bookItem, bookPages]);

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
    //console.log("CHECKING EXISTING DIR - " + RNFS.exists(bookLocalPath));
    //console.log("Local URL---   ", bookLocalPath);
    // console.log("CHECKING EXISTING DIR - " + RNFS.exists(bookLocalPath));
    // console.log("Local URL---   ", bookLocalPath);
    if (await RNFS.exists(bookLocalPath)) {
      //console.log("DIR EXISTS");
      setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
      //console.log(currentImage);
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
            backgroundColor: bookItem.backgroundColor,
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

  const swipeConfig = {
    velocityThreshold: 0.3,
    directionalOffsetThreshold: 80,
  };

  if (bookItem) {
    // const indicatorSize = scrollViewWholeHeight > scrollViewVisibleHeight ? scrollViewVisibleHeight * scrollViewVisibleHeight / scrollViewWholeHeight : scrollViewVisibleHeight
    // const difference = scrollViewVisibleHeight > indicatorSize ? scrollViewVisibleHeight - indicatorSize : 1
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.lightGray }}>
        {/* { Audio Recorder */}
        {showRecordingOption && bookPageList[currPgIndex] ? (
          //&& bookPageList[currPgIndex].BookText

          <View
            style={{
              margin: 10 * em,
              padding: 13,
              // backgroundColor: "#ccc",
              borderRadius: 20,
              top: 50 * em,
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
              key={bookPageList[currPgIndex].PageName}
              fileName={bookPageList[currPgIndex].PageName}
              onStopRecording={(fileUrl) =>
                console.log("AUDIO FILE PATH IS - ", fileUrl)
              }
              mode={mode}
              isPlaying={isPlayingSound}
              isRecording={isRecordingSound}
              recordFromName={recordFromName}
              recordToName={recordToName}
              bookName={bookItem.Name}
              isAutoPlay={isAutoPlay} // Added to fix Similar Books Screen recording play issue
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
        {mode == "Listen" && bookPageList[currPgIndex].PageName == "BG" ? (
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
              mode={mode}
              defRecAvatar={defRecAvatar}
            />
          </View>
        ) : null}

        {
          //mode == "Listen" &&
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

        {mode == "Listen" &&
        currentImage != bookLocalPath + "/BG.jpg" &&
        !defRecAvatar ? (
          <Image
            source={
              reqItem && createdForAvatar != null
                ? { uri: userImagePath + createdForAvatar }
                : icons.male2_user_icon
            }
            style={{
              alignSelf: "flex-end",
              //  marginTop: SIZES.radius,
              marginRight: 20 * em,
              width: 80 * em,
              height: 80 * em,
              // backgroundColor: 'rgba(52, 52, 52, 0.8)',
              borderRadius: (80 * em) / 2,
              borderColor: "gray",
              borderWidth: 3,
            }}
            resizeMode="cover"
          />
        ) : null}

        {mode == "Listen" &&
        currentImage != bookLocalPath + "/BG.jpg" &&
        defRecAvatar ? (
          <Image
            source={
              defRecAvatar == "GPa"
                ? icons.GPa_icon
                : defRecAvatar == "GMa"
                ? icons.GMa_icon
                : defRecAvatar == "Dad"
                ? icons.Dad_icon
                : icons.Mom_icon
            }
            style={{
              alignSelf: "flex-end",
              //  marginTop: SIZES.radius,
              marginRight: 20 * em,
              width: 80 * em,
              height: 80 * em,
              // backgroundColor: 'rgba(52, 52, 52, 0.8)',
              borderRadius: (80 * em) / 2,
              borderColor: "gray",
              borderWidth: 3,
            }}
            resizeMode="cover"
          />
        ) : null}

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
        {currPgIndex != 0 ? (
          <View
            style={{
              position: "absolute",
              left: 0,
              top: (H - 50) / 2,
              backgroundColor: "rgba(0,0,0,.2)" /*, backgroundColor:'#00B0F0'*/,
            }}
          >
            <TouchableOpacity
              // onPress={async() =>{onSwipe("SWIPE_RIGHT")}  }
              onPress={() => {
                onSwipe("SWIPE_RIGHT");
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
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    //android: { elevation: 300 },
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
            alignItems: "center" /*, backgroundColor:'#00B0F0'*/,
            backgroundColor: "rgba(0,0,0,.2)",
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
                  //android: { elevation: 300 },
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
            <></>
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

          <ActionButton.Item
            buttonColor={COLORS.white}
            title="StartOver"
            onPress={() => {
              setCurrPgIndex(0);
              setCurrPgText(" ");
              setShowStoryLineView(false);
              setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
              if (mode == "Listen") {
                if (refPlayer && refPlayer.current)
                  refPlayer.current.audioRecorderPlayer.stopPlayer();
              }
            }}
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
          {parentScreen == "ChildView-Bookshelf" ? (
            <ActionButton.Item
              buttonColor={COLORS.white}
              title="Exit"
              onPress={() => {
                if (mode == "Listen") {
                  if (refPlayer && refPlayer.current)
                    refPlayer.current.audioRecorderPlayer.stopPlayer();
                }
                existedChild
                  ? navigation.navigate("BookShelfChild", {
                      childData: childItem,
                    })
                  : navigation.navigate("BookShelfParent");
                // if (childItem && mode == "Listen") {
                //   navigation.navigate("BookShelf", { childData: childItem });
                // } else {
                //   // musicState.stop();
                //   setMusicState(musicState.stop());
                //   navigation.navigate(loggedUser ? "ParentHome" : "Home");
                //   // navigation.navigate("Home");
                // }
              }}
            >
              <Image
                source={icons.book_shelf_icon}
                style={{
                  borderRadius: 10 * em,
                  width: 25 * em,
                  height: 25 * em,
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    //   android: { elevation: 300 },
                  }),
                }}
              />
              {/* <Icon name="android-done" style={{fontSize: 20, height: 22, color: 'white'}} /> */}
            </ActionButton.Item>
          ) : (
            <ActionButton.Item
              buttonColor={COLORS.white}
              title="Exit"
              onPress={() => {
                if (refPlayer && refPlayer.current)
                  refPlayer.current.audioRecorderPlayer.stopPlayer();
                navigation.navigate("ChildrenHome", {
                  childData: childItem,
                  AvatarID: childItem.AvatarID,
                });
              }}
            >
              <Image
                source={icons.home_icon}
                style={{
                  borderRadius: 10 * em,
                  width: 25 * em,
                  height: 25 * em,
                  ...Platform.select({
                    ios: { zIndex: 350 },
                    //   android: { elevation: 300 },
                  }),
                }}
              />
              {/* <Icon name="android-done" style={{fontSize: 20, height: 22, color: 'white'}} /> */}
            </ActionButton.Item>
          )}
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
          //  if(currPgIndex == 1){ currPgIndex = 21 }                 // Page Skip code
          //console.log(refPlayer.current.onStopRecord);
          //DESTROY AUDIO PLAYER WITH KEY = {bookPageList[currPgIndex].PageName}
          if (refPlayer && refPlayer.current) {
            refPlayer.current.onStopRecord();
            refPlayer.current.onStopPlay(); // Not working at all
            refPlayer.current.audioRecorderPlayer.stopPlayer();
          }

          // if (!(loggedUser && loggedUser.token)) {
          //   pageCount = bookPageList.length;
          // }

          if (currPgIndex < pageCount - 1) {
            setShowStoryLineView(
              bookPageList[currPgIndex + 1].BookText
                ? bookPageList[currPgIndex + 1].BookText
                : ""
            );
            if (bookPageList[currPgIndex + 1].PageName == "PROMO") {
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
            setIsAutoPlay(false);
            if (loggedUser && loggedUser.token) {
              setCurrPgText("Book Finished. Start over.");
              setMusicState(musicState.pause());
              setMusicImage(icons.music_icon);
              childItem == null // For Sample Default recording ParentView
                ? navigation.navigate("SimilarBooks", {
                    bookItem: bookItem,
                    bookPages: bookPageList,
                    childItem: childItem,
                    recordFromName: recordFromName,
                    recordToName: recordToName,
                    recFlag: recordToName ? true : false,
                    mode: mode,
                    isPurchased_Param: isPurchased,
                    bookshelfData_Param: null,
                    parentScreen: parentScreen,
                    reqItem: reqItem,
                  })
                : navigation.navigate("SimilarBooksChild", {
                    bookItem: bookItem,
                    bookPages: bookPageList,
                    childItem: childItem,
                    recordFromName: recordFromName,
                    recordToName: recordToName,
                    recFlag: recordToName ? true : false,
                    mode: mode,
                    isPurchased: isPurchased,
                    familyID: familyID,
                    reqDetail: reqDetail,
                    reqItem: reqItem,
                    parentScreen: parentScreen,
                  });
            } else {
              setMusicState(musicState.pause());
              setMusicImage(icons.music_icon);
              //setCurrPgText("Kindly Login & Subscribe To Enjoy The Book");
              setCurrPgText(
                "Register for Storytime Owls for your little readers to enjoy stories narrated by your family and friends.  Free trial books are available.  An extended library is available for subscribers."
              );
            }
          }
          // console.log("TOTAL PAGES - " + bookPageList.length);
          // console.log("currPgIndex - " + currPgIndex);
          // console.log("bookPageList[currPgIndex].PageName - " + bookPageList[currPgIndex].PageName);

          // console.log(bookPageList[currPgIndex]);
          //   bindPageAnimation(
          //     bookItem.BookID,
          //     bookPageList[currPgIndex].BookPageID
          //   );
          break;

        case SWIPE_RIGHT:
          if (refPlayer && refPlayer.current) {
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

            setCurrentImage(
              bookLocalPath +
                "/" +
                bookPageList[currPgIndex - 1].PageName +
                ".jpg"
            );

            // setCurrentImage(imageURL + bookPageList[currPgIndex - 1].PageImage);
            setCurrPgText(bookPageList[currPgIndex - 1].BookText);
            setCurrPgIndex(currPgIndex - 1);
          } else if (currPgIndex == 0) {
            setCurrPgText("Swipe Left to see next page");
            setShowStoryLineView(true);
          }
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
};

export default BookContentChild;
