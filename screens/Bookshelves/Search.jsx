import React, { useState, useMemo } from "react";
import {
  ImageBackground,
  StyleSheet,
  View,
  TextInput,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  Platform,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useNavigation, useRoute } from "@react-navigation/native";
import { isTablet } from "../../utils/responsive";
import { COLORS, icons } from "../../constants";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { typography } from "../../constants/theme/theme";
import Strings from "../../services/strings";
import common from "../../services/common";

const Search = () => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";
  const navigation = useNavigation();
  const route = useRoute();
  const books = route.params?.books || [];
  const familyId = route.params?.familyId || "";
  const [search, setSearch] = useState("");

  const filteredBooks = useMemo(() => {
    if (!search) return [];
    return books.filter((book) =>
      book?.Name?.toUpperCase().includes(search?.toUpperCase()) ||
      book?.Category?.toUpperCase().includes(search?.toUpperCase()) ||
    book?.Tags?.toUpperCase().includes(search?.toUpperCase())
    );
  }, [search, books]);

  const handleBack = () => navigation.goBack();
  const handleClear = () => setSearch("");

  const renderBookName = (name) => {
    if (!search) {
      return <Text style={styles.bookName}>{name}</Text>;
    }
    const lowerName = name.toLowerCase();
    const lowerSearch = search.toLowerCase();
    const matchIndex = lowerName.indexOf(lowerSearch);
    if (matchIndex === -1) {
      return <Text style={styles.bookName}>{name}</Text>;
    }
    return (
      <Text style={styles.bookName}>
        {name.substring(0, matchIndex)}
        <Text style={{ color: COLORS.black }}>
          {name.substring(matchIndex, matchIndex + search.length)}
        </Text>
        {name.substring(matchIndex + search.length)}
      </Text>
    );
  };

  const handleBookClick = async (item) => {
    try {
      const family = await common.getAsyncVal("FamilyAdminData");
      //locked book
      if (Array.isArray(item.FamilyID) && !item.FamilyID.includes(familyId)) {
        navigation.navigate("BookDetails", {
          showPurchaseModal: true,
          book: item,
          bookList: books,
          bookStatus: "LOCKED",
          familyId: familyId,
          currFamilyId: familyId,
          familyName: family.FamilyName,
          selectedSubscription: null,
          subscriptionData: [],
          giftCode: "",
          navKey: Date.now(),
        });
        return;
      }
      // //unlocked book
      navigation.navigate("BookDetails", {
        book: item,
        familyId: familyId,
        currFamilyId: familyId,
        familyName: family.FamilyName,
        navKey: Date.now(),
      });
    } catch (error) {
      console.log("🚀 ~ handleBookClick ~ error:", error);
    }
  };

  const renderBook = ({ item }) => (
    <TouchableOpacity
      style={[styles.bookItem, { position: "relative" }]}
      key={item.BookID}
      onPress={() => handleBookClick(item)}
    >
      <Image
        source={
          item.ImagePath
            ? {
                uri: appBookPath + item.ImagePath + "/COVERFRONT.jpg",
              }
            : { uri: appBookPath + "defaultBook.jpg" }
        }
        style={styles.bookImage}
      />
      {Array.isArray(item.FamilyID) && !item.FamilyID.includes(familyId) && (
        <View style={styles.lockOverlayFull}>
          <Image source={icons.book_lock} style={styles.lockIcon} />
        </View>
      )}
      <View style={styles.bookInfo}>{renderBookName(item.Name)}</View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.signup_background}
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{ transform: [{ scale: 1.5 }] }}
      >
        <View style={styles.white_overlay} />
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
          <View style={styles.searchRow}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Image source={icons.black_back_arrow} style={styles.backIcon} />
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Search"
              value={search}
              onChangeText={setSearch}
              placeholderTextColor={COLORS.placeholderText2}
            />
            {!!search && (
              <TouchableOpacity
                onPress={handleClear}
                style={styles.clearButton}
              >
                <Text style={styles.clearText}>×</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.space_22} />
          <Text style={styles.title}>{Strings.bookShelves.search.title}</Text>
          <View style={styles.space_8} />
          {search !== "" && (
            <Text style={styles.foundText}>
              {filteredBooks.length === 0 && (
                <Text style={styles.noHighlight}>
                  "<Text style={styles.highlight}>{search}</Text>" no books
                  found with the word.
                </Text>
              )}
            </Text>
          )}
          <FlatList
            data={filteredBooks}
            keyExtractor={(item) => item.BookID?.toString() || item.Name}
            renderItem={renderBook}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  bg_img: {
    flex: 1,
    width: "100%",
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

    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "70%",
    alignItems: "center",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    alignItems: "center",
    width: "60%",
    alignSelf: "center",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 8,
    marginBottom: 16,
    height: 48,
  },
  backButton: {
    padding: 4,
    marginRight: 4,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text2,
    paddingVertical: 0,
    paddingHorizontal: 8,
  },
  clearButton: {},
  clearText: {
    fontSize: 32,
    color: COLORS.placeholderText2,
    fontWeight: "300",
  },
  listContent: {
    paddingTop: 8,
  },
  title: {
    fontSize: 16,
    color: COLORS.text2,
    fontFamily: typography.fontFamily.bold,
  },
  space_22: {
    marginTop: 22,
  },
  space_8: {
    marginTop: 8,
  },
  bookItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    marginBottom: 12,
  },
  bookImage: {
    width: 101,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: "#eee",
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
    width: 101,
  },
  bookInfo: {
    flex: 1,
  },
  bookName: {
    fontSize: 16,
    color: COLORS.placeholderText2,
    marginBottom: 2,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  bookAuthor: {
    fontSize: 14,
    color: COLORS.text2,
  },
  foundText: {
    fontSize: 14,
    color: COLORS.text2,
    marginBottom: 8,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  highlight: {
    color: COLORS.black,
  },
  noHighlight: {
    color: COLORS.modalTextDesc,
    fontFamily: typography.fontFamilySecondary.medium,
  },
});

export default Search;
