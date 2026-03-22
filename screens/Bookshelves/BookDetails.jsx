import React, { useEffect, useState, useCallback } from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  Image,
  Platform,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { isTablet } from "../../utils/responsive";
import { COLORS, icons } from "../../constants";
import RNFS from "react-native-fs";
import BookDetailsHeader from "./components/BookDetailsHeader";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import SimilarBooklist from "./components/SimilarBooklist";
import coreService from "../../services/coreService";
import config from "../../config.json";
import common from "../../services/common";
import { unzip } from "react-native-zip-archive";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import {
  download,
  completeHandler,
  directories,
} from "@kesha-antonov/react-native-background-downloader";
import DownloadModal from "./components/DownloadModal";
import DownloadProgressModal from "./components/DownloadProgressModal";
import Header from "../../components/CommonHeader";
import GiftSubscriptionModal from "../../components/GiftSubscriptionModal/GiftSubscriptionModal";
import PurchaseSubscriptionModal from "./components/PurchaseSubscriptionModal";
import {
  hideGlobalLoader,
  showGlobalLoader,
} from "../../components/GlobalLoader";

const BookDetails = () => {
  const [bookPageList, setBookPages] = useState([]);
  const [similarBooksList, setSimilarBooksList] = useState([]);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();
  const route = useRoute();
  // Accept new params for modal logic
  const {
    book: navBook,
    showPurchaseModal: navShowPurchaseModal,
    showGiftModal: navShowGiftModal,
    selectedBook: navSelectedBook,
    selectedSubscription: navSelectedSubscription,
    subscriptionData: navSubscriptionData,
    giftCode: navGiftCode,
    bookStatus: bookStatus,
    bookList: bookList,
    familyId: familyId,
    currFamilyId: currFamilyId,
    familyName: familyName,
    navKey,
    rs_recordFromName: rs_recordFromName,
    rs_recordToName: rs_recordToName,
    rs_reqItem: rs_reqItem,
    rs_childList: rs_childList,
    rs_currFamilyId: rs_currFamilyId,
    rs_similarBooksList: rs_similarBooksList,
    rs_mode: rs_mode,
    rs_childDetails: rs_childDetails,
    childView: childView,
    adminView: adminView,
  } = route.params || {};
  // Use book from params or fallback to selectedBook
  const book = navBook || navSelectedBook;
  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";
  // Use state for modal visibility, initialized from params
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadParams, setDownloadParams] = useState(null);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [downloadPercent, setDownloadPercent] = useState(0);
  // New: modal state for purchase/gift
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  // New: subscription state for purchase modal
  const [selectedSubscription, setSelectedSubscription] = useState(
    navSelectedSubscription || null
  );
  const [subscriptionData, setSubscriptionData] = useState(
    navSubscriptionData || []
  );
  const [giftCode, setGiftCode] = useState(navGiftCode || "");
  const [childData, setChildData] = useState([]);

  // Track the book ID to prevent unnecessary re-fetches
  const bookId = book?.BookID;

  useEffect(() => {
    const initData = async () => {
      try {
        await Promise.all([fetchData(), fetchSimilarBooks()]);
      } catch (error) {
        console.log("🚀 ~ useEffect init error:", error);
      }
    };
    if (bookId) {
      initData();
    }
  }, [bookId]); // Use bookId instead of book object to avoid reference issues

  // Refresh data when screen regains focus (e.g., navigating back)
  useFocusEffect(
    useCallback(() => {
      const refreshData = async () => {
        try {
          // Only refresh if we have a valid book
          if (bookId) {
            await Promise.all([fetchData(), fetchSimilarBooks()]);
          }
        } catch (error) {
          console.log("🚀 ~ useFocusEffect refresh error:", error);
        }
      };
      refreshData();
    }, [bookId])
  );

  const fetchData = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      if (fCMemberItem?.data && Array.isArray(fCMemberItem.data)) {
        const _childData = fCMemberItem.data.filter(
          (_child) => _child.FamilyID === familyId
        );
        setChildData(_childData);
      }
    } catch (error) {
      console.log("🚀 ~ fetchData ~ error:", error);
    }
  };

  const fetchSimilarBooks = async () => {
    try {
      const res = await coreService.getAllBooks();
      // console.log("🚀 ~ fetchSimilarBooks ~ res:", res);
      if (!res || !Array.isArray(res)) {
        console.log("fetchSimilarBooks: getAllBooks returned invalid data");
        setSimilarBooksList([]); // Explicitly set empty array on failure
        return;
      }

      const relatedBooks = res.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );

      // Set book pages if found
      const matchingBook = res.find((item) => book?.Name === item.Name);
      if (matchingBook && book?.DemoPageID) {
        setBookPages(
          book.DemoPageID.split(",").map((element) => element.trim())
        );
      }

      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      if (!userData?.token || !userDetails?.UserID) {
        console.log("fetchSimilarBooks: User not logged in");
        setSimilarBooksList([]); // Explicitly set empty array
        return;
      }

      const familyList = await coreService.getFamilyList(
        userData.token,
        userDetails.UserID
      );

      if (!familyList?.data || !Array.isArray(familyList.data)) {
        console.log("fetchSimilarBooks: getFamilyList returned invalid data");
        setSimilarBooksList([]); // Explicitly set empty array
        return;
      }

      const familyIds = familyList.data.map((_f) => _f.FamilyID);
      const bookshelfRes = await coreService.getFamilyBookshelfSubs(
        familyIds,
        userData.token
      );

      if (!bookshelfRes?.data || !Array.isArray(bookshelfRes.data)) {
        console.log(
          "fetchSimilarBooks: getFamilyBookshelfSubs returned invalid data"
        );
        setSimilarBooksList([]); // Explicitly set empty array
        return;
      }

      const filteredBooks = bookshelfRes.data.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );
      setSimilarBooksList(filteredBooks);
    } catch (error) {
      console.log("🚀 ~ fetchSimilarBooks ~ error:", error);
      setSimilarBooksList([]); // Reset on error to avoid stale data
    }
  };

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

  const onBack = () => {
    navigation.goBack();
  };

  const onHome = () => {
    //navigation.navigate("HomeScreen");
    navigation.navigate(Strings.HomePageScreenName);
  };

  const readBook = async () => {
    try {
      const user = await common.getAsyncVal("LoggedUser");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
      const familyIDs = connFamilyInfo.map((family) => family.FamilyID);
      const res = await coreService.getRecordedBooksForChild(
        familyIDs,
        loggedUserData.UserID,
        user.token
      );
      const filteredRecReq = res.data.filter(
        (obj) => obj.FamilyID == loggedUserData.FamilyID
      );
      const deviceResln = await common.getAsyncVal("RESOLUTION");

      const bookPath =
        appBookPath + book.ImagePath + "/" + book.Name + "/" + deviceResln;
      // Construct the local book path
      // const deviceResln = await common.getAsyncVal("RESOLUTION");
      // let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      // let bookLocalPath =
      //   RNBackgroundDownloader.directories.documents + bookDir + deviceResln;
      // console.log("bookLocalPath", bookDir);
      // Check if the book directory exists
      const exists = await RNFS.exists(bookPath);
      if (exists) {
        console.log("🚀 ~ readBook ~ bookStatus:", bookStatus);
        // Check if the directory has enough pages (files)
        // Book is present locally, navigate to BookContent
        if (bookStatus && bookStatus === "LOCKED") {
          navigation.navigate("BookView", {
            bookItem: book,
            bookPages: bookPageList,
            childItem: null,
            recordFromName: "Sender",
            recordToName: "Receiver",
            recFlag: false,
            mode: "READ",
            isPurchased: false,
            familyID: loggedUserData.familyID,
            reqDetail: null,
            reqItem: null,
            bookshelfData: filteredRecReq[0],
            parentScreen: "Bookshelf",
            showDemoOnly: true,
            defRecAvatar: null,
            familyName: familyName,
            childList: childData,
            currFamilyId: currFamilyId,
            familyId: familyId,
            similarBooksList: similarBooksList,
            showPurchaseModal: navShowPurchaseModal,
            showGiftModal: navShowGiftModal,
          });
          return;
        } else {
          const files = await RNFS.readDir(bookPath + "/");
          if (files.length > 8) {
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: bookPageList,
              childItem: null,
              recordFromName: "",
              recordToName: "",
              recFlag: false,
              mode: "READ",
              isPurchased: true,
              familyID: loggedUserData.familyID,
              reqDetail: null,
              reqItem: null,
              bookshelfData: null, // You may want to fetch this if needed
              parentScreen: "Bookshelf",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: familyName,
              childList: childData,
              currFamilyId: currFamilyId,
              familyId: familyId,
              similarBooksList: similarBooksList,
            });
          }
          return;
        }
      } else {
        if (filteredRecReq.length > 0) {
          // If not present locally, show download modal
          setDownloadParams({ user, filteredRecReq });
          setShowDownloadModal(true);
        }
      }
    } catch (error) {
      console.log("🚀 ~ readBook ~ error:", error);
    }
  };

  // Reusable function to check if book is downloaded
  const isBookDownloaded = async () => {
    const deviceResln = await common.getAsyncVal("RESOLUTION");
    // let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
    // let bookLocalPath =
    //   RNBackgroundDownloader.directories.documents + bookDir + deviceResln;
    var bookPath =
      appBookPath + book.ImagePath + "/" + book.Name + "/" + deviceResln;
    console.log("bookPath:", bookPath);
    const exists = await RNFS.exists(bookPath);
    if (exists) {
      return true;
    }
    return false;
  };

  // Generalized handler for listen/record/read
  const handleBookAction = async (action) => {
    console.log("action:", action);

    // Not downloaded: show download modal
    const user = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
    const familyIDs = connFamilyInfo.map((family) => family.FamilyID);
    const res = await coreService.getRecordedBooksForChild(
      familyIDs,
      loggedUserData.UserID,
      user.token
    );
    const filteredRecReq = res.data.filter(
      (obj) => obj.FamilyID == loggedUserData.FamilyID
    );

    // // setMode(action.toUpperCase());
    const downloaded = await isBookDownloaded();
    console.log("downloaded:", downloaded);

    if (downloaded) {
      if (familyId && currFamilyId) {
        if (action === "listen") {
          console.log("redirecting to listen page");

          navigation.navigate("ListenBookScreen", {
            book: book,
            familyId: familyId,
            currFamilyId: currFamilyId,
          });
        } else if (action === "record") {
          console.log("redirecting to book view");
          if (rs_recordFromName && rs_recordToName) {
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: bookPageList,
              childItem: null,
              recordFromName: rs_recordFromName,
              recordToName: rs_recordToName,
              recFlag: true,
              mode: "Record",
              isPurchased: true,
              familyID: loggedUserData.familyID,
              reqItem: rs_reqItem,
              bookshelfData: null,
              parentScreen: "Bookshelf",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: familyName,
              childList: rs_childList,
              currFamilyId: rs_currFamilyId,
              familyId: familyId,
              similarBooksList: rs_similarBooksList,
            });
          } else {
            console.log("redirecting to record page");
            navigation.navigate("RecordingBookScreen", {
              familyName: familyName,
              childList: childData,
              familyId: familyId,
              currFamilyId: currFamilyId,
              book: book,
            });
          }
        } else {
          console.log("redirecting to book view");
          // fallback for read
          await readBook();
        }
      }
    } else {
      console.log("redirecting to download modal");
      // if(filteredRecReq.length > 0){
      setDownloadParams({ user, filteredRecReq, action });
      setShowDownloadModal(true);
      // }
    }
  };

  // Modified downloadBook to accept action and print after download
  const downloadBook = async (
    userData,
    isPurchased,
    filteredRecReq,
    action
  ) => {
    const filterItem = filteredRecReq.filter((o) => o.BookID === book.BookID);
    const deviceResln = await common.getAsyncVal("RESOLUTION");
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
    let bookLocalPath =
      RNBackgroundDownloader.directories.documents + bookDir + deviceResln;
    var bundleURL = config.rapidServerPath;
    bundleURL +=
      userData && userData.token && isPurchased
        ? config.GetAllPages
        : config.GetPreviewPages;

    bundleURL +=
      bookDir.split(" ").join("%20").split("'").join("%27") + deviceResln;
    if (userData && userData.token && isPurchased) {
      bundleURL = bundleURL.split("all//").join("all/");
    } else {
      bundleURL = bundleURL.split("preview//").join("preview/");
    }
    console.log("URL OF ZIP - " + bundleURL);
    console.log("bookLocalPath-- ", bookLocalPath);
    //setShowProgressModal(true);
    showGlobalLoader({ width: 200, fps: 18 });
    // setDownloadPercent(0);
    let task = RNBackgroundDownloader.download({
      id: book.BookID.toString(),
      url: bundleURL,
      headers: {
        Apikey: "XYZ",
        Authorization: loggedUser ? loggedUser.token : "",
      },
      destination: bookLocalPath + ".zip",
    })
      .begin((expectedBytes) => {
        // console.log(`Going to download ${expectedBytes} bytes!`);
      })
      .progress((data) => {
        // if (
        //   typeof data === "object" &&
        //   data.bytesDownloaded &&
        //   data.bytesTotal
        // ) {
        //   const percent = Math.floor(
        //     (data.bytesDownloaded / data.bytesTotal) * 100
        //   );
        //   setDownloadPercent(percent);
        // } else if (typeof data === "number") {
        //   const percent = Math.floor(data * 100);
        //   setDownloadPercent(percent);
        // }
      })
      .done(() => {
        unzip(bookLocalPath + ".zip", bookLocalPath, "UTF-8")
          .then((path) => {
            RNFS.unlink(bookLocalPath + ".zip");
            //setShowProgressModal(false);
            hideGlobalLoader();
            if (action === "listen") {
              if (
                rs_mode === "Listen" &&
                rs_recordFromName &&
                rs_recordToName
              ) {
                navigation.navigate("BookView", {
                  bookItem: book,
                  bookPages: book.DemoPageID
                    ? book.DemoPageID.split(",").map((element) =>
                        element.trim()
                      )
                    : [],
                  childItem: rs_childDetails,
                  recordFromName: rs_recordFromName,
                  recordToName: rs_recordToName,
                  recFlag: true,
                  mode: "Listen",
                  isPurchased: true,
                  familyID: familyId,
                  reqItem: rs_reqItem,
                  bookshelfData: null, // You may want to fetch this if needed
                  parentScreen: "ChildListenScreen",
                  showDemoOnly: false,
                  defRecAvatar: null,
                  familyName: familyName,
                  childList: rs_childList,
                  currFamilyId: currFamilyId,
                  familyId: familyId,
                  similarBooksList: rs_similarBooksList,
                  childView: childView,
                  adminView: adminView,
                });
              } else {
                console.log("redirecting to listen page");
                navigation.navigate("ListenBookScreen", {
                  book: book,
                  familyId: familyId,
                  currFamilyId: currFamilyId,
                });
              }
            } else if (action === "record") {
              if (rs_recordFromName && rs_recordToName) {
                navigation.navigate("BookView", {
                  bookItem: book,
                  bookPages: bookPageList,
                  childItem: null,
                  recordFromName: rs_recordFromName,
                  recordToName: rs_recordToName,
                  recFlag: true,
                  mode: "Record",
                  isPurchased: true,
                  familyID: loggedUserData.familyID,
                  reqItem: rs_reqItem,
                  bookshelfData: null,
                  parentScreen: "Bookshelf",
                  showDemoOnly: false,
                  defRecAvatar: null,
                  familyName: familyName,
                  childList: rs_childList,
                  currFamilyId: rs_currFamilyId,
                  familyId: familyId,
                  similarBooksList: rs_similarBooksList,
                });
              } else {
                console.log("redirecting to record page");
                navigation.navigate("RecordingBookScreen", {
                  familyName: familyName,
                  childList: childData,
                  familyId: familyId,
                  currFamilyId: currFamilyId,
                  book: book,
                });
              }
            } else {
              // fallback for read
              if (bookStatus === "LOCKED") {
                navigation.navigate("BookView", {
                  bookItem: book,
                  bookPages: bookPageList,
                  childItem: null,
                  recordFromName: "Test",
                  recordToName: "Dummy",
                  recFlag: false,
                  mode: "READ",
                  isPurchased: false,
                  familyID: loggedUserData.familyID,
                  reqDetail: null,
                  reqItem: null,
                  bookshelfData: filterItem[0],
                  parentScreen: "Bookshelf",
                  showDemoOnly: true,
                  defRecAvatar: null,
                  familyName: familyName,
                  childList: childData,
                  currFamilyId: currFamilyId,
                  familyId: familyId,
                  similarBooksList: similarBooksList,
                  showPurchaseModal: navShowPurchaseModal,
                  showGiftModal: navShowGiftModal,
                });
              } else {
                navigation.navigate("BookView", {
                  bookItem: book,
                  bookPages: bookPageList,
                  childItem: null,
                  recordFromName: "Test",
                  recordToName: "Dummy",
                  recFlag: false,
                  mode: "READ",
                  isPurchased: true,
                  familyID: loggedUserData.familyID,
                  reqDetail: null,
                  reqItem: null,
                  bookshelfData: filterItem[0],
                  parentScreen: "Bookshelf",
                  showDemoOnly: false,
                  defRecAvatar: null,
                  familyName: familyName,
                  childList: childData,
                  currFamilyId: currFamilyId,
                  familyId: familyId,
                  similarBooksList: similarBooksList,
                });
              }
            }
          })
          .catch((error) => {
            //setShowProgressModal(false);
            hideGlobalLoader();
            console.error(error);
          });
      })
      .error((error) => {
        //setShowProgressModal(false);
        hideGlobalLoader();
        console.log("Download canceled due to error: ", error);
      });
  };

  // Update handleDownloadContinue to pass action
  const handleDownloadContinue = async () => {
    if (downloadParams) {
      await downloadBook(
        downloadParams.user,
        true,
        downloadParams.filteredRecReq,
        downloadParams.action
      );
      setShowDownloadModal(false);
    }
  };
  const handleDownloadCancel = () => {
    setShowDownloadModal(false);
  };

  return (
    <ImageBackground
      source={icons.signup_background}
      resizeMode="cover"
      style={styles.bg_img}
      imageStyle={{
        transform: [{ scale: 1.5 }],
      }}
    >
      <SafeAreaView style={styles.safe_area}>
        <View style={styles.white_overlay} />
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.inner_container}
          enableOnAndroid={true}
          enableAutomaticScroll={true}
          extraScrollHeight={100}
          enableResetScrollToCoords={true}
          keyboardOpeningTime={0}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={
              !isLandscape
                ? !isTablet()
                  ? styles.container
                  : styles.container_tablet
                : !isTablet()
                ? styles.container_landscape
                : styles.container_landscape_tablet
            }
          >
            <Header
              onBack={onBack}
              onCustomRightIconPress={onHome}
              customRightIcon={icons.home2}
              subtitle={book?.Name}
              isSubtitle={true}
            />
            {book && (
              <View style={styles.bookDetailsContainer}>
                <View
                  style={[
                    styles.space_24,
                    isTablet() && styles.space_tablet_top,
                  ]}
                />
                <Image
                  source={
                    book?.ImagePath
                      ? {
                          uri: appBookPath + book.ImagePath + "/COVERFRONT.jpg",
                        }
                      : { uri: appBookPath + "defaultBook.jpg" }
                  }
                  style={[
                    styles.bookImage,
                    { height: isTablet() ? 500 : 196 },
                    isTablet() && styles.bookImage_tablet,
                  ]}
                  resizeMode="cover"
                />
                <View style={styles.bookMetaRow}>
                  <View style={styles.bookMetaCol}>
                    <Text style={styles.bookMetaLabel}>Author</Text>
                    <Text style={styles.bookMetaValue}>{book.Author}</Text>
                  </View>
                  <View style={styles.bookMetaCol2}>
                    <Text style={styles.bookMetaLabel}>Language</Text>
                    <Text style={styles.bookMetaValue}>{book.Language}</Text>
                  </View>
                  <View style={styles.bookMetaCol3}>
                    <Text style={styles.bookMetaLabel}>Pages</Text>
                    <Text style={styles.bookMetaValue}>{book.PageCount}</Text>
                  </View>
                </View>
                <View style={styles.space_5} />
                <Text style={styles.bookMetaLabel}>Description</Text>
                <View style={styles.space_4} />
                <Text style={styles.bookMetaValue}>{book.StoryLine}</Text>
                {similarBooksList.length > 0 && (
                  <>
                    <View style={styles.space_20} />
                    <View>
                      <Text style={styles.bookMetaLabel}>Similar Books</Text>
                      <View style={styles.space_5} />

                      <SimilarBooklist
                        books={similarBooksList}
                        familyId={familyId}
                        familyName={familyName}
                        currFamilyId={currFamilyId}
                      />
                    </View>
                  </>
                )}
                <View style={styles.space_40} />
                <TouchableOpacity
                  style={styles.listenButtonOutline}
                  onPress={async () => {
                    if (navShowPurchaseModal) {
                      setShowPurchaseModal(true);
                    } else if (navShowGiftModal) {
                      setShowGiftModal(true);
                    } else {
                      await handleBookAction("listen");
                    }
                  }}
                >
                  <View style={styles.buttonContent}>
                    {(navShowPurchaseModal || navShowGiftModal) && (
                      <Image
                        source={icons.lock_icon_blue}
                        style={styles.lockIcon}
                      />
                    )}
                    <Text style={styles.listenButtonOutlineText}>Listen</Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.space_12} />
                <View style={styles.listenButtonsRow}>
                  <TouchableOpacity
                    style={styles.readBookButtonOutline}
                    onPress={() => {
                      handleBookAction("read");
                    }}
                  >
                    <Text style={styles.listenButtonOutlineText}>Read</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.listenButtonFilled}
                    onPress={async () => {
                      if (navShowPurchaseModal) {
                        setShowPurchaseModal(true);
                      } else if (navShowGiftModal) {
                        setShowGiftModal(true);
                      } else {
                        await handleBookAction("record");
                      }
                    }}
                  >
                    <View style={styles.buttonContent}>
                      {(navShowPurchaseModal || navShowGiftModal) && (
                        <Image
                          source={icons.book_lock}
                          style={styles.lockIconWhite}
                        />
                      )}
                      <Text style={styles.listenButtonFilledText}>Record</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
      {showDownloadModal && (
        <DownloadModal
          visible={showDownloadModal}
          onContinue={handleDownloadContinue}
          onCancel={handleDownloadCancel}
        />
      )}
      <DownloadProgressModal
        visible={showProgressModal}
        percent={downloadPercent}
      />
      {/* Show purchase modal if needed */}
      {showPurchaseModal && (
        <PurchaseSubscriptionModal
          visible={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
          book={book}
          navigationScreen={"Bookshelves"}
          selectedSubscription={selectedSubscription}
          subscriptionData={subscriptionData}
          giftCode={giftCode}
          handleSetGiftCode={handleSetGiftCode}
          handleSetSubscriptionData={handleSetSubscriptionData}
          handleSetSelectedSubscription={handleSetSelectedSubscription}
        />
      )}
      {/* Show gift modal if needed */}
      {showGiftModal && (
        <GiftSubscriptionModal
          visible={showGiftModal}
          comingFrom={"Bookshelf"}
          onClose={() => setShowGiftModal(false)}
          book={book}
          familyId={familyId}
          selectedFamilyId={familyId}
          navigationScreen={"Bookshelves"}
        />
      )}
    </ImageBackground>
  );
};

