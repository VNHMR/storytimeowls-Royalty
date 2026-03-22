import React, { useRef, useState, Fragment, useEffect } from "react";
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
  Modal,
  Dimensions,
  StatusBar,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { FONTS, COLORS, SIZES, icons } from "../../constants";
import coreService from "../../services/coreService";
import { em, hm, W, H } from "../../constants/uivar";
import { isTablet } from "../../utils/responsive";
// import PlayerScreen from "react-native-sound-playerview";
import GestureRecognizer, {
  swipeDirections,
} from "react-native-swipe-gestures";
//import Icon from 'react-native-vector-icons/Ionicons';
import ActionButton from "react-native-circular-action-menu";
import RNFS from "react-native-fs";
import config from "../../config.json";
// import AudioPlayer from "../../components/RecAudioPlayer";
import AudioPlayer from "../../components/audioPlayer";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import common from "../../services/common";
import InformationModal from ".././InformationModal";
import BGPageChild from ".././BGPageChild";
import BGPageUpload from ".././BGPageUpload";
import BGPageEnd from ".././BGPageEnd";
import Orientation, {
  OrientationLocker,
  LANDSCAPE,
} from "react-native-orientation-locker";
import { typography } from "../../constants/theme/theme";
import BookViewEndPage from "./components/BookViewEndPage";
import PlanPurchaseModal from "./components/PlanPurchaseModal";
import GiftSubscriptionModal from "../../components/GiftSubscriptionModal/GiftSubscriptionModal";
import PurchaseSubscriptionModal from "./components/PurchaseSubscriptionModal";
import InfoPopoverModal from "../../components/InfoModal";
import BookRecInfoPopoverModal from "../../components/BookRecInfoModal";
import BookViewStartPage from "./components/BookViewStartPage";
import BookViewUploadPage from "./components/BookViewUploadPage";

const imageURL = config.rapidServerPath + config.BookImagePath;
// var Sound = require("react-native-sound");
var myBookPages = [];
const indicator = new Animated.Value(0);
const ANIMATION_DURATION = 10000;
var deviceResln, bookDir, bookLocalPath;

