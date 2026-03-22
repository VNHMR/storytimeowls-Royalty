import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
} from "react-native";
import { COLORS, icons, images } from "../../../constants";
import { Image } from "react-native-elements";
import {
  book1,
  book2,
  book3,
  book4,
  child1,
  child2,
  child3,
} from "../../../constants/imagesUrls";
import Strings from "../../../services/strings";
import { typography } from "../../../constants/theme/theme";
import { useNavigation } from "@react-navigation/native";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { isTablet } from "../../../utils/responsive";
import _ from "underscore";

const SimilarBooklist = ({
  books,
  familyId,
  currFamilyId,
  familyName,
  childView,
  childMode,
}) => {
  const [sortedBooks, setSortedBooks] = useState([]);
  const [lockedBooksMap, setLockedBooksMap] = useState({});

  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";
  const navigation = useNavigation();

  // Update locked books map when books or familyId changes
  useEffect(() => {
    if (!books || !Array.isArray(books)) {
      setLockedBooksMap({});
      return;
    }

    const lockedMap = {};
    books.forEach((item) => {
      const isLocked =
        Array.isArray(item.FamilyID) && !item.FamilyID.includes(familyId);
      lockedMap[item.BookID] = isLocked;
    });
    setLockedBooksMap(lockedMap);
  }, [books, familyId]);

  // Update sorted books when books or lockedBooksMap changes
  useEffect(() => {
    if (!books || !Array.isArray(books)) {
      setSortedBooks([]);
      return;
    }

    const sorted = _.sortBy(books, (item) => {
      const isLocked = lockedBooksMap[item.BookID] || false;
      return isLocked ? 1 : 0; // 0 for unlocked, 1 for locked
    });
    setSortedBooks(sorted);
  }, [books, lockedBooksMap]);

  // Helper function to check if a book is locked
  const isBookLocked = (item) => {
    return lockedBooksMap[item.BookID] || false;
  };

  const handleBookClick = (item) => {
    try {
      if (Array.isArray(item.FamilyID) && !item.FamilyID.includes(familyId)) {
        console.log("locked book");
        // If locked
        console.log("🚀 ~ handleBookClick ~ currFamilyId:", currFamilyId);
        console.log("🚀 ~ handleBookClick ~ familyId:", familyId);
        if (familyId === currFamilyId) {
          navigation.navigate("BookDetails", {
            showPurchaseModal: true,
            book: item,
            bookList: books,
            bookStatus: "LOCKED",
            familyId: familyId,
            currFamilyId: currFamilyId,
            familyName: familyName,
            selectedSubscription: null,
            subscriptionData: [],
            giftCode: "",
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
            familyName: familyName,
            navKey: Date.now(),
          });
          return;
        }
      }
      console.log("unlocked book");
      navigation.navigate("BookDetails", {
        book: item,
        familyId: familyId,
        currFamilyId: currFamilyId,
        familyName: familyName,
        navKey: Date.now(),
      });
    } catch (error) {
      console.log("🚀 ~ handleBookClick ~ error:", error);
    }
  };

  return (
    <View style={[styles.container, { height: isTablet() ? 120 : "auto" }]}>
      <FlatList
        data={sortedBooks}
        keyExtractor={(item) => item.BookID}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item, index }) => {
          return (
            <View style={{ marginRight: 4 }} key={item.BookID}>
              <TouchableOpacity onPress={() => handleBookClick(item)}>
                <View style={[styles.card, { position: "relative" }]}>
                  <Image
                    source={
                      item.ImagePath
                        ? {
                            uri:
                              appBookPath + item.ImagePath + "/COVERFRONT.jpg",
                          }
                        : { uri: appBookPath + "defaultBook.jpg" }
                    }
                    style={styles.img}
                  />
                  {isBookLocked(item) && (
                    <View style={styles.lockOverlayFull}>
                      <Image source={icons.book_lock} style={styles.lockIcon} />
                    </View>
                  )}
                </View>
                {!childView && !childMode && (
                  <Text
                    style={styles.bookTitle}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {item.Name}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          );
        }}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    height: 80,
    width: 101,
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
    height: 80,
    width: 101,
  },
  container: {
    width: "100%",
    borderRadius: 18,
  },
  text1: {
    fontFamily: typography.fontFamilySecondary.medium,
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
    gap: 0,
  },
  childImg: {
    width: 24,
    height: 24,
    borderRadius: 99,
  },
  childImgOverlap: {
    marginLeft: -8,
  },
  bookTitle: {
    fontSize: 12,
    color: COLORS.modalTextDesc,
    marginTop: 4,
    width: 101,
    fontFamily: typography.fontFamilySecondary.semibold,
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
    borderRadius: 8,
    zIndex: 2,
  },
});

export default SimilarBooklist;
