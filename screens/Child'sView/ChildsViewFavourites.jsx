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
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import Orientation from "react-native-orientation-locker";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import config from "../../config.json";
import coreService from "../../services/coreService";
import _ from "lodash";
import common from "../../services/common";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import SendRequestModal from "./components/SendRequestModal";
import AllInvitedModal from "./components/AllInvitedModal";

const ChildsViewFavourites = ({ route }) => {
  const [childFavourites, setChildFavourites] = useState([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [allRequests, setAllRequests] = useState([]);
  const [showAllInvitedModal, setShowAllInvitedModal] = useState(false);
  const [books, setBooks] = useState([]);

  const { width, height } = useWindowDimensions();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const isLandscape = width > height;
  const { childDetails } = route.params || {};
  const navigation = useNavigation();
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
      Orientation.lockToLandscape();
    }, [])
  );

  useEffect(() => {
    // getChildFavouritesData();
    getChildFavouritesData2();
    getAllReadRequest();
    getBooks();
  }, []);

  const getBooks = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const res = await coreService.getAllBooks(userData.token);
    setBooks(res);
  };

  const getAllReadRequest = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const res = await coreService.getAllReadRequest(
      userDetails.UserID,
      userDetails.FamilyID,
      userData.token
    );
    const filteredIncomingRequests = res.data.INCOMINGREADREQUEST.filter(
      (request) =>
        request.ReqStatus === "7" &&
        request.CreatedByID === childDetails.MemberUserID
    );
    const filteredOutgoingRequests = res.data.OUTGOINGREADREQUEST.filter(
      (request) =>
        request.ReqStatus === "7" &&
        request.CreatedByID === childDetails.MemberUserID
    );
    const allRequest = _.uniqBy(
      [...filteredIncomingRequests, ...filteredOutgoingRequests],
      "RequestId"
    );
    console.log("allRequest--------------------------", allRequest);
    setAllRequests(allRequest);
  };

  const getChildFavouritesData = async () => {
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

      // For now, we'll show all books as favourites
      // In a real implementation, you would filter based on actual favourites
      setChildFavourites(myBookshelf);
    } catch (error) {
      console.log("ERROR -     ", error);
    }
  };

  const getChildFavouritesData2 = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const response = await coreService.getFavourites(
        userData.token,
        childDetails.MemberUserID
      );
      const sortedBookShelf = _.sortBy(response.data, "Name");
      // For now, we'll show all books as favorites
      // In a real implementation, you would filter based on actual favorites
      setChildFavourites(sortedBookShelf);
    } catch (error) {
      console.log("ERROR IN getChildFavouritesData-     ", error);
    }
  };

  const handleBackButtonPress = () => {
    navigation.goBack();
  };

  // const handleRequestBook = async (book) => {
  //   const userData = await common.getAsyncVal("LoggedUser");
  //   const userDetails = await common.getAsyncVal("LoggedUserData");
  //   const familyDetails = await coreService.getFamilyDetails(
  //     userData.token,
  //     userDetails.FamilyID
  //   );
  //   const filteredFamily = familyDetails.data.filter(
  //     (familyDetails) =>
  //       familyDetails.IsChildren == 0 &&
  //       familyDetails.IsACTIVE == 1 &&
  //       familyDetails.IsReader == 1
  //   );
  //   const RR_Data = {
  //     BookId: book?.BookID,
  //     CreatedById: childDetails?.MemberUserID,
  //   };
  //   const sentRR = await coreService.getSentRR(RR_Data, userData.token);
  //   const requesteesData = filteredFamily.filter((family) => {
  //     const isRequestee = sentRR?.data?.find(
  //       (rr) => rr.CreatedForId === family.MemberUserID
  //     );
  //     return isRequestee ? null : family;
  //   });
  //   if (requesteesData.length === 0) {
  //     setShowAllInvitedModal(true);
  //   } else {
  //     setSelectedBook(book);
  //     setShowRequestModal(true);
  //   }
  // };

  const addFavourite = async (book) => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const adminData = await common.getAsyncVal("FamilyAdminData");

      // Call addFavourite API
      let requestData = {};
      (requestData.BookID = book.BookID),
        (requestData.BookName = book.Name),
        (requestData.CreatedByID = childDetails.MemberUserID),
        (requestData.CreatedByName = childDetails.NickName.trim()),
        (requestData.CreatedForID = childDetails.FamilyID), // requesteeId),
        (requestData.CreatedForName = childDetails.FamilyName.trim()), // requesteeName),
        (requestData.TypeOfReq = 5),
        (requestData.TypeOfReqName = "Favorite"),
        (requestData.AdminID = null),
        (requestData.AdminName = null),
        (requestData.FamilyID = adminData.FamilyID),
        (requestData.FamilyName = adminData.FamilyName.trim()),
        (requestData.Comments = ""),
        (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());
      (requestData.ReqStatus = "1"),
        (requestData.ReqStatusText = "Created"),
        (requestData.IsActive = 1);
      requestData.CreatedForEmail = "";
      const response = await generateRequest(
        JSON.stringify(requestData),
        null,
        userData
      );
      console.log("response", response.data);

      if (response.data && response.data.success) {
        console.log(`Successfully added book ${book.Name} to favorites`);
        return true;
      } else {
        console.log(`Failed to add book ${book.Name} to favorites`);
        return false;
      }
    } catch (error) {
      console.error("Error adding favourite:", error);
      return false;
    }
  };

  const removeFavourite = async (book) => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      // Call removeFavourite API
      const response = await coreService.removeFavourite(
        userData.token,
        userDetails.UserID,
        book
      );

      if (response.data && response.data.isSuccess) {
        console.log(`Successfully removed book ${book} from favorites`);
        return true;
      } else {
        console.log(`Failed to remove book ${book} from favorites`);
        return false;
      }
    } catch (error) {
      console.error("Error removing favourite:", error);
      return false;
    }
  };

  const generateRequest = async (requestData, emailPairWL, userData) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        const response = await coreService.generateRequest(
          reqData,
          emailPairWL,
          userData.token
        );
        return response;
      }
    } catch (error) {
      console.log("ERROR--   ", error);
      common.callWriteLog(error, "Error in generateRequest");
    }
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();
    return (
      year +
      "-" +
      month.toString().padStart(2, "0") +
      "-" +
      date.toString().padStart(2, "0")
    );
  };

  // const toggleFavourite = async (book) => {
  //   const bookId = book.BookID;
  //   const isCurrentlyFavourite = favouriteBooks.has(bookId);
  //   let apiSuccess = false;

  //   if (isCurrentlyFavourite) {
  //     // Remove from favourites
  //     apiSuccess = await removeFavourite(book);
  //     if (apiSuccess) {
  //       setFavouriteBooks((prev) => {
  //         const newFavourites = new Set(prev);
  //         newFavourites.delete(bookId);
  //         return newFavourites;
  //       });
  //     }
  //   } else {
  //     // Add to favourites
  //     apiSuccess = await addFavourite(book);
  //     if (apiSuccess) {
  //       setFavouriteBooks((prev) => {
  //         const newFavourites = new Set(prev);
  //         newFavourites.add(bookId);
  //         return newFavourites;
  //       });
  //     }
  //   }

  //   if (!apiSuccess) {
  //     // Show error message if API call failed
  //     common.showAlertMsg(
  //       "Error",
  //       `Failed to ${
  //         isCurrentlyFavourite ? "remove from" : "add to"
  //       } favourites`,
  //       "danger",
  //       3000
  //     );
  //   }
  // };

  // const isFavourite = (bookId) => {
  //   return favouriteBooks.has(bookId);
  // };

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
              {childDetails ? (
                <>
                  <View style={styles.childImageContainer}>
                    {childDetails.AvatarID ? (
                      <Image
                        source={{
                          uri:
                            config.rapidServerPath +
                            config.UserImagePath +
                            childDetails.AvatarID.trim(),
                        }}
                        style={styles.childImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.defaultChildImage}>
                        <Text style={styles.defaultChildInitial}>
                          {childDetails.FullName &&
                            childDetails.FullName.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.title}>
                    {childDetails?.NickName
                      ? childDetails?.NickName
                      : childDetails?.FullName?.split(" ")[0]}
                    's Favorites
                  </Text>

                  {/* Books Horizontal ScrollView */}
                  {childFavourites.length > 0 ? (
                    <View style={styles.booksContainer}>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.booksScrollContainer}
                      >
                        {childFavourites.map((book, index) => {
                          // Get all REQUESTEE_AVATAR for this book
                          const bookRequests = _.filter(
                            allRequests,
                            (o) => o.BookID === book.BookId
                          );
                          const requestees = bookRequests.flatMap((obj) =>
                            obj?.REQUESTEE_AVATAR ? obj : 1
                          );
                          console.log(
                            "requestees--------------------------",
                            requestees
                          );
                          const _b = books.find((b) => b.BookID === book.BookId);
                          const _b_image = _b?.ImagePath;
                          return (
                            <View key={index} style={styles.bookItem}>
                              <TouchableOpacity
                                onPress={() => {
                                  navigation.navigate("ChildBookDetails", {
                                    bookDetails: _b,
                                    requestees: requestees,
                                    childDetails: childDetails,
                                  });
                                }}
                              >
                                <View style={styles.bookImageContainer}>
                                  <Image
                                    source={
                                      _b_image
                                        ? {
                                          uri:
                                            appBookPath +
                                            _b_image +
                                            "/COVERFRONT.jpg",
                                        }
                                        : {
                                          uri:
                                            config.rapidServerPath +
                                            config.BookImagePath +
                                            "defaultBook.jpg",
                                        }
                                    }
                                    style={styles.bookImage}
                                    resizeMode="cover"
                                  />
                                  <View style={styles.favouriteIconContainer}>
                                    {/* <TouchableOpacity
                          onPress={() => toggleFavourite(book)}
                        > */}
                                    <Image
                                      source={
                                        // isFavourite(book.BookID)
                                        book.IsActive === 1
                                          ? icons.filled_favourite
                                          : icons.unfilled_favourite
                                      }
                                      style={[styles.favouriteIcon]}
                                    />
                                    {/* </TouchableOpacity> */}
                                  </View>
                                </View>
                              </TouchableOpacity>
                              <View style={styles.avatarsContainer}>
                                {requestees.slice(0, 3).map((obj, avtIndex) => {
                                  const avt = obj.REQUESTEE_AVATAR;
                                  return (
                                    <View
                                      key={avtIndex}
                                      style={[
                                        styles.avatarContainer,
                                        {
                                          marginLeft: avtIndex > 0 ? -10 : 0,
                                          zIndex: 3 - avtIndex,
                                        },
                                      ]}
                                    >
                                      <Image
                                        source={
                                          avt == 1 || avt == null
                                            ? icons.user_icon
                                            : {
                                              uri: userImagePath + avt.trim(),
                                            }
                                        }
                                        style={styles.childImg}
                                      />
                                    </View>
                                  );
                                })}
                              </View>
                            </View>
                          );
                        })}
                      </ScrollView>
                    </View>
                  ) : (
                    <Text style={styles.noBooksText}>
                      No favorite books available
                    </Text>
                  )}
                </>
              ) : (
                <>
                  <Text style={styles.title}>Child's Favorites</Text>
                  <Text style={styles.subtitle}>No child selected</Text>
                </>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>

      </ImageBackground>

      {/* Send Request Modal */}
      {showRequestModal && (
        <SendRequestModal
          visible={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          childDetails={childDetails}
          bookDetails={selectedBook}
        />
      )}

      {/* All Invited Modal */}
      {showAllInvitedModal && (
        <AllInvitedModal
          visible={showAllInvitedModal}
          onClose={() => setShowAllInvitedModal(false)}
        />
      )}
    </SafeAreaProvider>
  );
};

export default ChildsViewFavourites;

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
    left: 20,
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
  childImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 99,
    overflow: "hidden",
    backgroundColor: COLORS.transparent,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  childImage: {
    width: "100%",
    height: "100%",
  },
  defaultChildImage: {
    width: "100%",
    height: "100%",
    backgroundColor: COLORS.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  defaultChildInitial: {
    color: COLORS.gray,
    fontSize: 16,
    fontWeight: "bold",
  },
  title: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginBottom: 20,
    textAlign: "center",
  },
  subtitle: {
    color: COLORS.black,
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
    opacity: 0.7,
  },
  booksContainer: {
    width: "100%",
    marginTop: 20,
  },
  booksScrollContainer: {
    paddingHorizontal: 10,
  },
  bookItem: {
    width: 150,
    marginRight: 16,
    alignItems: "flex-start",
  },
  bookImageContainer: {
    position: "relative",
    width: 140,
    height: 112,
    marginBottom: 8,
  },
  bookImage: {
    width: 140,
    height: 112,
    borderRadius: 8,
  },
  favouriteIconContainer: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  favouriteIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },
  bookTitle: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.black,
    textAlign: "center",
    marginBottom: 8,
    lineHeight: 18,
  },
  requestButton: {
    backgroundColor: COLORS.progressBar,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 8,
  },
  requestButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
  },
  avatarsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    paddingLeft: 0,
  },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 99,
    overflow: "hidden",
  },
  childImg: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  noBooksText: {
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.gray,
    textAlign: "center",
    marginTop: 40,
  },
});