const BookView = ({ route }) => {
  var refPlayer = useRef();
  const isNavigatingAwayRef = useRef(false); // Track navigation to prevent audio restart
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  var { bookshelfData } = route.params;
  var { bookItem } = route.params;
  var { bookPages } = route.params;
  var { recFlag } = route.params;
  var { mode } = route.params;
  var { isPurchased } = route.params;    //isSubscribed is renamed to isPurchased for clarity, since subscription status doesn't always equate to purchase (e.g. gift subscriptions)  
  var { childItem } = route.params;
  var { familyID } = route.params;
  var { reqItem } = route.params;
  var { parentScreen } = route.params;
  var recordFromName = route.params.recordFromName;
  var recordToName = route.params.recordToName;
  var { showDemoOnly } = route.params; // For Bookstore demo pages
  var { familyName } = route.params;
  const {
    childList: childList,
    currFamilyId: currFamilyId,
    familyId: familyId,
    similarBooksList: similarBooksList,
    showPurchaseModal: navShowPurchaseModal,
    showGiftModal: navShowGiftModal,
    childMode: childMode,
    adminView: adminView,
    childView: childView,
    defRecAvatar: defRecAvatar,
  } = route.params;
 
  // Call so Android nav bar insets are logged (see [BookView] Android nav bar insets)
  // getAndroidNavigationBarInsets();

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
  var [shouldAutoPlay, setShouldAutoPlay] = React.useState(false);
  var [currPgText, setCurrPgText] = React.useState(" ");
  var [pageCount, setPageCount] = React.useState(config.PreviewLength);
  var [currentImage, setCurrentImage] = React.useState(imageURL);
  var [musicImage, setMusicImage] = React.useState(icons.music_icon);
  var [animation, setAnimation] = React.useState();
  var [comp, setComp] = React.useState();
  var [showRecorder, setShowRecorder] = React.useState(false);
  //var [processView, setProcessView] = React.useState(false);
  var [loggedUser, setLoggedUser] = React.useState([]);
  var [loggedUserData, setLoggedUserData] = React.useState(null);
  var [createdForAvatar, setCreatedForAvatar] = React.useState();
  const [modalVisible, setModalVisible] = React.useState(false);
  // Info modal state
  const [showInfo, setShowInfo] = useState(false);
  const infoIconRef = useRef();
  const indicator = new Animated.Value(0);
  var imgCount = 0;
  var totalImages = 0;

  // Royalty tracking (book pages only: P1, P2, ...)
  const visitedPageCountRef = useRef(0);
  const visitedPageNamesRef = useRef([]);
  const royaltySavedRef = useRef(false);
  const [showPurchasePlanModal, setShowPurchasePlanModal] = useState(false);
  // New: modal state for purchase/gift
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  // New: subscription state for purchase modal
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [giftCode, setGiftCode] = useState("");
  const [infoPosition, setInfoPosition] = useState({
    top: 0,
    right: 0,
    left: 0,
  });

    // Helper function to get requestor avatar source with priority: reqItem > defRecAvatar > childItem
  const getRequestorAvatarSource = () => {
    if (reqItem) {
      if (mode === "Listen") {
        if (reqItem.REQUESTEE_AVATAR) {
          return { uri: userImagePath + reqItem.REQUESTEE_AVATAR };
        } else {
          return icons.user_icon;
        }
      } else if (reqItem.REQUESTOR_AVATAR) {
        return { uri: userImagePath + reqItem.REQUESTOR_AVATAR };
      }
    } else if (defRecAvatar) {
      if (defRecAvatar === "GPa") {
        return icons.GPa_icon;
      } else if (defRecAvatar === "GMa") {
        return icons.GMa_icon;
      } else if (defRecAvatar === "Dad") {
        return icons.Dad_icon;
      } else {
        return icons.Mom_icon;
      }
    } else if (childItem && childItem?.AvatarID) {
      return { uri: userImagePath + childItem.AvatarID };
    }
    // Default fallback
    return icons.user_icon;
  };

  useEffect(() => {
    const resetData = navigation.addListener("blur", () => {
      // Mark as navigating away FIRST (synchronous) to prevent AudioPlayer from auto-playing
      isNavigatingAwayRef.current = true;
      // Disable autoplay before any state resets
      setShouldAutoPlay(false);

      // Save royalty data whenever we navigate away from this screen
      addOnRoyaltyData("blur");

      // Stop any playing audio when leaving the screen
      if (refPlayer.current && refPlayer.current.onStopPlay) {
        refPlayer.current.onStopPlay();
      }
      setCurrPgIndex(0);
      setCurrPgText(normalizeText(" "));
      setShowStoryLineView(false);
      setShowRecordingOption(recFlag);
      setCurrentImage(bookLocalPath + "/" + "COVERFRONT.jpg");
    });
    return resetData;
  }, []);

  // Reset navigation flag when screen comes back into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      isNavigatingAwayRef.current = false;
      // Reset royalty tracking for a fresh reading session
      visitedPageCountRef.current = 0;
      visitedPageNamesRef.current = [];
      royaltySavedRef.current = false;
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    if (currPgIndex >= 4 && isPurchased === false) {
      setShowPurchasePlanModal(true);
    }
  }, [currPgIndex, isPurchased]);

  // Handle autoplay for Listen mode
  useEffect(() => {
    if (mode === "Listen" && shouldAutoPlay) {
      // Reset the flag after a short delay to allow AudioPlayer to initialize
      const timer = setTimeout(() => {
        setShouldAutoPlay(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [mode, shouldAutoPlay, currPgIndex]);

  // Handle back button press to pause audio
  useEffect(() => {
    const backAction = () => {
      // Stop audio if it's playing (pause won't fully cleanup native timer)
      if (refPlayer.current && mode === "Listen") {
        if (refPlayer.current.onStopPlay) {
          refPlayer.current.onStopPlay();
        }
      }
      // Allow default back behavior
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );

    return () => backHandler.remove();
  }, [mode]);

  // Stop audio when book changes
  useEffect(() => {
    // Stop any playing audio when book changes
    if (refPlayer.current && refPlayer.current.onStopPlay) {
      refPlayer.current.onStopPlay();
    }
  }, [bookItem.BookID]);

  useEffect(() => {
    async function fetchData() {
      // Orientation.lockToLandscape();
      // Orientation.lockToLandscapeRight();
      Orientation.lockToLandscapeLeft();
      var user = await common.getAsyncVal("LoggedUser");
      var userData = await common.getAsyncVal("LoggedUserData");
      setLoggedUser(() => {
        return user;
      });
      setLoggedUserData(userData || null);
      await loadBookPath(); // For Logged-in user
      setShowRecordingOption(recFlag);

      // Enable autoplay for Listen mode
      if (mode === "Listen") {
        setShouldAutoPlay(true);
      }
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
              ),
          );

          var isT2Exist = rmvExtra.find(
            (object) => object.PageName == "TITLE2",
          ); // desiredFamily.includes(userData.FamilyID)
          console.log("IS TITLE2- ", isT2Exist);

          isT2Exist
            ? (newArray = rmvExtra.filter(
              (object) =>
                object.PageName != "COPYRIGHT" && object.PageName != "TITLE1",
            ))
            : (newArray = rmvExtra.filter(
              (object) => object.PageName != "COPYRIGHT",
            ));
          //  var newArray = resp.data.filter((object) => object.PageName != "BG" && object.PageName != "COPYRIGHT" && object.PageName != "PROMO"); // REMOVED BG PAGE FROM PARENTVIEW
          if (mode == "Listen") {
            var newArrayR = newArray.filter(
              (object) =>
                //  object.PageName != "BG" &&                                // To fix HMR-637
                object.PageName != "COVERBACK",
            );
            setBookPageList(newArrayR);
            setPageCount(newArrayR.length);
          } else if (mode == "READ") {
            if (isPurchased == true) {
              var newArrayR = newArray.filter(
                (object) =>
                  object.PageName != "BG" && object.PageName != "COVERBACK",
                // &&  object.PageName != "PROMO"
              );
            } else
              var newArrayR = newArray.filter(
                (object) => object.PageName != "BG",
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
        createdForAvatar = reqItem?.REQUESTEE_AVATAR;
        // allFamilyData.filter(
        //   (avtr) => avtr.MemberUserID == reqItem.CreatedForID
        // )[0].AvatarID;
        setCreatedForAvatar(createdForAvatar);
      }
    }
    fetchData();
    // Cleanup: unlock orientation when leaving BookContent
    return () => {
      console.log(
        "🚀 BookView cleanup - checking if should unlock orientations",
      );

      // Stop any playing audio when component unmounts
      if (refPlayer.current && refPlayer.current.stopAudio) {
        refPlayer.current.stopAudio();
      }

      // Best-effort save on unmount as well (in case blur didn't fire)
      addOnRoyaltyData("unmount");

      // Check if we're navigating to a screen that should remain in landscape
      const currentRoute =
        navigation.getState()?.routes[navigation.getState()?.index];
      const isNavigatingToChildScreen = currentRoute?.name?.includes("Child");

      if (!isNavigatingToChildScreen) {
        console.log(
          "🚀 BookView cleanup - unlocking orientations (not navigating to child screen)",
        );
        Orientation.unlockAllOrientations();
      } else {
        console.log(
          "🚀 BookView cleanup - keeping landscape locked (navigating to child screen)",
        );
        // Don't unlock - let the destination screen handle orientation
      }
    };
  }, [bookItem, childItem]);

  // Handlers for purchase modal
  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };
  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };
  const handleSetGiftCode = (code) => {
    setGiftCode(code);
  };

  const handlePurchase = () => {
    if (navShowGiftModal) {
      setShowGiftModal(true);
    }
    if (navShowPurchaseModal) {
      setShowPurchaseModal(true);
    }
    setShowPurchasePlanModal(false);
  };

  // Sound Code
  // Sound.setCategory("Playback");
  // var [musicState, setMusicState] = React.useState(
  //   new Sound(require("../../constants/s1-ambient-music.mp3"))
  // );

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

  const isBookPageName = (name) => /^P\d+$/i.test(String(name || "").trim());

  const getReaderType = () => {
    if (childView || childMode) return 4;
    else if (adminView) return 2;
      return 3; // Default to parent/guardian if not child or admin (covers both logged-in parents and guests)
  };

  const saveRoyaltyData = async ({    
    userID,
    bookID,
    pageName,
    readCount,
    mode,
    readerType,
  }) => {
    try {
      const response = await coreService.saveRoyaltyData(
        loggedUser.token,
        userID,
        bookID,
        pageName,
        readCount,
        mode,
        readerType,
      );
      if (response?.data?.success) {
        console.log("saved Royalty Data successfully");
      }
    } catch (error) {
      // Don't hard-fail navigation on analytics/royalty save issues
      console.log("ERROR saveRoyaltyData", error);
    }
  };

  const addOnRoyaltyData = async (_reason) => {
    if (royaltySavedRef.current) return;
    if (!loggedUser || !loggedUser.token) return;
    if (!isPurchased) return;
    const userID = loggedUserData?.UserID;
    const bookID = bookItem?.BookID;
    const pageName = visitedPageNamesRef.current.join(",");
    const readCount = visitedPageCountRef.current;
    const readerType = getReaderType();

    // Only send if we actually visited at least one real book page
    if (!userID || !bookID || readCount <= 0 || !pageName) return;

    console.log(`Adding royalty data on ${_reason} - userID: ${userID}, bookID: ${bookID}, pageName: ${pageName}, readCount: ${readCount}, mode: ${mode}, readerType: ${readerType}`,);
    royaltySavedRef.current = true;
    await saveRoyaltyData({
      userID,
      bookID,
      pageName,
      readCount,
      mode,
      readerType,
    });
  };
  

  const onToggleRecorder = () => {
    setShowRecorder(!showRecorder);
  };

  // function playPause() {
  //   //  var playState = "paused" ? music.play() : music.pause();
  //   // console.log("BEFORE PRESS -", isPlayingMusic);
  //   if (!isPlayingMusic) {
  //     setMusicImage(icons.pause_icon);
  //     setMusicState(musicState.play());
  //   } else if (isPlayingMusic) {
  //     setMusicImage(icons.music_icon);
  //     setMusicState(musicState.pause());
  //   }
  //   setIsPlayingMusic(!isPlayingMusic);
  //   // console.log("AFTER PRESS -", isPlayingMusic);
  // }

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
      <View style={styles.lineDivider}>
        <View style={styles.lineDividerInner} />
      </View>
    );
  };

  function hideStoryLine() {
    setShowText(!showText);
  }

  function toggleRecordingOption() {
    setShowRecordingOption(!showRecordingOption);
  }

  /**
   * Normalizes text uniformly by:
   * 1. Converting all line break variations to standard newlines
   * 2. Removing excessive whitespace
   * 3. Trimming leading/trailing whitespace
   * 4. Normalizing multiple consecutive line breaks
   */
  function normalizeText(text) {
    if (!text || typeof text !== "string") {
      return "";
    }

    // Step 1: Convert all HTML line break variations to newlines (case-insensitive)
    // Handles: <br>, <br/>, <BR>, <BR/>, <br />, etc.
    let normalized = text.replace(/<br\s*\/?>/gi, "\n");

    // Step 2: Normalize multiple consecutive newlines to maximum of 2 (one blank line)
    // This prevents excessive spacing while preserving intentional paragraph breaks
    // normalized = normalized.replace(/\n{3,}/g, "\n\n");

    // Step 3: Trim each line of leading/trailing whitespace for uniform appearance
    // normalized = normalized
    //   .split("\n")
    //   .map((line) => line.trim())
    //   .join("\n");

    // Step 4: Remove leading/trailing newlines from the entire text
    // normalized = normalized.replace(/^\n+|\n+$/g, "");

    return normalized;
  }

  /**
   * Counts the actual number of text lines (excluding empty lines)
   * Used for calculating padding adjustments
   */
  function countTextLines(text) {
    if (!text || typeof text !== "string") {
      return 0;
    }

    const normalized = normalizeText(text);
    if (!normalized) {
      return 0;
    }

    // Split by newlines and filter out empty lines
    const lines = normalized
      .split("\n")
      .filter((line) => line.trim().length > 0);
    return lines.length;
  }

  // Treat margin as "zero" if undefined, null, or 0 (raw or after coerce).
  function isMarginZero(value) {
    const n = Number(value);
    return (
      value == null ||
      (typeof value !== "boolean" && !Number.isNaN(n) && n === 0)
    );
  }

  // Derive storyline position from marginTop, marginLeft, marginBottom, marginRight.
  // When two adjacent margins are 0, the text is flush to those edges → that corner.
  // Returns "TOP_LEFT" | "TOP_RIGHT" | "BOTTOM_RIGHT" | "BOTTOM_LEFT" (default).
  function getStoryLinePositionFromMargins(item) {
    if (!item) return "BOTTOM_LEFT";
    const top = isMarginZero(item.marginTop);
    const left = isMarginZero(item.marginLeft);
    const bottom = isMarginZero(item.marginBottom);
    const right = isMarginZero(item.marginRight);

    let position = "BOTTOM_LEFT";
    if (top && left) position = "TOP_LEFT";
    else if (top && right) position = "TOP_RIGHT";
    else if (bottom && right) position = "BOTTOM_RIGHT";

    // Debug: log position and margins
    console.log("[BookView] storyline position:", position, "| margins:", {
      marginTop: item.marginTop,
      marginLeft: item.marginLeft,
      marginBottom: item.marginBottom,
      marginRight: item.marginRight,
    });
    return position;
  }

  // Maps position string to absolute-position styles for storyLineContainer.
  function getStoryLinePositionStyle(position) {
    const positionUpper = (position || "BOTTOM_LEFT")
      .toUpperCase()
      .replace(/-/g, "_");

    switch (positionUpper) {
      case "TOP_LEFT":
        return styles.storyLineTopLeft;
      case "TOP_RIGHT":
        return styles.storyLineTopRight;
      case "BOTTOM_LEFT":
        return styles.storyLineBottomLeft;
      case "BOTTOM_RIGHT":
        return styles.storyLineBottomRight;
      default:
        return styles.storyLineBottomLeft;
    }
  }

  // When isBottomLeftConstraint true (Option A layout), text uses available width so it wraps into more lines and never overlaps FAB.
  function renderStoryLine(isBottomLeftConstraint = false) {
    // Normalize text uniformly before processing
    const normalizedText = normalizeText(currPgText);

    // Count actual text lines (excluding empty lines) for proper padding calculation
    const actualLineCount = countTextLines(currPgText);
    const hasMultipleLines = actualLineCount >= 3;

    // If no valid text, don't render
    if (!normalizedText || normalizedText.trim().length === 0) {
      return null;
    }

    return (
      <View
        style={[
          styles.storyLineTextContainer,
          {
            backgroundColor: `${bookItem.backgroundColor}`,
            borderRadius: bookItem.borderRadius,
            ...(isBottomLeftConstraint && { width: "100%" }),
          },
        ]}
        pointerEvents="none"
      >
        <Text
          style={{
            color: bookItem.color,
            paddingTop: bookItem.paddingTop * hm,
            paddingLeft: bookItem.paddingLeft * em,
            paddingBottom: hasMultipleLines
              ? bookItem.paddingBottom * hm + 15 * hm
              : bookItem.paddingBottom * hm,
            paddingRight: bookItem.paddingRight * em,

            overflow: "hidden",
            fontSize: bookItem.fontSize * em,
            fontFamily: bookItem.fontFamily,
            textAlign: "left",
            ...(isBottomLeftConstraint
              ? { maxWidth: "100%" }
              : { width: bookItem.width * em }),
            // CRITICAL: pointerEvents="none" allows touches to pass through completely
            pointerEvents: "none",
          }}
        >
          {normalizedText}
        </Text>
      </View>
    );
  }

  function OnRestart() {
    console.log("OnRestart");
    if (mode != "READ") {
      if (refPlayer && refPlayer.current)
        refPlayer.current.audioRecorderPlayer.stopPlayer();
    }
    if (mode != "Record") {
      addOnRoyaltyData("navigate_first_page_OnRestart");
    }
    setCurrPgIndex(0);
    setCurrPgText(normalizeText(" "));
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
    // Helper to check if audio player should be shown
    const shouldShowAudioPlayer =
      showRecordingOption &&
      isPermissionGranted &&
      bookPageList[currPgIndex].PageName != undefined &&
      bookPageList[currPgIndex].PageName != "COVERBACK";

    return (
      <View style={styles.container}>
        {/* Modals - rendered at root level */}
        {showInfo && mode === "Record" && (
          <BookRecInfoPopoverModal
            setShowInfo={setShowInfo}
            infoPosition={infoPosition}
          />
        )}
        <PlanPurchaseModal
          visible={showPurchasePlanModal}
          onClose={() => setShowPurchasePlanModal(false)}
          onPurchase={() => handlePurchase()}
        />
        {showPurchaseModal && (
          <PurchaseSubscriptionModal
            visible={showPurchaseModal}
            onClose={() => setShowPurchaseModal(false)}
            book={bookItem}
            navigationScreen={"Bookshelves"}
            selectedSubscription={selectedSubscription}
            subscriptionData={subscriptionData}
            giftCode={giftCode}
            handleSetGiftCode={handleSetGiftCode}
            handleSetSubscriptionData={handleSetSubscriptionData}
            handleSetSelectedSubscription={handleSetSelectedSubscription}
          />
        )}
        {showGiftModal && (
          <GiftSubscriptionModal
            visible={showGiftModal}
            onClose={() => setShowGiftModal(false)}
            book={bookItem}
            familyId={familyId}
            navigationScreen={"Bookshelves"}
          />
        )}

        {/* ImageBackground as main container with all content inside */}
        <ImageBackground
          source={{ uri: currentImage }}
          resizeMode="stretch"
          style={styles.imageBackground}
          imageStyle={styles.imageBackgroundImage}
        >
          {/* Content Layer - Pure Flexbox layout */}
          <View style={styles.contentLayer} pointerEvents="box-none">
            {/* Full-screen Gesture Recognizer - covers entire screen for swiping */}
            {/* Must capture touches to detect swipes - buttons with higher z-index will still work */}
            <GestureRecognizer
              onSwipe={(direction) => onSwipe(direction)}
              config={swipeConfig}
              style={styles.fullScreenGestureRecognizer}
            />

            {/* Single section: nav buttons FIRST (behind storyline), storyline SECOND (on top), top bar THIRD (highest) */}
            <View style={styles.mainSection} pointerEvents="box-none">
              {/* Fixed Navigation Buttons - declared first so they paint BEHIND the storyline.
                  Storyline has pointerEvents="none" so touches pass through it and nav buttons
                  remain fully tappable even when the storyline visually overlaps them. */}
              {currPgIndex != 0 ? (
                <View style={styles.leftNavButtonFixed}>
                  <TouchableOpacity
                    onPress={() => {
                      onSwipe("SWIPE_RIGHT");
                      setIsPlayingSound(false);
                    }}
                    style={styles.navButton}
                  >
                    <Image
                      style={styles.navigationIcon}
                      source={icons.back_icon}
                    />
                  </TouchableOpacity>
                </View>
              ) : null}

              {bookPageList[currPgIndex].PageName !== "COVERBACK" ? (
                <View style={styles.rightNavButtonFixed}>
                  <TouchableOpacity
                    onPress={() => onSwipe("SWIPE_LEFT")}
                    style={styles.navButton}
                  >
                    <Image
                      style={styles.navigationIcon}
                      source={icons.next_icon}
                    />
                  </TouchableOpacity>
                </View>
              ) : null}

              {/* Content area - declared after nav buttons so storyline renders ON TOP */}
              <View style={styles.contentArea} pointerEvents="box-none">
                {showStoryLineView && showText ? (
                  (() => {
                    const storyLinePosition =
                      getStoryLinePositionFromMargins(bookItem);
                    const isBottomLeft =
                      (storyLinePosition || "").toUpperCase().replace(/-/g, "_") ===
                      "BOTTOM_LEFT";
                    const storylineBlock = (useBottomLeftConstraint) => (
                      <View
                        style={[
                          styles.storyLineContainer,
                          getStoryLinePositionStyle(storyLinePosition),
                          useBottomLeftConstraint && { width: "100%" },
                        ]}
                        pointerEvents="none"
                      >
                        <View style={styles.storyLineRow} pointerEvents="none">
                          {renderStoryLine(useBottomLeftConstraint)}
                        </View>
                      </View>
                    );
                    if (isBottomLeft) {
                      return (
                        <View
                          style={styles.storyLineBottomLeftRow}
                          pointerEvents="none"
                        >
                          <View
                            style={styles.storyLineLeftZone}
                            pointerEvents="none"
                          >
                            {storylineBlock(true)}
                          </View>
                          <View
                            style={styles.storyLineFabSpacer}
                            pointerEvents="none"
                          />
                        </View>
                      );
                    }
                    return storylineBlock(false);
                  })()
                ) : null}
              </View>

              {/* Top bar - declared last so it paints ON TOP of storyline */}
              <View style={[styles.topSection]} pointerEvents="box-none">
                <View style={styles.topLeft}>
                  {shouldShowAudioPlayer ? (
                    <AudioPlayer
                      ref={refPlayer}
                      key={
                        (bookPageList
                          ? bookPageList[currPgIndex].PageName
                          : "COVERFRONT") +
                        "-" +
                        (recordFromName ? recordFromName.trim() : "") +
                        "-" +
                        (recordToName ? recordToName.trim() : "")
                      }
                      fileName={
                        bookPageList
                          ? bookPageList[currPgIndex].PageName
                          : "COVERFRONT"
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
                      isAutoPlay={
                        shouldAutoPlay &&
                        mode === "Listen" &&
                        !isNavigatingAwayRef.current
                      }
                    />
                  ) : null}
                </View>

                {/* Right: Info Button + Requestor Avatar */}
                <View
                  style={styles.topRight}
                  ref={infoIconRef}
                  onLayout={(e) => {
                    const { y, height, x, width } = e.nativeEvent.layout;
                    setInfoPosition({ top: y + height + 5, right: 20, left: 20 });
                  }}
                >
                  {mode &&
                    mode == "Record" &&
                    bookPageList[currPgIndex].PageName !== "COVERBACK" ? (
                    <TouchableOpacity
                      style={styles.infoCircle}
                      onPress={() => {
                        setShowInfo(true);
                      }}
                    >
                      <Image source={icons.info_icon} style={styles.infoIcon} />
                    </TouchableOpacity>
                  ) : null}

                  {mode &&
                    mode !== "READ" &&
                    currentImage != bookLocalPath + "/BG.jpg" ? (
                    <Image
                      source={getRequestorAvatarSource()}
                      style={styles.requestorAvatar}
                      resizeMode="cover"
                    />
                  ) : null}
                </View>
              </View>
            </View>

          </View>
        </ImageBackground>

        {/* Full-screen Overlay Pages - these stay absolute positioned */}
        {/* BG Page - pointerEvents="none" as it's non-interactive */}
        {mode != "READ" && bookPageList[currPgIndex].PageName == "BG" ? (
          <View style={styles.overlayPage} pointerEvents="none">
            <BookViewStartPage
              createdForAvatar={createdForAvatar}
              childItem={childItem}
              reqItem={reqItem}
              mode={mode}
              defRecAvatar={defRecAvatar}
            />
          </View>
        ) : null}

        {/* THE END Page - pointerEvents="box-none" allows touches to pass through to BookView controls */}
        {bookPageList[currPgIndex].PageName == "PROMO" ? (
          <View style={styles.overlayPage} pointerEvents="box-none">
            <BookViewEndPage
              mode={mode}
              bookItem={bookItem}
              childItem={childItem}
              childView={childView}
              adminView={adminView}
            />
          </View>
        ) : null}

        {/* RESUME-UPLOAD Page - pointerEvents="box-none" allows touches to pass through to BookView controls */}
        {mode == "Record" &&
          bookPageList[currPgIndex].PageName == "COVERBACK" ? (
          <View style={styles.overlayPage} pointerEvents="box-none">
            <BookViewUploadPage
              bookItem={bookItem}
              reqItem={reqItem}
              bookPageList={bookPageList}
              OnRestart={OnRestart}
              childList={childList}
              childItem={childItem}
              currFamilyId={currFamilyId}
              familyId={familyId}
              onNext={() => onSwipe("SWIPE_LEFT")}
            />
          </View>
        ) : null}

        {/* Red Action Button - rendered above overlay pages so FAB icons stay on top (e.g. on BookViewStartPage) */}
        <View style={styles.actionButtonFloatingLayer} pointerEvents="box-none">
          <View style={styles.actionButtonContainer} pointerEvents="box-none">
            <ActionButton
              buttonColor="rgba(231,76,60,1)"
              position="right"
              size={ICON_SIZES.actionButtonSize}
              itemSize={ICON_SIZES.actionButtonItemSize}
              radius={ICON_SIZES.actionButtonRadius}
              style={styles.actionButton}
            >
              <ActionButton.Item
                buttonColor="rgba(255, 255, 255, 1)"
                title="Hide"
                onPress={() => hideStoryLine()}
              >
                <Image
                  source={showText ? icons.hide_icon : icons.show_icon}
                  style={styles.actionButtonIcon}
                />
              </ActionButton.Item>

              <ActionButton.Item
                buttonColor="rgba(255, 255, 255, 1)"
                title="StartOver"
                onPress={() => OnRestart()}
              >
                <Image source={icons.restart} style={styles.actionButtonIcon} />
              </ActionButton.Item>

              <ActionButton.Item
                buttonColor="rgba(255, 255, 255, 1)"
                title="Exit"
                onPress={() => {
                  if (refPlayer && refPlayer.current) {
                    refPlayer.current.audioRecorderPlayer.stopPlayer();
                  }

                  if (childView === true) {
                    navigation.navigate("ChildsView", {
                      childDetails: childItem,
                    });
                  } else {
                    Orientation.unlockAllOrientations();
                    addOnRoyaltyData("exit_book");
                    navigation.navigate(loggedUser ? "HomeScreen" : "UserType");
                  }
                }}
              >
                <Image
                  source={icons.home2}
                  style={styles.actionButtonIconSmall}
                />
              </ActionButton.Item>
            </ActionButton>
          </View>
        </View>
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
            const nextPageName = bookPageList[currPgIndex + 1]?.PageName;
            // Track visited pages + count ONLY for book pages: P1, P2, P3, ...
            if (isBookPageName(nextPageName)) {
              visitedPageCountRef.current += 1;
              const normalizedName = String(nextPageName).trim().toUpperCase();
              if (!visitedPageNamesRef.current.includes(normalizedName)) {
                visitedPageNamesRef.current.push(normalizedName);
              }
            }

            // Normalize text uniformly before setting
            const nextPageText = bookPageList[currPgIndex + 1].BookText
              ? normalizeText(bookPageList[currPgIndex + 1].BookText)
              : "";
            setShowStoryLineView(nextPageText);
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
                ".jpg",
              );
            }
            //AudioPlayer.
            //  setCurrentImage(imageURL + bookPageList[currPgIndex + 1].PageImage);
            //  var nextPageText= bookPageList[currPgIndex + 1].BookText
            if (bookPageList[currPgIndex + 1].BookText) {
              // Normalize text uniformly before setting
              const normalizedText = normalizeText(
                bookPageList[currPgIndex + 1].BookText,
              );
              setCurrPgText(normalizedText);
            } else {
              setCurrPgText("");
            }
            setCurrPgIndex(currPgIndex + 1);

            // Enable autoplay for next page in Listen mode
            if (mode === "Listen") {
              setShouldAutoPlay(true);
            }
          } else if (currPgIndex == pageCount - 1) {
            // Mark as navigating away FIRST (synchronous) to prevent AudioPlayer from restarting
            isNavigatingAwayRef.current = true;
            // Disable autoplay immediately
            setShouldAutoPlay(false);

            // Stop any playing audio before navigating to the last screen
            if (refPlayer && refPlayer.current) {
              console.log(
                "Stopping audio before navigating to the last screen",
              );
              refPlayer.current.onStopRecord();
              refPlayer.current.onStopPlay();
              refPlayer.current.audioRecorderPlayer.stopPlayer();
            }

            setShowStoryLineView(true);
            if (loggedUser && loggedUser.token) {
              // Normalize text uniformly before setting
              setCurrPgText(normalizeText("Book Finished. Start over."));
              // setMusicState(musicState.pause());
              setMusicImage(icons.music_icon);
              if (childMode || childView) {
                addOnRoyaltyData("navigate_last_screen_child");
                navigation.navigate("ChildBookViewLastScreen", {
                  mode: mode,
                  book: bookItem,
                  familyName: familyName,
                  familyId: familyId,
                  similarBooksList: similarBooksList,
                  childItem: childItem,
                  childView: childView,
                  childMode: childMode,
                  mode: mode,
                });
              } else {
                addOnRoyaltyData("navigate_last_screen_parent");
                navigation.navigate("BookViewLastScreen", {
                  mode: mode,
                  book: bookItem,
                  familyName: familyName,
                  childList: childList,
                  currFamilyId: currFamilyId,
                  familyId: familyId,
                  similarBooksList: similarBooksList,
                  showPurchaseModal: navShowPurchaseModal,
                  showGiftModal: navShowGiftModal,
                });
              }
            } else {
              // setMusicState(musicState.pause());
              setMusicImage(icons.music_icon);
              // setCurrPgText("Kindly Login & Subscribe To Enjoy The Book");
              // Normalize text uniformly before setting
              setCurrPgText(
                normalizeText(
                  "Register for Storytime Owls for your little readers to enjoy stories narrated by your family and friends. Free trial books are available. An extended library is available for subscribers.",
                ),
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
            // Normalize text uniformly before setting
            const prevPageText = bookPageList[currPgIndex - 1].BookText
              ? normalizeText(bookPageList[currPgIndex - 1].BookText)
              : "";
            setShowStoryLineView(prevPageText);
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
                ".jpg",
              );
            }
            // setCurrentImage(imageURL + bookPageList[currPgIndex - 1].PageImage);
            // Normalize text uniformly before setting
            const normalizedText = normalizeText(
              bookPageList[currPgIndex - 1].BookText,
            );
            setCurrPgText(normalizedText);
            setCurrPgIndex(currPgIndex - 1);
          } else if (currPgIndex == 0) {
            // Normalize text uniformly before setting
            setCurrPgText(normalizeText("Swipe Left to see next page"));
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
        "#e33843",
      );
    }
  }
};

