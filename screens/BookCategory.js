import React from "react";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { View, Text, TouchableOpacity, Image, FlatList } from "react-native";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import { em, hm } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import Library from "./Library";
import _ from "underscore";
import config from "../config.json";
import common from "../services/common";
import coreService from "../services/coreService";
const imageURL = config.rapidServerPath + config.BookImagePath;
const userImagePath = config.rapidServerPath + config.UserImagePath;

function BookCategory({
  bookList,
  loggedUser,
  loggedUserData,
  latestBooks,
  upcomingBooks,
  bestSellerBooks,
  // purchasedBooks,
  // BSFamList,
  searchView,
}) {
  const navigation = useNavigation();
  const categoriesData = [
    {
      id: 1,
      categoryName: "Favorites",
    },
    {
      id: 2,
      categoryName: "New Release",
    },
    // {
    //   id: 3,
    //   categoryName: "Coming Soon",
    // },
  ];
  var [appDocPath] = React.useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );

  var [appBookPath] = React.useState(appDocPath + "book-photos/");
  var [appRecPath] = React.useState(appDocPath + "Recordings/");
  const [categories, setCategories] = React.useState(categoriesData);
  const [selectedCategory, setSelectedCategory] = React.useState(1);
  const [connFamily, setConnFamily] = React.useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [BSFamList, setBSFamList] = useState([]);
  var [criteria, setCriteria] = useState("");
  const [filteredBooks, setFilterData] = useState(bookList);
  // const [allFamilyIDs, setAllFamilyIDs] = useState([]);

  useEffect(() => {
    async function fetchData() {
      setFilterData(bookList);
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);
      // console.log("filteredBooks---  ", filteredBooks[0]);
      //  setFilterData(bookList);

      if (loggedUser) {
        const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
        setConnFamily(connFamilyInfo);
        await coreService.getAllBooks().then((res) => {
          //  const sortedBookList = res.sort((a, b) => a.Name.localeCompare(b.Name));
          const sortedBookList = _.sortBy(res, "Name");
          setFilterData(sortedBookList);
        });
        // console.log("Family Connections--- ", connFamilyInfo);
        if (connFamilyInfo.length > 0) {
          const familyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
          // setAllFamilyIDs(familyIDs);

          var csvFamilyIDs = familyIDs
            .map(function (d) {
              return JSON.stringify(d);
            })
            .join()
            .trim();

          getBookstoreFamilyList(csvFamilyIDs, loggedUser.token);
        }
      }
      // var result = purchasedBooks[0].map(a => a.FamilyID);
      // const combinedArrays = mergeArrays(BSFamList, connFamily);
      // setupFilter(bookList);
    }
    fetchData();
  }, [bookList]);

  const getBookstoreFamilyList = async (familyIDs, token) => {
    try {
      // BSFamList = await common.getAsyncVal("BookShelfFamilyList");
      // console.log("FAMILY LIST -", BSFamList);
      // if(!BSFamList)
      await coreService
        .getBookstoreFamilyList(familyIDs, token)
        .then((res) => {
          setBSFamList(res.data);
          //common.setAsyncVal("BookShelfFamilyList", res.data);
          //  console.log("BSFamList--  ", res.data);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  //SearchBar filter code
  const onChangeSearch = (retVal) => {
    setFilterData(retVal);
  };

  function updateSearch(criteria) {
    //  console.log("criteria in BStore--  ", criteria);

    if (criteria) {
      setCriteria(criteria);
      setFilterData(
        bookList.filter(
          (item) =>
            item.Name.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
    } else setFilterData(bookList);
  }

  function renderBookstore(list) {
    const renderItem = ({ item, index }) => {
      var filterItem = BSFamList.filter((o) => o.BookID == item.BookID);

      return (
        <View>
          {item.isPublished ? (
            <View style={{ marginLeft: 16 * em }}>
              {/* Book Cover */}

              <TouchableOpacity
                style={{
                  paddingRight: SIZES.padding,
                }}
                onPress={() =>
                  navigation.navigate("BookDetail", {
                    bookItem: item,
                    loggedUser: loggedUser,
                    loggedUserData: loggedUserData,
                    bookshelfData: filterItem[0],
                    parentScreen: "Bookstore",
                    bookList,
                    mode: "READ",
                    wishList: null,
                    familyID: loggedUserData ? loggedUserData.FamilyID : null,
                    showDemoOnly: true,
                  })
                }
              >
                <Image
                  key={item.BookID}
                  source={
                    bookList.find((key) => key.Name == item.Name)
                      ? //images.bookImages.find((key) => key.name == item.BookName)?
                        {
                          uri:
                            appBookPath +
                            bookList.find((key) => key.Name == item.Name)
                              .ImagePath +
                            //images.bookImages.find((key) => key.name == item.BookName).UID
                            "/COVERFRONT.jpg",
                        }
                      : {
                          uri: appBookPath + "defaultBook.jpg",
                        }
                  } // Or use require call directly
                  resizeMode="cover"
                  style={{
                    width: 150 * em,
                    height: 150 * em,
                    borderRadius: 20,
                    overflow: "hidden",
                  }}
                ></Image>
              </TouchableOpacity>

              {/* Family Avatar */}
              {/* <View
                style={{
                  flexDirection: "row",
                  marginHorizontal: 8 * em,
                  marginTop: 8 * em,
                }}
              >
                {_.filter(BSFamList, (o) => o.BookID === item.BookID).map(
                  (obj, j) =>
                    obj.FamilyID.split(", ").map((fam_id, avIndex) =>
                      _.filter(connFamily, (o) => o.FamilyID == fam_id).map(
                        (fm, i) => (
                          <View style={{ marginRight: 8 * em }} key={i}>                            
                            <TouchableOpacity
                              style={{
                                backgroundColor: COLORS.black,
                              }}
                              onPress={() => {
                                console.log(
                                  "Selected ITEM--  ",
                                  item.Name +
                                    "     " +
                                    avIndex +
                                    "     " +
                                    fm.FamilyAvatarID
                                );
                              }}
                            >
                              <Image
                                source={
                                  fm.FamilyAvatarID == 1 ||
                                  fm.FamilyAvatarID == null
                                    ? icons.family_icon
                                    : {
                                        uri:
                                          userImagePath +
                                          fm.FamilyAvatarID.trim(),
                                      }
                                }
                                style={{
                                  width: 30,
                                  height: 30,
                                  backgroundColor: COLORS.black,
                                  borderRadius: 30 / 2,
                                }}
                              />
                            </TouchableOpacity>
                          </View>
                        )
                      )
                    )
                )}
              </View> */}
            </View>
          ) : null}
        </View>
      );
    };

    return (
      <View style={{ flex: 1, marginTop: SIZES.paddingLow }}>
        {searchView ? (
          <Searchbar
            value={filteredBooks}
            updateSearch={updateSearch}
            onChangeText={onChangeSearch}
            style={{
              marginTop: -10 * hm,
              marginLeft: 17 * em,
              marginBottom: 35 * hm,
              width: SIZES.width,
              alignSelf: "flex-start",
            }}
            //  style={{ marginBottom: 8 * hm, alignSelf: "flex-start" }}
          />
        ) : null}
        <FlatList
          removeClippedSubviews={true}
          data={list}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.BookID}`}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    );
  }

  function renderCategoryHeader() {
    const renderItem = ({ item }) => {
      return (
        <TouchableOpacity
          style={{ flex: 1, marginLeft: SIZES.textFont }}
          onPress={() => setSelectedCategory(item.id)}
        >
          {selectedCategory == item.id && (
            <Text style={{ ...FONTS.h2, color: COLORS.royalBlue }}>
              {item.categoryName}
            </Text>
          )}
          {selectedCategory != item.id && (
            <Text style={{ ...FONTS.h2, color: COLORS.lightGray }}>
              {item.categoryName}
            </Text>
          )}
        </TouchableOpacity>
      );
    };

    return (
      <View style={{ flex: 1, paddingLeft: SIZES.padding }}>
        <FlatList
          removeClippedSubviews={true}
          data={categories}
          showsHorizontalScrollIndicator={false}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.id}`}
          horizontal
        />
      </View>
    );
  }

  function renderCategoryData(myBooks) {
    var books = [];
    books = { myBooks };
    let selectedCategoryBooks = categories.filter(
      (a) => a.id == selectedCategory
    );
    if (selectedCategoryBooks.length > 0) {
      books = selectedCategoryBooks[0].books;
    }

    const renderItem = ({ item }) => {
      var filterItem = BSFamList.filter((o) => o.BookID == item.BookID);
      //var imageLocalPath =  appBookPath + item.ImagePath + "/" + "COVERFRONT.jpg";
      var imageLocalPath =
        "file://" +
        RNBackgroundDownloader.directories.documents +
        "/" +
        "book-photos/" +
        item.ImagePath +
        "/" +
        "COVERFRONT.jpg";
      var defaultImagePath =
        "file://" +
        RNBackgroundDownloader.directories.documents +
        "/" +
        "book-photos/" +
        item.ImagePath +
        "/" +
        "defaultBook.jpg";
      return (
        <>
          {item.isPublished ? (
            <View
              style={{
                marginVertical: SIZES.base,
                marginLeft: SIZES.paddingLow,
              }}
            >
              <TouchableOpacity
                style={{ flex: 1, flexDirection: "row" }}
                onPress={() =>
                  navigation.navigate("BookDetail", {
                    bookItem: item,
                    loggedUser: loggedUser,
                    loggedUserData: loggedUserData,
                    bookshelfData: filterItem[0],
                    bookList,
                    parentScreen: "Bookstore", // parentScreen: "Home",   // From ParentHome also
                    mode: "READ",
                    wishList: null,
                    familyID: loggedUserData ? loggedUserData.FamilyID : null,
                    showDemoOnly: true,
                  })
                }
              >
                {/* Book Cover */}
                <Image
                  source={{
                    uri: item.ImagePath ? imageLocalPath : defaultImagePath,
                  }}
                  resizeMode="cover"
                  style={{
                    width: 150 * em,
                    // minWidth: 180,
                    height: 150 * em,
                    borderRadius: 20,
                  }}
                />

                <View style={{ flex: 1, marginLeft: SIZES.radius }}>
                  {/* Book name and author */}
                  <View>
                    <Text
                      style={{
                        paddingRight: SIZES.padding,
                        ...FONTS.h2,
                        color: COLORS.white,
                      }}
                    >
                      {item.Name}
                    </Text>
                    <Text style={{ ...FONTS.h3, color: COLORS.lightGray }}>
                      {/* item.author */}
                      {item.Language}
                    </Text>
                  </View>

                  {/* Book Info */}
                  <View
                    style={{ flexDirection: "row", marginTop: SIZES.radius }}
                  >
                    <Image
                      source={icons.page_filled_icon}
                      resizeMode="center"
                      style={{
                        width: 20,
                        height: 20,
                        tintColor: COLORS.lightGray,
                      }}
                    />
                    <Text
                      style={{
                        ...FONTS.body4,
                        color: COLORS.lightGray,
                        paddingHorizontal: SIZES.radius,
                      }}
                    >
                      {item.PageCount}
                    </Text>

                    <Image
                      source={icons.read_icon}
                      resizeMode="contain"
                      style={{
                        width: 20,
                        height: 20,
                        tintColor: COLORS.lightGray,
                      }}
                    />
                    <Text
                      style={{
                        ...FONTS.body4,
                        color: COLORS.lightGray,
                        paddingHorizontal: SIZES.radius,
                      }}
                    >
                      {item.Tags}
                    </Text>
                  </View>

                  {/* Genre */}
                  <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
                    <View
                      style={{
                        justifyContent: "center",
                        alignItems: "center",
                        padding: SIZES.base,
                        marginRight: SIZES.base,
                        backgroundColor: COLORS.darkGreen,
                        height: 40,
                        borderRadius: SIZES.radius,
                      }}
                    >
                      <Text
                        style={{ ...FONTS.body3, color: COLORS.lightGreen }}
                      >
                        {item.Category}
                      </Text>
                    </View>
                    {/*  {item.Category.includes("Outdoor") && (
                  <View
                    style={{
                      justifyContent: "center",
                      alignItems: "center",
                      padding: SIZES.base,
                      marginRight: SIZES.base,
                      backgroundColor: COLORS.darkGreen,
                      height: 40,
                      borderRadius: SIZES.radius,
                    }}
                  >
                    <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
                    {item.Category}
                    </Text>
                  </View>
                )} */}
                  </View>
                </View>
              </TouchableOpacity>

              {/* Bookmark Button */}
              {/* <TouchableOpacity
            style={{ position: "absolute", top: 5, right: 15 }}
            onPress={() => console.log("Bookmark")}
          >
            <Image
              source={icons.bookmark_icon}
              resizeMode="contain"
              style={{
                width: 25,
                height: 25,
                tintColor: COLORS.lightGray,
              }}
            />
          </TouchableOpacity> */}
            </View>
          ) : null}
        </>
      );
    };

    return (
      <View
        style={{
          flex: 1,
          marginTop: SIZES.radius,
          paddingLeft: SIZES.padding,
        }}
      >
        <FlatList
          removeClippedSubviews={true}
          data={myBooks}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.BookID}`}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      </View>
    );
  }

  function listByHeaders(selectedCategory) {
    switch (selectedCategory) {
      case 1:
        return <View>{renderCategoryData(bestSellerBooks)}</View>;
        break;
      case 2:
        return <View>{renderCategoryData(latestBooks)}</View>;
        break;
      case 3:
        return <View>{renderCategoryData(upcomingBooks)}</View>;
        break;

      default:
        return <View>{renderCategoryData(bookList)}</View>;
        break;
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ marginTop: 2 * hm }}>
        {/* Books Section */}
        {logUser ? (
          <View>{renderBookstore(filteredBooks)}</View>
        ) : (
          <View>
            <Library bookList={bookList} searchView={searchView} />
          </View>
        )}
        {/* Categories Section */}
        <View style={{ marginTop: SIZES.paddingLow }}>
          <View>{renderCategoryHeader()}</View>
          <View>{listByHeaders(selectedCategory)}</View>
        </View>
      </View>
    </View>
  );
}

export default BookCategory;