export default BookDetails;

const styles = StyleSheet.create({
  bg_img: {
    flex: 1,
    width: "100%",
  },
  safe_area: {
    flex: 1,
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "100%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 32,
    width: "70%",
    // alignItems: "center",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 32,
    // alignItems: "center",
    width: "70%",
    alignSelf: "center",
  },
  space: {
    marginTop: 16,
  },
  space_24: {
    marginTop: 24,
  },
  space_tablet_top: {
    marginTop: 50,
  },
  space_12: {
    marginTop: 12,
  },
  space_5: {
    marginTop: 5,
  },
  space_4: {
    marginTop: 4,
  },
  space_20: {
    marginTop: 20,
  },
  space_30: {
    marginTop: 30,
  },
  space_40: {
    marginTop: 40,
  },

  h_line: {
    height: 1,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.h_d_line,
    width: "100%",
    marginTop: 20,
  },
  text: {
    marginTop: 28,
    fontFamily: typography.fontFamily.bold,
    fontSize: 16,
    color: COLORS.text2,
  },
  bookDetailsContainer: {
    marginBottom: 24,
  },
  bookImage: {
    width: "100%",
    // height: 196,
    borderRadius: 12,
    marginBottom: 12,
  },
  bookImage_tablet: {
    marginTop: 12,
    marginBottom: 16,
  },
  bookTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text2,
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 16,
    color: COLORS.text2,
    marginBottom: 2,
  },
  bookMeta: {
    fontSize: 14,
    color: COLORS.text2,
    marginBottom: 2,
  },
  bookDescription: {
    fontSize: 14,
    color: COLORS.text2,
    marginTop: 8,
    textAlign: "center",
  },
  bookMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
    width: "100%",
    gap: 12,
  },
  bookMetaItem: {
    fontSize: 14,
    color: COLORS.text2,
    marginRight: 8,
  },
  bookMetaValue: {
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.modalTextDesc,
    alignSelf: "flex-start",
    fontSize: 14,
    lineHeight: 20,
  },
  bookMetaCol: {
    flex: 2,
    alignItems: "flex-start",
  },
  bookMetaCol2: {
    flex: 1,
    alignItems: "flex-start",
  },
  bookMetaCol3: {
    alignItems: "flex-start",
  },
  bookMetaLabel: {
    fontSize: 16,
    color: COLORS.text2,
    marginBottom: 2,
    fontFamily: typography.fontFamily.bold,
  },
  listenBooksText: {
    textAlign: "center",
    textDecorationLine: "underline",
    fontSize: 16,
    color: COLORS.text2,
    fontFamily: typography.fontFamilySecondary.semibold,
    marginBottom: 8,
  },
  listenButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginTop: 8,
    gap: 16,
  },
  listenButtonOutline: {
    height: 56,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  readBookButtonOutline: {
    height: 56,
    borderWidth: 1,
    flex: 1,
    borderColor: COLORS.progressBar,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  listenButtonOutlineText: {
    color: COLORS.progressBar,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  listenButtonFilled: {
    flex: 1,
    height: 56,
    backgroundColor: COLORS.progressBar,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  listenButtonFilledText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  lockIcon: {
    width: 24,
    height: 24,
    tintColor: COLORS.progressBar,
  },
  lockIconWhite: {
    width: 24,
    height: 24,
    tintColor: "#fff",
  },
});