// Determine if device is tablet for responsive sizing
const IS_TABLET = isTablet();

/**
 * Returns Android navigation bar insets (px) from actual system dimensions.
 * - screen = full display; window = app window (excludes nav bar when visible).
 * - Nav bar at bottom (portrait, or tablet landscape): heightDiff = bar height.
 * - Nav bar on right (mobile landscape left): widthDiff = bar width.
 * Use for paddingRight / marginRight / right and paddingBottom / marginBottom / bottom
 * so content is not covered by the nav bar.
 */
function getAndroidNavigationBarInsets() {
  if (Platform.OS !== "android") {
    return {
      bottom: 0,
      right: 0,
      left: 0,
    };
  }

  const window = Dimensions.get("window");
  const screen = Dimensions.get("screen");

  const heightDiff = screen.height - window.height;
  const widthDiff = screen.width - window.width;

  const insets = {
    bottom: heightDiff > 0 ? heightDiff : 0,
    right: widthDiff > 0 ? widthDiff : 0,
    left: 0,
  };

  console.log("[BookView] Android nav bar insets:", {
    ...insets,
    _debug: {
      screen: { w: screen.width, h: screen.height },
      window: { w: window.width, h: window.height },
      heightDiff,
      widthDiff,
    },
  });
  return insets;
}

