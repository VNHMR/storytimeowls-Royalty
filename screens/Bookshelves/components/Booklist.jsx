import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  useWindowDimensions,
} from "react-native";
import { COLORS, icons } from "../../../constants";
import { Image } from "react-native-elements";
import { typography, componentSizes } from "../../../constants/theme/theme";
import { useNavigation } from "@react-navigation/native";
import _ from "underscore";
import config from "../../../config.json";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { useState } from "react";
import { isTablet } from "../../../utils/responsive";
import coreService from "../../../services/coreService";
import common from "../../../services/common";

const Booklist = ({ books, title, familyId, currFamilyId, myRecBooksFC }) => {
  const { width, height } = useWindowDimensions();
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [giftCode, setGiftCode] = useState("");
  const [childData, setChildData] = useState([]);
  const isLandscape = width > height;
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

  useEffect(() => {
    getFamilyConnections();
  }, []);

  const getFamilyConnections = async () => {
    const user = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const fCMemberItem = await coreService.getFamilyConnections(
      user.token,
      userDetails.UserID
    );
    // console.log("fCMemberItem------>", fCMemberItem.data);
    setChildData(fCMemberItem.data);
  };
  // Debug logging
  // console.log(`Booklist for Family ${familyId} (${title}):`, {
  //   booksCount: books?.length,
  //   recordingsCount: myRecBooksFC?.length,
  //   recordings: myRecBooksFC?.slice(0, 3), // Show first 3 for debugging
  // });

  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };
  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };
  const handleSetGiftCode = (code) => {
    setGiftCode(code);
  };
  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const navigation = useNavigation();

  // Removed local modal state

  const handleBookClick = async (item) => {
    const userDetails = await common.getAsyncVal("LoggedUserData");
    console.log("userDetails------>", userDetails);
    if (Array.isArray(item.FamilyID) && !item.FamilyID.includes(familyId)) {
      if (familyId) {
        // If locked
        if (userDetails.UserTypeID === "3") {
          navigation.navigate("BookDetails", {
            bookStatus: "LOCKED",
            showGiftModal: true,
            book: item,
            bookList: books,
            familyId: familyId,
            currFamilyId: currFamilyId,
            familyName: title,
            navKey: Date.now(),
          });
          return;
        }
        if (familyId === currFamilyId) {
          navigation.navigate("BookDetails", {
            showPurchaseModal: true,
            book: item,
            bookList: books,
            bookStatus: "LOCKED",
            familyId: familyId,
            currFamilyId: currFamilyId,
            familyName: title,
            selectedSubscription,
            subscriptionData,
            giftCode,
            navKey: Date.now(),
          });
          return;
        } else {
          navigation.navigate("BookDetails", {
            bookStatus: "LOCKED",
            showGiftModal: true,
            book: item,
            bookList: books,
            familyId: familyId,
            currFamilyId: currFamilyId,
            familyName: title,
            navKey: Date.now(),
          });
          return;
        }
      }

    } else {
      if (familyId) {
        navigation.navigate("BookDetails", {
          book: item,
          familyId: familyId,
          currFamilyId: currFamilyId,
          familyName: title,
          navKey: Date.now(),
        });
        return;
      }
    }
  };

  // Helper function to check if a book is locked
  const isBookLocked = (item) => {
    return Array.isArray(item.FamilyID) && !item.FamilyID.includes(familyId);
  };

  // Sort books: unlocked first, then locked
  const sortedBooks = _.sortBy(books, (item) => {
    return isBookLocked(item) ? 1 : 0; // 0 for unlocked, 1 for locked
  });

  const renderBook = ({ item, index }) => {
    return (
      <View style={{ marginRight: 4 }} key={item.BookID + currFamilyId}>
        <TouchableOpacity onPress={() => handleBookClick(item)}>
          <View
            style={[
              styles.card,
              {
                position: "relative",
                width: responsiveSizes.bookCard.width,
                height: responsiveSizes.bookCard.height,
              },
            ]}
          >
            <Image
              source={
                item.ImagePath
                  ? {
                    uri: appBookPath + item.ImagePath + "/COVERFRONT.jpg",
                  }
                  : { uri: appBookPath + "defaultBook.jpg" }
              }
              style={[
                styles.img,
                {
                  width: responsiveSizes.bookImage.width,
                  height: responsiveSizes.bookImage.height,
                },
              ]}
            />
            {/* Overlay lock if familyId not in item.FamilyID */}
            {isBookLocked(item) && (
              <View style={styles.lockOverlayFull}>
                <Image source={icons.book_lock} style={styles.lockIcon} />
              </View>
            )}
          </View>
        </TouchableOpacity>
        <View
          style={[
            styles.childImgContainer,
            {
              height: responsiveSizes.childAvatar.height + 8, // Add some padding
            },
          ]}
        >
          {(() => {
            // More specific filtering: only show recordings for this specific family
            const filteredRecordings = _.filter(myRecBooksFC, (o) => {
              const matchesBook = o.BookID === item.BookID;
              // const matchesFamily = o.FamilyID == familyId;
              // console.log(
              //   `Recording ${o.BookID}-${o.FamilyID}: Book=${matchesBook}, Family=${matchesFamily}`
              // );
              // return matchesBook && matchesFamily;
              return matchesBook;
            });
            // console.log(
            //   `Book ${item.BookID} for Family ${familyId}:`,
            //   filteredRecordings
            // );
            const filteredChild = childData.filter(
              (child) => child.FamilyID === familyId
            );
            // console.log("Filtered Child------>", filteredChild);
            // Only show children if there are recordings for this specific family
            if (filteredRecordings.length === 0) {
              return null;
            }
            // console.log("Filtered Recordings----->", filteredRecordings);

            // Collect all valid avatars across all recordings (allow duplicates for different children)
            const allValidAvatars = [];
            const seenCreatedByIDs = new Set();

            filteredRecordings.forEach((obj) => {
              // Split both arrays
              const createdByIDs = obj.CreatedByID.split(",").map((id) =>
                id.trim()
              );
              const avatarIDs = obj.REQUESTOR_AvatarID.split(",").map((avt) =>
                avt.trim()
              );

              // Get MemberUserIDs from filteredChild
              const validMemberUserIDs = filteredChild.map((child) =>
                child.MemberUserID.toString()
              );

              // Filter avatars to only show those where CreatedByID exists in filteredChild
              avatarIDs.forEach((avatar, index) => {
                const correspondingCreatedByID = createdByIDs[index];
                const isValid = validMemberUserIDs.includes(
                  correspondingCreatedByID
                );
                // Deduplicate by CreatedByID (same child), but allow same avatar for different children
                if (
                  isValid &&
                  !seenCreatedByIDs.has(correspondingCreatedByID)
                ) {
                  seenCreatedByIDs.add(correspondingCreatedByID);
                  allValidAvatars.push(avatar);
                }
              });
            });

            // console.log(
            //   `All valid avatars for Book ${item.BookID}:`,
            //   allValidAvatars
            // );

            // Render all avatars with cumulative positioning
            return allValidAvatars.map((avt, cumulativeIndex) => {
              return (
                <View
                  key={`${item.BookID}-${familyId}-avatar-${cumulativeIndex}`}
                  style={[
                    styles.childImgWrapper,
                    {
                      zIndex: 100 + cumulativeIndex,
                      left: cumulativeIndex * 20,
                      width: responsiveSizes.childAvatar.width,
                      height: responsiveSizes.childAvatar.height,
                    },
                  ]}
                >
                  <Image
                    source={
                      avt == 1 || avt == null
                        ? icons.child3_icon
                        : { uri: userImagePath + avt.trim() }
                    }
                    style={[
                      styles.childImg,
                      {
                        width: responsiveSizes.childAvatar.width,
                        height: responsiveSizes.childAvatar.height,
                      },
                    ]}
                  />
                </View>
              );
            });
          })()}
        </View>
      </View>
    );
  };
  return (
    <View style={[styles.container, { height: "auto" }]}>
      <Text style={styles.text1}>{title}</Text>
      {/* <View style={styles.h_line} /> */}
      <View style={styles.h_line} />
      <FlatList
        data={sortedBooks}
        keyExtractor={(item) => item.BookID}
        contentContainerStyle={styles.listContainer}
        renderItem={renderBook}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      />
      {/* Removed modal rendering here */}
      {/* </View> */}
    </View>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    height: 140, // Will be overridden dynamically
    width: 160, // Will be overridden dynamically
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
  },
  author: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  img: {
    height: 140, // Will be overridden dynamically
    width: 160, // Will be overridden dynamically
  },
  container: {
    backgroundColor: "rgba(255,255,255,1)",
    width: "100%",
    padding: 12,
    borderRadius: 18,
  },
  text1: {
    fontFamily: typography.fontFamilySecondary.bold,
    fontSize: 14,
    color: COLORS.text2,
  },
  h_line: {
    height: 1,
    backgroundColor: COLORS.h_line2,
    width: "100%",
    marginVertical: 8,
  },
  childImgContainer: {
    flexDirection: "row",
    marginTop: 8,
    justifyContent: "flex-start",
    alignItems: "center",
    height: 30,
    // backgroundColor: "red",
    position: "relative",
  },
  childImgWrapper: {
    position: "absolute",
    width: 30, // Will be overridden dynamically
    height: 30, // Will be overridden dynamically
    borderRadius: 99,
    // backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    // shadowColor: "#000",
    // shadowOffset: {
    //   width: 0,
    //   height: 1,
    // },
    // shadowOpacity: 0.2,
    // shadowRadius: 1.41,
    // elevation: 2,
  },
  childImg: {
    width: 30, // Will be overridden dynamically
    height: 30, // Will be overridden dynamically
    overflow: "hidden",
    borderRadius: 99,
    resizeMode: "stretch",
  },
  lockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  lockIcon: {
    width: 24,
    height: 24,
  },
  lockOverlayFull: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    zIndex: 2,
  },
});

export default Booklist;
