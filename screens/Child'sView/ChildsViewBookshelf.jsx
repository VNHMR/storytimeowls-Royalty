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
import { typography, componentSizes } from "../../constants/theme/theme";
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

const ChildsViewBookshelf = ({ route }) => {
  const [childBookshelf, setChildBookshelf] = useState([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [allRequests, setAllRequests] = useState([]);
  const [showAllInvitedModal, setShowAllInvitedModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const { width, height } = useWindowDimensions();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const isLandscape = width > height;
  const navigation = useNavigation();
  const { childDetails: childDetails } = route.params || {};
  const tablet = isTablet();

  // Get responsive sizes based on device type
  const getResponsiveSizes = () => {
    const deviceType = tablet ? "tablet" : "mobile";
    return {
      bookCard: componentSizes.bookCard[deviceType],
      bookImage: componentSizes.bookImage[deviceType],
      childAvatar: componentSizes.childAvatar[deviceType],
    };
  };

  const responsiveSizes = getResponsiveSizes();
  // console.log("childDetails----- ", childDetails);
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
      setIsLoading(true);
      Promise.all([getChildBookshelfData(), getAllReadRequest()]).finally(
        () => {
          setIsLoading(false);
        }
      );
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      Orientation.lockToLandscape();
    }, [])
  );

  const getAllReadRequest = async () => {
    try {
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
      // console.log("All Requests:------", allRequest);
      setAllRequests(allRequest);
    } catch (error) {
      console.log("ERROR in getAllReadRequest - ", error);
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
    } catch (error) {
      console.log("ERROR -     ", error);
    }
  };

  const handleBackButtonPress = () => {
    navigation.goBack();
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
      CreatedById: childDetails?.MemberUserID,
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
                  <View style={styles.childHeaderRow}>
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
                    <Text style={styles.titleNextToImage}>
                      {childDetails.NickName
                        ? childDetails.NickName
                        : childDetails.FullName.split(" ")[0]}
                      's Bookshelf
                    </Text>
                  </View>

                  {/* Books Horizontal ScrollView */}
                  {isLoading ? (
                    <View style={styles.loadingContainer}>
                      <Text style={styles.loadingText}>Loading...</Text>
                    </View>
                  ) : childBookshelf.length > 0 ? (
                    <View style={styles.booksContainer}>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.booksScrollContainer}
                      >
                        {(() => {
                          const AVATARS_PER_ROW = 6;
                          const getAvatarCountForBook = (b) => {
                            let count = 0;
                            _.filter(
                              allRequests,
                              (o) => o.BookID === b.BookID
                            ).forEach((obj) => {
                              if (
                                !obj.REQUESTEE_AVATAR ||
                                obj.REQUESTEE_AVATAR.trim() === ""
                              ) {
                                count += 1;
                              } else {
                                count += obj.REQUESTEE_AVATAR.split(",").length;
                              }
                            });
                            return count;
                          };
                          const maxAvatarRows = childBookshelf.length
                            ? Math.max(
                                ...childBookshelf.map((b) =>
                                  Math.ceil(
                                    getAvatarCountForBook(b) / AVATARS_PER_ROW
                                  )
                                )
                              )
                            : 0;
                          const avatarRowHeight =
                            responsiveSizes.childAvatar.height;
                          const firstRowMargin = 8;
                          const rowGap = 6;
                          const uniformChildAreaHeight =
                            maxAvatarRows > 0
                              ? firstRowMargin +
                                (maxAvatarRows - 1) * rowGap +
                                maxAvatarRows * avatarRowHeight
                              : 0;

                          return childBookshelf.map((book, index) => {
                            const bookRequests = _.filter(
                              allRequests,
                              (o) => o.BookID === book.BookID
                            );
                            const requestees = bookRequests.flatMap((obj) =>
                              obj.REQUESTEE_AVATAR ? obj : []
                            );

                            const avatarList = [];
                            _.filter(
                              allRequests,
                              (o) => o.BookID === book.BookID
                            ).forEach((obj, j) => {
                              if (
                                !obj.REQUESTEE_AVATAR ||
                                obj.REQUESTEE_AVATAR.trim() === ""
                              ) {
                                avatarList.push({
                                  key: `${obj.BookID}-${obj.FamilyID}-${j}-0`,
                                  source: icons.user_icon,
                                });
                              } else {
                                obj.REQUESTEE_AVATAR.split(",").forEach(
                                  (avt, avtIndex) => {
                                    avatarList.push({
                                      key: `${obj.BookID}-${obj.FamilyID}-${j}-${avtIndex}`,
                                      source:
                                        avt == 1 ||
                                        avt == null ||
                                        avt === ""
                                          ? icons.user_icon
                                          : {
                                              uri:
                                                userImagePath + avt.trim(),
                                            },
                                    });
                                  }
                                );
                              }
                            });
                            const avatarRows = _.chunk(
                              avatarList,
                              AVATARS_PER_ROW
                            );

                          return (
                            <View
                              key={index}
                              style={[
                                styles.bookItem,
                                {
                                  width: responsiveSizes.bookCard.width,
                                },
                              ]}
                            >
                              <View style={styles.bookCoverAndButton}>
                                <TouchableOpacity
                                  onPress={() =>
                                    navigation.navigate("ChildBookDetails", {
                                      bookDetails: book,
                                      requestees: requestees,
                                      childDetails: childDetails,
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
                                        : {
                                            uri: appBookPath + "defaultBook.jpg",
                                          }
                                    }
                                    style={[
                                      styles.bookImage,
                                      {
                                        width: responsiveSizes.bookImage.width,
                                        height:
                                          responsiveSizes.bookImage.height,
                                      },
                                    ]}
                                    resizeMode="cover"
                                  />
                                </TouchableOpacity>
                              {/* Child images horizontal with overlap; 9 per row; uniform height across cards */}
                              <View
                                style={[
                                  styles.childImgContainer,
                                  {
                                    minHeight: uniformChildAreaHeight,
                                  },
                                ]}
                              >
                                {avatarRows.map((row, rowIndex) => {
                                  const overlapOffset = 24;
                                  const rowWidth =
                                    responsiveSizes.childAvatar.width +
                                    (row.length - 1) * overlapOffset;
                                  return (
                                    <View
                                      key={rowIndex}
                                      style={[
                                        styles.childImgRow,
                                        {
                                          marginTop: rowIndex === 0 ? 8 : 6,
                                          width: rowWidth,
                                          height:
                                            responsiveSizes.childAvatar.height,
                                        },
                                      ]}
                                    >
                                      {row.map((item, idx) => (
                                        <View
                                          key={item.key}
                                          style={[
                                            styles.childImgWrapper,
                                            {
                                              position: "absolute",
                                              left: idx * overlapOffset,
                                              zIndex: 100 + idx,
                                              width:
                                                responsiveSizes.childAvatar.width,
                                              height:
                                                responsiveSizes.childAvatar
                                                  .height,
                                            },
                                          ]}
                                        >
                                          <Image
                                            source={item.source}
                                            style={[
                                              styles.childImg,
                                              {
                                                width:
                                                  responsiveSizes.childAvatar
                                                    .width,
                                                height:
                                                  responsiveSizes.childAvatar
                                                    .height,
                                              },
                                            ]}
                                            resizeMode="cover"
                                          />
                                        </View>
                                      ))}
                                    </View>
                                  );
                                })}
                              </View>
                                <TouchableOpacity
                                  style={[
                                    styles.requestButton,
                                    {
                                      width: responsiveSizes.bookCard.width,
                                    },
                                  ]}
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
                            </View>
                          );
                          });
                        })()}
                      </ScrollView>
                    </View>
                  ) : (
                    <Text style={styles.noBooksText}>
                      No books available in bookshelf
                    </Text>
                  )}
                </>
              ) : (
                <>
                  <Text style={styles.title}>Child's Bookshelf</Text>
                  <Text style={styles.subtitle}>No child selected</Text>
                </>
              )}
            </View>
          </ScrollView>
            {/* Send Request Modal */}
      {showRequestModal && (
        <SendRequestModal
          visible={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          childDetails={childDetails}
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
        </SafeAreaView>

      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ChildsViewBookshelf;

const styles = StyleSheet.create({
  safe_area: {  
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
    // marginTop: -20,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  backButton: {
    position: "absolute",
    top: isTablet() ? 40 : 10,
    left: Platform.OS === "android" ? 50 : 20,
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
    // alignItems: "center",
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
    // alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  content: {
    justifyContent: "center",
    alignItems: "center",
    flexGrow: 1,
    marginTop: isTablet() ? 40 : 10,
    width: "100%",
  },
  childHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
  },
  title: {
    color: COLORS.text2,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    marginTop: 12,
  },
  titleNextToImage: {
    color: COLORS.text2,
    fontSize: isTablet() ? 20 : 16,
    fontFamily: typography.fontFamily.bold,
    textAlign: "left",
    marginLeft: 12,
  },
  subtitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
    opacity: 0.9,
  },
  childImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 99,
    overflow: "hidden",
    backgroundColor: COLORS.transparent,
    justifyContent: "center",
    alignItems: "center",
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
    fontSize: 30,
    fontWeight: "bold",
  },
  booksContainer: {
    width: "100%",
    marginTop: 20,
  },
  booksScrollContainer: {
    paddingHorizontal: 20,
  },
  bookItem: {
    flexDirection: "column",
    alignItems: "center",
    marginRight: 20,
    width: 140, // Will be overridden dynamically
  },
  bookCoverAndButton: {
    flexDirection: "column",
    alignItems: "center",
  },
  bookImage: {
    width: 140, // Will be overridden dynamically
    height: 112, // Will be overridden dynamically
    borderRadius: 8,
    backgroundColor: COLORS.lightGray,
  },
  requestButton: {
    width: 140, // Will be overridden dynamically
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
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    alignSelf: "flex-start",
    width: "100%",
  },
  childImgRow: {
    position: "relative",
  },
  childImgWrapper: {
    borderRadius: 99,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    backgroundColor: COLORS.transparent,
  },
  childImg: {
    width: 32, // Will be overridden dynamically
    height: 32, // Will be overridden dynamically
    borderRadius: 99,
    resizeMode: "cover",
  },
  noBooksText: {
    color: COLORS.text2,
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
    marginTop: 20,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    paddingVertical: 40,
  },
  loadingText: {
    color: COLORS.text2,
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
  },
});