// Icon sizes - Mobile vs Tablet
const ICON_SIZES = {
  // Navigation icons
  navButton: IS_TABLET ? 70 : 50,
  navButtonMax: IS_TABLET ? 85 : 60,
  navigationIcon: IS_TABLET ? 36 : 24,

  // Info circle & Avatar (avatar keeps 80/56; info button uses smaller size below)
  infoCircle: IS_TABLET ? 90 : 65,
  infoCircleMax: IS_TABLET ? 90 : 65,
  requestorAvatar: IS_TABLET ? 80 : 56,
  // Info button only: 44 (mobile) / 66 (tablet)
  infoButtonSize: IS_TABLET ? 66 : 40,
  infoButtonSizeMax: IS_TABLET ? 66 : 40,

  // Action button - CORRECT PROPS from react-native-circular-action-menu
  // `size` = main button size (default: 63)
  // `itemSize` = action item button size (default: 36)
  // `radius` = distance from center when expanded (default: 100)
  actionButtonSize: IS_TABLET ? 80 : 56, // Main FAB button size
  actionButtonItemSize: IS_TABLET ? 50 : 36, // Action item buttons size
  actionButtonRadius: IS_TABLET ? 120 : 80, // Spread distance when expanded

  // Action button icons
  actionIcon: IS_TABLET ? 35 : 25,
  actionIconMax: IS_TABLET ? 45 : 30,
  actionIconSmall: IS_TABLET ? 30 : 20,
  actionIconSmallMax: IS_TABLET ? 38 : 25,

  // Audio player container
  audioPlayerMinWidth: IS_TABLET ? 90 : 60,
  audioPlayerMinHeight: IS_TABLET ? 90 : 60,
};

