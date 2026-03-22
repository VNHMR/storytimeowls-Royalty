import {
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  TouchableOpacity,
  BackHandler,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { COLORS, icons } from "../../constants";
import { isTablet } from "../../utils/responsive";
import Orientation from "react-native-orientation-locker";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { typography } from "../../constants/theme/theme";
import { Image } from "react-native-elements";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import SimilarBooklist from "../Bookshelves/components/SimilarBooklist";
import Strings from "../../services/strings";
import common from "../../services/common";
import coreService from "../../services/coreService";
import _ from "lodash";
import config from "../../config.json";
import { ScrollView } from "react-native-gesture-handler";
import SendRequestModal from "./components/SendRequestModal";
import AllInvitedModal from "./components/AllInvitedModal";

const ChildBookViewLastScreen = () => {
  // const [availableRecordings, setAvailableRecordings] = useState([]);
  const [childBookshelf, setChildBookshelf] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [similarBooksList, setSimilarBooksList] = useState([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [showAllInvitedModal, setShowAllInvitedModal] = useState(false);

  const route = useRoute();
  const {
    book: navBookItem,
    familyName: navFamilyName,
    familyId: familyId,
    similarBooksList: navSimilarBooksList,
    childItem: childItem,
    childView: childView,
    childMode: childMode,
    mode: mode,
  } = route.params;
  console.log("childItem----- ", childItem);
  console.log("mode----- ", mode);
  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  useFocusEffect(
    useCallback(() => {
      Orientation.lockToLandscape();
    }, [])
  );

  // Handle hardware back button press
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        Orientation.lockToLandscapeLeft();
        navigation.goBack();
        return true; // Prevent default behavior
      }
    );

    return () => backHandler.remove();
  }, [navigation]);

  useEffect(() => {
    getChildBookshelfData();
    getAllReadRequest();
    fetchSimilarBooks();
  }, []);

  const fetchSimilarBooks = async () => {
    const allBooksRes = await coreService.getAllBooks();
    // console.log("🚀 ~ fetchSimilarBooks ~ allBooksRes:", allBooksRes);
    const book = navBookItem;
    const relatedBooks = allBooksRes.filter(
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
      const familyBooksRes = await coreService.getFamilyBookshelfSubs(
        familyIds,
        userData.token
      );
      const filteredBooks = familyBooksRes.data.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );
      setSimilarBooksList(filteredBooks);
    }
  };

  const getChildBookshelfData = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const familyList = await coreService.getFamilyList(
        userData.token,
        userDetails.UserID
      );
      const familyIds = familyList.data.map((_f) => _f.FamilyID);
      const response = await coreService.getFamilyBookshelfSubs(
        familyIds,
        userData.token
      );
      const sortedBookShelf = _.sortBy(response.data, "Name");
      const myBookshelf = sortedBookShelf.filter((obj) =>
        obj.FamilyID.includes(userDetails.FamilyID)
      );
      setChildBookshelf(myBookshelf);
      // console.log("MY BOOKSHELF------>", myBookshelf);
    } catch (error) {
      console.log("ERROR -     ", error);
    }
  };

  const getAllReadRequest = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const res = await coreService.getAllReadRequest(
      userDetails.UserID,
      userDetails.FamilyID,
      userData.token
    );
    // console.log("childDetails:------", childDetails)
    // console.log("Incoming Requests:------", res.data.INCOMINGREADREQUEST)
    // console.log("Outgoing Requests:------", res.data.OUTGOINGREADREQUEST)
    const filteredIncomingRequests = res.data.INCOMINGREADREQUEST.filter(
      (request) =>
        request.ReqStatus === "7" &&
        request.CreatedByID === childItem.MemberUserID
    );
    const filteredOutgoingRequests = res.data.OUTGOINGREADREQUEST.filter(
      (request) =>
        request.ReqStatus === "7" &&
        request.CreatedByID === childItem.MemberUserID
    );
    const allRequest = _.uniqBy(
      [...filteredIncomingRequests, ...filteredOutgoingRequests],
      "RequestId"
    );
    console.log("ALL REQUESTS:------", allRequest);
    setAllRequests(allRequest);
  };

  const handleBackButtonPress = () => {
    navigation.goBack();
  };

  const handleHomeButtonPress = () => {
    navigation.navigate("ChildsView", {
      childDetails: childItem,
    });
  };

  const handleRequestBook = async (book) => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const familyDetails = await coreService.getFamilyDetails(
      userData.token,
      userDetails.FamilyID
    );
    const filteredFamily = familyDetails.data.filter(
      (familyDetails) =>
        familyDetails.IsChildren == 0 &&
        familyDetails.IsACTIVE == 1 &&
        familyDetails.IsReader == 1
    );
    const RR_Data = {
      BookId: book?.BookID,
      CreatedById: childItem?.MemberUserID,
    };
    const sentRR = await coreService.getSentRR(RR_Data, userData.token);
    const requesteesData = filteredFamily.filter((family) => {
      const isRequestee = sentRR?.data?.find(
        (rr) => rr.CreatedForId === family.MemberUserID
      );
      return isRequestee ? null : family;
    });
    if (requesteesData.length === 0) {
      setShowAllInvitedModal(true);
    } else {
      setSelectedBook(book);
      setShowRequestModal(true);
    }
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

          {/* Home Button - Positioned at top right */}
          <TouchableOpacity
            style={styles.homeButton}
            onPress={handleHomeButtonPress}
          >
            <Image source={icons.home2} style={styles.backIcon} />
          </TouchableOpacity>

          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[
              !isLandscape
                ? !isTablet()
                  ? styles.inner_container
                  : styles.inner_container_tablet
                : !isTablet()
                  ? styles.inner_container_landscape
                  : styles.inner_container_landscape_tablet,
            ]}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={100}
            enableResetScrollToCoords={true}
            keyboardOpeningTime={0}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {/* Similar Books Section */}
              {mode !== "Listen" && (
                <Text style={styles.sectionTitle}>
                  Similar Books {childView || childMode ? "for reading" : ""}
                </Text>
              )}
              {similarBooksList.length > 0 && mode !== "Listen" && (
                <SimilarBooklist
                  books={similarBooksList || []}
                  familyId={familyId}
                  currFamilyId={familyId}
                  familyName={navFamilyName}
                  childView={childView}
                  childMode={childMode}
                />
              )}
              <Text style={styles.sectionTitle}>
                {mode !== "Listen"
                  ? "Available Recordings"
                  : "Other available recordings"}
              </Text>
              {(() => {
                const booksWithRecordings = childBookshelf.filter((book) => {
                  const bookRequests = _.filter(
                    allRequests,
                    (o) => o.BookID === book.BookID
                  );
                  console.log("BOOK REQUESTS------>", bookRequests);
                  const requestees = bookRequests.flatMap((obj) =>
                    obj ? obj : []
                  );
                  // console.log("REQUESTEES------>", requestees);
                  return requestees.length > 0;
                });
                console.log("BOOKS WITH RECORDINGS------>", booksWithRecordings);

                return booksWithRecordings.length > 0 ? (
                  <View style={styles.booksContainer}>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.booksScrollContainer}
                    >
                      {booksWithRecordings.map((book, index) => {
                        // Get all REQUESTEE_AVATAR for this book

                        const bookRequests = _.filter(
                          allRequests,
                          (o) => o.BookID === book.BookID
                        );
                        const requestees = bookRequests.flatMap((obj) =>
                          obj ? obj : []
                        );

                        return (
                          <View key={index} style={styles.bookItem}>
                            <TouchableOpacity
                              onPress={() =>
                                navigation.navigate("ChildBookDetails", {
                                  bookDetails: book,
                                  requestees: requestees,
                                  childDetails: childItem,
                                })
                              }
                            >
                              <Image
                                source={
                                  book.ImagePath
                                    ? {
                                      uri:
                                        appBookPath +
                                        book.ImagePath +
                                        "/COVERFRONT.jpg",
                                    }
                                    : { uri: appBookPath + "defaultBook.jpg" }
                                }
                                style={styles.bookImage}
                                resizeMode="cover"
                              />
                            </TouchableOpacity>
                            <View style={styles.childImgContainer}>
                              {_.filter(
                                allRequests,
                                (o) => o.BookID === book.BookID
                              ).map((obj, j) => {
                                if (obj.REQUESTEE_AVATAR) {
                                  return obj.REQUESTEE_AVATAR.split(",").map(
                                    (avt, avtIndex) => (
                                      <View
                                        key={`${obj.BookID}-${obj.FamilyID}-${j}-${avtIndex}`}
                                        style={[
                                          styles.childImgWrapper,
                                          {
                                            zIndex: 100 + avtIndex,
                                            left: avtIndex * 16,
                                          },
                                        ]}
                                      >
                                        <Image
                                          source={
                                            avt == 1 || avt == null
                                              ? icons.child3_icon
                                              : {
                                                uri: userImagePath + avt.trim(),
                                              }
                                          }
                                          style={styles.childImg}
                                        />
                                      </View>
                                    )
                                  );
                                } else {
                                  return (
                                    <View
                                      key={`${obj.BookID}-${obj.FamilyID}-${j}-default`}
                                      style={[
                                        styles.childImgWrapper,
                                        {
                                          zIndex: 100,
                                          left: 0,
                                        },
                                      ]}
                                    >
                                      <Image
                                        source={icons.user_icon}
                                        style={styles.childImg}
                                      />
                                    </View>
                                  );
                                }
                              })}
                            </View>
                          </View>
                        );
                      })}
                    </ScrollView>
                  </View>
                ) : (
                  <Text style={styles.noBooksText}>No recordings available</Text>
                );
              })()}
              <Text style={styles.sectionTitle}>
                {mode === "Listen" && "Send request for recordings"}
              </Text>
              {mode === "Listen" && (
                <>
                  {childBookshelf.length > 0 ? (
                    <View style={styles.booksContainer}>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.booksScrollContainer}
                      >
                        {childBookshelf.map((book, index) => {
                          // Get all REQUESTEE_AVATAR for this book
                          const bookRequests = _.filter(
                            allRequests,
                            (o) => o.BookID === book.BookID
                          );
                          const requestees = bookRequests.flatMap((obj) =>
                            obj.REQUESTEE_AVATAR ? obj : []
                          );

                          return (
                            <View key={index} style={styles.bookItem}>
                              <TouchableOpacity
                                onPress={() =>
                                  navigation.navigate("ChildBookDetails", {
                                    bookDetails: book,
                                    requestees: requestees,
                                    childDetails: childItem,
                                  })
                                }
                              >
                                <Image
                                  source={
                                    book.ImagePath
                                      ? {
                                        uri:
                                          appBookPath +
                                          book.ImagePath +
                                          "/COVERFRONT.jpg",
                                      }
                                      : { uri: appBookPath + "defaultBook.jpg" }
                                  }
                                  style={styles.bookImage}
                                  resizeMode="cover"
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.requestButton}
                                onPress={() => handleRequestBook(book)}
                              >
                                <Image
                                  source={icons.green_bird}
                                  style={styles.requestButtonIcon}
                                />
                                <Text style={styles.requestButtonText}>
                                  Request
                                </Text>
                              </TouchableOpacity>
                            </View>
                          );
                        })}
                      </ScrollView>
                    </View>
                  ) : (
                    <Text style={styles.noBooksText}>
                      No books available in bookshelf
                    </Text>
                  )}
                </>
              )}
              <View style={styles.h_line} />

              {/* Action Buttons */}
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.outlineButton}
                  onPress={() =>
                    navigation.navigate("ChildsViewBookshelf", {
                      childDetails: childItem,
                    })
                  }
                >
                  <Image source={icons.book_icon} style={styles.bookIcon} />
                </TouchableOpacity>
                <Text style={styles.bookSectionTitle}>Bookshelf</Text>
              </View>
            </View>
          </KeyboardAwareScrollView>
        </SafeAreaView>

      </ImageBackground>

      {/* Send Request Modal - Moved outside container */}
      {showRequestModal && (
        <SendRequestModal
          visible={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          childDetails={childItem}
          bookDetails={selectedBook}
        />
      )}

      {/* All Invited Modal - Moved outside container */}
      {showAllInvitedModal && (
        <AllInvitedModal
          visible={showAllInvitedModal}
          onClose={() => setShowAllInvitedModal(false)}
        />
      )}
    </SafeAreaProvider>
  );
};

