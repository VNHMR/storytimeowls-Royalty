import React, { useCallback, useEffect, useState } from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  ScrollView,
  Image,
  Platform,
  Modal,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import Orientation from "react-native-orientation-locker";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import config from "../../config.json";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import RNFS from "react-native-fs";
import Strings from "../../services/strings";
import common from "../../services/common";
import coreService from "../../services/coreService";
import DownloadModal from "../Bookshelves/components/DownloadModal";
import DownloadProgressModal from "../Bookshelves/components/DownloadProgressModal";
import { unzip } from "react-native-zip-archive";
import {
  download,
  completeHandler,
  directories,
} from "@kesha-antonov/react-native-background-downloader";
import {
  hideGlobalLoader,
  showGlobalLoader,
} from "../../components/GlobalLoader";

const ChildBookDetails = () => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();
  const route = useRoute();
  const { bookDetails, requestees, childDetails } = route.params || {};

  // State variables
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadParams, setDownloadParams] = useState(null);
  const [bookPageList, setBookPageList] = useState([]);
  const [bookStatus, setBookStatus] = useState(null);
  const [familyName, setFamilyName] = useState("");
  const [childData, setChildData] = useState([]);
  const [currFamilyId, setCurrFamilyId] = useState(null);
  const [familyId, setFamilyId] = useState(null);
  const [similarBooksList, setSimilarBooksList] = useState([]);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [downloadPercent, setDownloadPercent] = useState(0);

  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";

  useFocusEffect(
    useCallback(() => {
      console.log("🚀 ChildBookDetails screen focused - locking to landscape");
      Orientation.lockToLandscape();

      // Return cleanup function
      return () => {
        console.log("🚀 ChildBookDetails screen unfocused");
        // Don't unlock here as we want to maintain landscape for other screens
        // Orientation.unlockAllOrientations();
      };
    }, [])
  );

  useEffect(() => {
    fetchSimilarBooks();
    initializeState();
  }, [bookDetails.BookID]);

  const initializeState = async () => {
    try {
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      const familyDetails = await common.getAsyncVal("FamilyDetails");

      setFamilyName(loggedUserData?.FamilyName || "");
      setFamilyId(loggedUserData?.FamilyID || null);
      setCurrFamilyId(loggedUserData?.FamilyID || null);

      if (familyDetails) {
        const childItems = familyDetails.filter(
          (member) => member.IsChildren == 1 && member.IsACTIVE == 1
        );
        setChildData(childItems);
      }
    } catch (error) {
      console.log("Error initializing state:", error);
    }
  };

  const fetchSimilarBooks = async () => {
    const res = await coreService.getAllBooks();
    // console.log("🚀 ~ fetchSimilarBooks ~ res:", res);
    const book = bookDetails;
    const relatedBooks = res.filter(
      (obj) =>
        obj.BookID != book.BookID &&
        (obj.Author == book?.Author ||
          obj.Category == book?.Category ||
          obj.Tags == book?.Tags)
    );

    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");

    const familyList = await coreService.getFamilyList(
      userData.token,
      userDetails.UserID
    );
    if (familyList.data) {
      const familyIds = familyList.data.map((_f) => _f.FamilyID);
      const res = await coreService.getFamilyBookshelfSubs(
        familyIds,
        userData.token
      );
      const filteredBooks = res.data.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );
      setSimilarBooksList(filteredBooks);
    }
  };

  const handleBackButtonPress = () => {
    navigation.goBack();
  };

  const handleHomeButtonPress = () => {
    navigation.navigate("ChildsView", { childDetails: childDetails });
  };

  const readBook = async (book) => {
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

      // Get book pages
      const bookPages = await coreService.getAllBookPages(book.BookID);
      if (bookPages.data && bookPages.data.length > 0) {
        setBookPageList(bookPages.data);
      }

      // Construct the local book path
      const deviceResln = await common.getAsyncVal("RESOLUTION");
      let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      let bookLocalPath =
        RNBackgroundDownloader.directories.documents + bookDir + deviceResln;

      // Check if the book directory exists
      const exists = await RNFS.exists(bookLocalPath);
      if (exists) {
        console.log("🚀 ~ readBook ~ bookStatus:", bookStatus);
        // Check if the directory has enough pages (files)
        const files = await RNFS.readDir(bookLocalPath + "/");
        const userDetails = loggedUserData;
        if (files.length > 8) {
          // Book is present locally, navigate to BookView
          navigation.navigate("BookView", {
            bookItem: book,
            bookPages: bookPages.data,
            childItem: childDetails,
            recordFromName: "",
            recordToName: "",
            recFlag: false,
            mode: "READ",
            isPurchased: true,
            familyID: loggedUserData.FamilyID,
            reqDetail: null,
            reqItem: null,
            bookshelfData: null,
            parentScreen: "ChildBookDetails",
            showDemoOnly: false,
            defRecAvatar: null,
            familyName: userDetails.FamilyName,
            childList: [],
            currFamilyId: userDetails.FamilyID,
            familyId: userDetails.FamilyID,
            similarBooksList: similarBooksList,
            childView: true,
          });
          return;
        }
      }
      // If not present locally, show download modal
      setDownloadParams({
        user,
        filteredRecReq,
        book,
        bookPages: bookPages.data,
      });
      setShowDownloadModal(true);
    } catch (error) {
      console.log("🚀 ~ readBook ~ error:", error);
    }
  };

  // Download functions
  const downloadBook = async (
    userData,
    isPurchased,
    filteredRecReq,
    action
  ) => {
    const filterItem = filteredRecReq.filter(
      (o) => o.BookID === bookDetails.BookID
    );
    const deviceResln = await common.getAsyncVal("RESOLUTION");
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    let bookDir =
      config.BookPhotos + bookDetails.ImagePath + "/" + bookDetails.Name + "/";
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
    // setShowProgressModal(true);
    showGlobalLoader({ width: 200, fps: 18 });
    setDownloadPercent(0);
    let task = RNBackgroundDownloader.download({
      id: bookDetails.BookID.toString(),
      url: bundleURL,
      headers: {
        Apikey: "XYZ",
        Authorization: loggedUser ? loggedUser.token : "",
      },
      destination: bookLocalPath + ".zip",
    })
      .begin((expectedBytes) => {
        console.log(`Going to download ${expectedBytes} bytes!`);
      })
      .progress((data) => {
        if (
          typeof data === "object" &&
          data.bytesDownloaded &&
          data.bytesTotal
        ) {
          const percent = Math.floor(
            (data.bytesDownloaded / data.bytesTotal) * 100
          );
          setDownloadPercent(percent);
        } else if (typeof data === "number") {
          const percent = Math.floor(data * 100);
          setDownloadPercent(percent);
        }
      })
      .done(() => {
        unzip(bookLocalPath + ".zip", bookLocalPath, "UTF-8")
          .then((path) => {
            RNFS.unlink(bookLocalPath + ".zip");
            console.log("DOWNLOAD IS DONE-----");
            // setShowProgressModal(false);
            hideGlobalLoader();
            if (action === "read") {
              // Navigate to BookView for reading
              navigation.navigate("BookView", {
                bookItem: bookDetails,
                bookPages: bookPageList,
                childItem: childDetails,
                recordFromName: "",
                recordToName: "",
                recFlag: false,
                mode: "READ",
                isPurchased: true,
                familyID: loggedUserData.FamilyID,
                reqDetail: null,
                reqItem: null,
                bookshelfData: null,
                parentScreen: "ChildBookDetails",
                showDemoOnly: false,
                defRecAvatar: null,
                familyName: familyName,
                childList: childData,
                currFamilyId: currFamilyId,
                familyId: familyId,
                similarBooksList: similarBooksList,
                childView: true,
              });
            }
          })
          .catch((error) => {
            // setShowProgressModal(false);
            hideGlobalLoader();
            console.log("Unzip error: ", error);
          });
      })
      .error((error) => {
        // setShowProgressModal(false);
        hideGlobalLoader();
        console.log("Download canceled due to error: ", error);
      });
  };

  const handleDownloadContinue = async () => {
    if (downloadParams) {
      await downloadBook(
        downloadParams.user,
        true,
        downloadParams.filteredRecReq,
        "read"
      );
      setShowDownloadModal(false);
    }
  };

  const handleDownloadCancel = () => {
    setShowDownloadModal(false);
  };

  return (
    <SafeAreaProvider>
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

          {/* Back Button - Positioned at top left */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBackButtonPress}
          >
            <Image source={icons.back_icon1} style={styles.backIcon} />
          </TouchableOpacity>

          {/* Back Button - Positioned at top right */}
          <TouchableOpacity
            style={styles.homeButton}
            onPress={handleHomeButtonPress}
          >
            <Image source={icons.home2} style={styles.backIcon} />
          </TouchableOpacity>

          <ScrollView
            contentContainerStyle={[
              !isLandscape
                ? !isTablet()
                  ? styles.inner_container
                  : styles.inner_container_tablet
                : !isTablet()
                  ? styles.inner_container_landscape
                  : styles.inner_container_landscape_tablet,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              {bookDetails ? (
                <>
                  {/* Book Image */}
                  <View style={styles.bookImageContainer}>
                    <Image
                      source={
                        bookDetails.ImagePath
                          ? {
                            uri:
                              appBookPath +
                              bookDetails.ImagePath +
                              "/COVERFRONT.jpg",
                          }
                          : { uri: appBookPath + "defaultBook.jpg" }
                      }
                      style={styles.bookImage}
                      resizeMode="cover"
                    />
                  </View>

                  {/* Book Title */}
                  <Text style={styles.bookTitle}>
                    {bookDetails.Name || "Book Title"}
                  </Text>

                  {/* Dashed Line */}
                  <View style={styles.dashedLine} />

                  {/* Image Row */}
                  <View style={styles.imageRow}>
                    <View style={styles.imageItem}>
                      <TouchableOpacity
                        style={styles.imageContainer}
                        onPress={() => {
                          // Handle Listen action
                          navigation.navigate("ChildListenScreen", {
                            bookDetails,
                            requestees,
                            childDetails,
                          });
                        }}
                      >
                        <Image
                          source={icons.listen2}
                          style={styles.rowImage}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>
                      <Text style={styles.imageLabel}>Listen</Text>
                    </View>
                    <View style={styles.imageItem}>
                      <TouchableOpacity
                        style={styles.imageContainer}
                        onPress={() => {
                          readBook(bookDetails);
                        }}
                      >
                        <Image
                          source={icons.read_icon2}
                          style={styles.rowImage}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>
                      <Text style={styles.imageLabel}>Read</Text>
                    </View>
                    {/* <View style={styles.imageItem}>
            <TouchableOpacity
              style={styles.imageContainer}
              onPress={() => {
                // Handle Record action
                console.log("Record pressed");
              }}
            >
              <Image
                source={icons.green_bird}
                style={styles.rowImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <Text style={styles.imageLabel}>Record</Text>
          </View> */}
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.title}>Book Details</Text>
                  <Text style={styles.subtitle}>No book selected</Text>
                </>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>


        {/* Download Modal */}
        <DownloadModal
          visible={showDownloadModal}
          onContinue={handleDownloadContinue}
          onCancel={handleDownloadCancel}
        />

        {/* Download Progress Modal */}
        {/* <DownloadProgressModal
          visible={showProgressModal}
          percent={downloadPercent}
        /> */}
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ChildBookDetails;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
    marginTop: -20,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: Platform.OS === "android" ? 50 : 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.lightBlue6,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  homeButton: {
    position: "absolute",
    top: 50,
    right: Platform.OS === "android" ? 50 : 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.lightBlue6,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  inner_container: {
    width: "100%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
  },
  inner_container_tablet: {
    width: "70%",
    display: "flex",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    justifyContent: "center",
    marginTop: 38,
  },
  inner_container_landscape: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 56,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "70%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  content: {
    justifyContent: "center",
    alignItems: "center",
    flexGrow: 1,
    marginTop: 50,
    width: "100%",
  },
  title: {
    color: COLORS.text2,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    marginTop: 12,
  },
  subtitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
    opacity: 0.9,
  },
  bookImageContainer: {
    marginBottom: 12,
  },
  bookImage: {
    width: 80,
    height: 80,
    borderRadius: 99,
    backgroundColor: COLORS.transparent,
  },
  bookTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  dashedLine: {
    width: "100%",
    height: 1,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: COLORS.lightGray3,
    marginBottom: 24,
  },
  imageRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    width: "100%",
    maxWidth: 400,
    marginBottom: 24,
  },
  imageItem: {
    alignItems: "center",
  },
  imageContainer: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 16,
  },
  imageLabel: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    textAlign: "center",
  },
  rowImage: {
    width: 100,
    height: 100,
    borderRadius: 20,
    resizeMode: "cover",
  },
  bookDetailsContainer: {
    width: "100%",
    maxWidth: 500,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  detailLabel: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.gray,
    flex: 2,
    textAlign: "right",
  },
  descriptionContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  descriptionLabel: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: COLORS.gray,
    lineHeight: 20,
    textAlign: "justify",
  },
});