// Calculate actual nav button size for proper vertical centering
// Takes the smaller of (scaled size) or (max size) to match the maxWidth/maxHeight constraint
const NAV_BUTTON_ACTUAL_SIZE = Math.min(
  ICON_SIZES.navButton * em,
  ICON_SIZES.navButtonMax,
);
const NAV_BUTTON_TRANSLATE_Y = -(NAV_BUTTON_ACTUAL_SIZE / 2);

// Right inset so avatar and red action button share the same vertical line.
// Android: never negative (when nav bar is at bottom, .right is 0; was -10 and hid the FAB).
const RIGHT_INSET_FOR_ALIGNMENT =
  Platform.OS === "android"
    ? IS_TABLET
      ? 20
      : Math.max(70, getAndroidNavigationBarInsets().right - 10)
    : Platform.OS === "ios"
      ? IS_TABLET
        ? 15
        : 12
      : 10;

// Pull avatar (topRight) right so its right edge matches the red action button.
// Set to 0 if ImageBackground has no marginRight on Android.
const AVATAR_RIGHT_OFFSET_TO_MATCH_FAB = Platform.OS === "android" ? 10 : 0;

const MIN_FAB_BOTTOM_INSET = 14;

const BOTTOM_INSET_FOR_ACTION_BUTTON =
  Platform.OS === "android"
    ? IS_TABLET
      ? 80
      : 14
    : Platform.OS === "ios"
    ? IS_TABLET
      ? 10
      : 30
    : 14;