export default ChildBookViewLastScreen;

const styles = StyleSheet.create({
  safe_area:{
    flex:1,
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
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.lightBlue4,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  homeButton: {
    position: "absolute",
    top: 50,
    right: 70,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.lightBlue4,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  bookIcon: {
    width: 64,
    height: 64,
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
    width: "70%",
    padding: 16,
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
    padding: 16,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    width: "100%",
    marginBottom: 24,
  },
  bookImageContainer: {
    marginBottom: 12,
  },
  bookImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: COLORS.transparent,
  },
  bookTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  completionMessage: {
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.text2,
    textAlign: "center",
    marginBottom: 20,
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
  sectionTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 15,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  bookSectionTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 15,
    alignSelf: "center",
  },
  booksContainer: {
    width: "100%",
  },
  booksScrollContainer: {},
  bookItem: {
    alignItems: "center",
    marginRight: 20,
    width: 150,
  },
  bookImage: {
    width: 150,
    height: 112,
    borderRadius: 8,
  },
  requestButton: {
    width: 120,
    height: 48,
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    flexDirection: "row",
  },
  requestButtonIcon: {
    width: 48,
    height: 36,
    marginRight: 8,
    resizeMode: "contain",
  },
  requestButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  childImgContainer: {
    flexDirection: "row",
    marginTop: 8,
    justifyContent: "flex-start",
    alignItems: "center",
    height: 32,
    position: "relative",
    alignSelf: "flex-start",
  },
  childImgWrapper: {
    position: "absolute",
    width: 32,
    height: 32,
    borderRadius: 99,
    justifyContent: "center",
    alignItems: "center",
  },
  childImg: {
    width: 32,
    height: 32,
    overflow: "hidden",
    borderRadius: 99,
    resizeMode: "cover",
  },
  noBooksText: {
    color: COLORS.text2,
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
    marginTop: 10,
  },
  h_line: {
    height: 1,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.progressBar,
    width: "100%",
    marginTop: 20,
  },
  buttonRow: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    gap: 5,
    width: "100%",
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    backgroundColor: COLORS.white,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  outlineButtonText: {
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
  },
  filledButton: {
    width: "100%",
    maxWidth: 300,
    backgroundColor: COLORS.royalBlue,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  filledButtonText: {
    color: COLORS.white,
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
  },
  booksScrollContainer: {
    paddingHorizontal: 20,
  },
  requestButton: {
    width: isTablet() ? 160 : 140,
    height: 48,
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    flexDirection: "row",
  },
  requestButtonIcon: {
    width: 48,
    height: 36,
    marginRight: 8,
    resizeMode: "contain",
  },
  requestButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
});