// Reserved width on the right so bottom-left storyline never overlaps the red Action button (Option A).
const FAB_RESERVED_WIDTH =
  RIGHT_INSET_FOR_ALIGNMENT + ICON_SIZES.actionButtonSize + 16;

const styles = StyleSheet.create({
  // ============================================
  // MAIN CONTAINER
  // ============================================
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },

  // ============================================
  // IMAGE BACKGROUND - Wraps all content with flex
  // ============================================
  imageBackground: {
    flex: 1,
    width: "100%",
    height: "100%",
    ...Platform.select({
      ios: { zIndex: 600 },
      android: { elevation: 600 },
    }),
  },

  // Style for the background image itself
  imageBackgroundImage: {
    resizeMode: "stretch",
  },

  // ============================================
  // CONTENT LAYER - Pure Flexbox (column layout)
  // ============================================
  contentLayer: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
    ...Platform.select({
      ios: { zIndex: 600 },
      android: { elevation: 600 },
    }),
  },

  // ============================================
  // MAIN SECTION: single section containing top bar row + content area (storyline)
  // ============================================
  // CRITICAL (iOS): mainSection zIndex must be > fullScreenGestureRecognizer (100)
  // so touches reach topSection (mic, info) and contentArea. Otherwise the gesture layer intercepts all taps.
  mainSection: {
    flex: 1,
    flexDirection: "column",
    position: "relative",
    ...Platform.select({
      ios: { zIndex: 150 },
      android: { elevation: 150 },
    }),
  },

  // ============================================
  // TOP BAR ROW: Audio Player + Info/Avatar (inside mainSection)
  // ============================================
  // Absolute at top so it sits over contentArea; second in tree + high z-index so it always paints ON TOP of storyline.
  topSection: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingLeft: 10,
    paddingRight: RIGHT_INSET_FOR_ALIGNMENT,
    paddingTop: Platform.OS === "android" ? 16 : 8,
    ...Platform.select({
      ios: { zIndex: 500 }, // Well above contentArea so icons always on top of storyline
      android: { elevation: 200 },
    }),
  },

  topLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    minWidth: ICON_SIZES.audioPlayerMinWidth * em,
    minHeight: ICON_SIZES.audioPlayerMinHeight * em,
    ...Platform.select({
      ios: { zIndex: 1 }, // Establish stacking so AudioPlayer buttons receive touches
      android: {},
    }),
  },

  // Avatar (and info) align to same right edge as red action button.
  topRight: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginRight: -AVATAR_RIGHT_OFFSET_TO_MATCH_FAB,
    ...Platform.select({
      ios: { zIndex: 1 }, // Ensure info icon is in same stacking context
      android: {},
    }),
  },

  // ============================================
  // MIDDLE SECTION: Gesture Area (flex fills available space)
  // ============================================
  middleSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  // Center content - Gesture area
  centerContent: {
    flex: 1,
    alignSelf: "stretch",
  },

  // Full-screen gesture recognizer - covers entire screen
  // Positioned absolutely to cover all sections (top, middle, bottom)
  // z-index matches button containers (100) but buttons themselves have z-index 1000
  // react-native-swipe-gestures only responds to swipe gestures, not taps, so buttons work fine
  fullScreenGestureRecognizer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    // z-index at 100 (same as button containers) - buttons have z-index 1000 so they're still clickable
    // The library only triggers on swipe gestures, not taps, allowing buttons to work normally
    ...Platform.select({
      ios: { zIndex: 100 },
      android: { elevation: 100 },
    }),
  },

  // Legacy gesture recognizer style (kept for reference, not used)
  gestureRecognizer: {
    flex: 1,
  },

  // ============================================
  // FIXED NAVIGATION BUTTONS - Absolute positioned
  // Both buttons use the same calculated translateY to ensure they're
  // perfectly aligned on the same horizontal level
  // ============================================
  leftNavButtonFixed: {
    position: "absolute",
    left: "3%",
    top: "50%",
    transform: [{ translateY: NAV_BUTTON_TRANSLATE_Y }],
    alignItems: "center",
    justifyContent: "center",
    // No z-index needed: nav buttons are declared first inside mainSection so
    // the storyline (declared later) paints on top. Storyline has pointerEvents="none"
    // so touches still reach nav buttons through the storyline layer.
  },

  rightNavButtonFixed: {
    position: "absolute",
    right: Platform.OS === "android" ? (IS_TABLET ? 65 : 55) : "3%",
    top: "50%",
    transform: [{ translateY: NAV_BUTTON_TRANSLATE_Y }],
    alignItems: "center",
    justifyContent: "center",
    // No z-index needed: see leftNavButtonFixed comment above.
  },

  navButton: {
    width: ICON_SIZES.navButton * em,
    height: ICON_SIZES.navButton * em,
    maxWidth: ICON_SIZES.navButtonMax,
    maxHeight: ICON_SIZES.navButtonMax,
    borderRadius: 99,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(102, 103, 104, 0.2)",
  },

  navigationIcon: {
    width: ICON_SIZES.navigationIcon,
    height: ICON_SIZES.navigationIcon,
    resizeMode: "contain",
  },

  // ============================================
  // CONTENT AREA: storyline only (inside mainSection); lower z-index so it stays behind top bar icons
  // ============================================
  contentArea: {
    flex: 1,
    position: "relative",
    ...Platform.select({
      ios: { zIndex: 0 }, // Paints first (back); topSection (500) paints on top
      android: { elevation: 0 },
    }),
  },

  // Option A (bottom-left only): flex row so storyline stays left of FAB
  storyLineBottomLeftRow: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
  },
  storyLineLeftZone: {
    flex: 1,
    position: "relative",
  },
  storyLineFabSpacer: {
    width: FAB_RESERVED_WIDTH,
  },

  // Base Story Line Container - positioned absolutely
  storyLineContainer: {
    position: "absolute",
    // Lower z-index than navigation buttons (navButton has zIndex: 1000)
    // This ensures navigation buttons are always clickable even when storyline overlaps
    ...Platform.select({
      ios: { zIndex: 50 },
      android: { elevation: 50 },
    }),
  },

  // Position-specific styles for storyline
  storyLineTopLeft: {
    top: Platform.OS === "android" ? 8 : 8,
    left: Platform.OS === "android" ? 20 : 10,
    alignItems: "flex-start",
    justifyContent: "flex-start",
  },

  storyLineTopRight: {
    top: Platform.OS === "android" ? 40 : 40,
    right:
      Platform.OS === "android"
        ? IS_TABLET
          ? 60
          : 75
        : Platform.OS === "ios"
          ? IS_TABLET
            ? 70
            : 30
          : 10,
    alignItems: "flex-end",
    justifyContent: "flex-start",
  },

  storyLineBottomLeft: {
    bottom: Platform.OS === "android" ? (IS_TABLET ? 70 : 8) : 8,
    left: Platform.OS === "android" ? 20 : 10,
    alignItems: "flex-start",
    justifyContent: "flex-end",
  },

  storyLineBottomRight: {
    bottom: Platform.OS === "android" ? (IS_TABLET ? 55 : 8) : 8,
    right:
      Platform.OS === "android"
        ? IS_TABLET
          ? 20
          : 55
        : Platform.OS === "ios"
          ? IS_TABLET
            ? 15
            : 12
          : 10,
    alignItems: "flex-end",
    justifyContent: "flex-end",
  },

  // Story Line Row - bottom left aligned, grows upward
  storyLineRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    // Lower z-index than navigation buttons
    ...Platform.select({
      ios: { zIndex: 50 },
      android: { elevation: 50 },
    }),
  },

  // Story line text container
  storyLineTextContainer: {
    alignItems: "flex-start",
    justifyContent: "flex-end",
    // No z-index - inherits from parent (50), lower than navigation buttons (1000)
  },

  // Action Button Container - fixed position bottom-right; right matches RIGHT_INSET_FOR_ALIGNMENT
  actionButtonContainer: {
    position: "absolute",
    bottom: BOTTOM_INSET_FOR_ACTION_BUTTON,
    right: RIGHT_INSET_FOR_ALIGNMENT,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    ...Platform.select({
      ios: { zIndex: 60000 },
      android: { elevation: 60000 },
    }),
  },

  actionButton: {
    ...Platform.select({
      ios: { zIndex: 60000 },
      android: { elevation: 60000 },
    }),
  },

  actionButtonIcon: {
    width: ICON_SIZES.actionIcon * em,
    height: ICON_SIZES.actionIcon * em,
    maxWidth: ICON_SIZES.actionIconMax,
    maxHeight: ICON_SIZES.actionIconMax,
  },

  actionButtonIconSmall: {
    width: ICON_SIZES.actionIconSmall * em,
    height: ICON_SIZES.actionIconSmall * em,
    maxWidth: ICON_SIZES.actionIconSmallMax,
    maxHeight: ICON_SIZES.actionIconSmallMax,
  },

  // ============================================
  // INFO BUTTON & AVATAR
  // ============================================
  infoCircle: {
    width: ICON_SIZES.infoButtonSize,
    height: ICON_SIZES.infoButtonSize,
    maxWidth: ICON_SIZES.infoButtonSizeMax,
    maxHeight: ICON_SIZES.infoButtonSizeMax,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: IS_TABLET ? 18 : 15,
    ...Platform.select({
      ios: { zIndex: 10 }, // Above avatar so info button is reliably tappable
      android: {},
    }),
  },

  infoIcon: {
    width: ICON_SIZES.infoButtonSize * em,
    height: ICON_SIZES.infoButtonSize * em,
    maxWidth: ICON_SIZES.infoButtonSizeMax,
    maxHeight: ICON_SIZES.infoButtonSizeMax,
    tintColor: COLORS.lightBlue,
    borderRadius: 99,
  },

  requestorAvatar: {
    width: ICON_SIZES.infoCircle * em,
    height: ICON_SIZES.infoCircle * em,
    maxWidth: ICON_SIZES.infoCircleMax,
    maxHeight: ICON_SIZES.infoCircleMax,
    borderRadius: 99,
  },

  // ============================================
  // OVERLAY PAGES (BG, Promo, Upload) - Must stay absolute, above all UI
  // ============================================
  overlayPage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    ...Platform.select({
      ios: { zIndex: 700 }, // Must be higher than ImageBackground's zIndex (600)
      android: { elevation: 700 },
    }),
  },

  // Action button rendered above overlay pages so FAB + sub-icons stay on top (e.g. on BookViewStartPage)
  actionButtonFloatingLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    ...Platform.select({
      ios: { zIndex: 800 }, // Above overlayPage (700) so FAB is always visible and tappable
      android: { elevation: 800 },
    }),
  },

  // ============================================
  // UTILITY STYLES
  // ============================================
  lineDivider: {
    width: 1,
    paddingVertical: 5,
    height: 120 * hm,
  },

  lineDividerInner: {
    flex: 1,
    borderLeftColor: COLORS.lightGray2,
    borderLeftWidth: 1,
  },
});

export default BookView;
