import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  BackHandler,
} from "react-native";
import _ from "underscore";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons } from "../constants";
import { em, hm, H, W } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import BookCategory from "./BookCategory";
import config from "../config.json";

const imageURL = config.rapidServerPath + config.BookImagePath;

let bookData = Singleton.getInstance();

const Home = ({ navigation }) => {
  var [bookList, setBookList] = useState([]);
  var [filteredBooks, setFilterData] = useState();
  var [latestBooks, setLatestBooks] = useState([]);
  var [upcomingBooks, setUpcomingBooks] = useState([]);
  var [bestSellerBooks, setBestSellerBooks] = useState([]);
  var [searchView, setSearchView] = useState(false);
  var [resolution, setResolution] = useState();
  var [RH, setRH] = useState();
  var [RW, setRW] = useState();

  const onChangeSearch = (retVal) => setFilterData(retVal);
  var [loggedUser, setLoggedUser] = useState();
  useEffect(() => {
    fetchData();
  }, []);

  // Handle back button press - properly set up in useEffect
  useEffect(() => {
    const backAction = () => {
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => {
      backHandler.remove();
    };
  }, []);

  async function fetchData() {
    await common.getBestResolution();
    await common.removeKey("LoggedUser");
    await common.removeKey("LoggedUserData");

    resolution = await common.getAsyncVal("RESOLUTION");
    setResolution(await common.getAsyncVal("RESOLUTION"));
    console.log("Resolution-  ", resolution);

    RH = await common.getAsyncVal("RH");
    setRH(await common.getAsyncVal("RH"));
    RW = await common.getAsyncVal("RW");
    setRW(await common.getAsyncVal("RW"));

    console.log("RH   RW-  ", RH + "    " + RW);

    // getAllBooks Code
    await coreService.getAllBooks().then((res) => {
      var sortedBookList = _.sortBy(res, "Name");
      setBookList(sortedBookList);
      setFilterData(sortedBookList);

      // Filter Book Category on Tags
      var bsBooks = sortedBookList.filter((obj) =>
        obj.Tags.includes("Best Seller")
      );
      setBestSellerBooks(bsBooks);

      var newBooks = sortedBookList.filter((obj) =>
        obj.Tags.includes("The Latest")
      );
      setLatestBooks(newBooks);

      // var ucBooks = sortedBookList.filter((obj) =>
      //   obj.Tags.includes("Coming Soon")
      // );
      // setUpcomingBooks(ucBooks);
    });
  }

  // SearchBar filter code
  function updateSearch(criteria) {
    if (criteria) {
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

  function renderTitle() {
    return (
      <View style={{ flex: 1, marginTop: 20 * hm }}>
        <View
          style={{
            paddingHorizontal: SIZES.paddingLow,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.white,
              marginStart: 20 * em,
              marginRight: 20 * em,
            }}
          >
            Book Store
          </Text>
          <View
            style={{
              flexDirection: "row",
              //width: "auto",
              flex: 1,
              height: 80 * hm,
              marginLeft: SIZES.base,
              marginRight: SIZES.base * 2,
              alignSelf: "center",
              //flexWrap: "wrap",
              //height: RH <= 1200 ? H * 0.1 : "auto",
              backgroundColor: COLORS.royalBlue,
              borderRadius: 10,
              //flex: 1,
              //  paddingVertical: resolution <= "1280X800" ? SIZES.base : 0
              //paddingVertical: (RW <= 1280 && RH <= 800) ? SIZES.base : 4
            }}
          >
            <Text
              style={{
                //fontSize: RH <= 1200 ? SIZES.h3_3 : SIZES.h4_4,
                // fontSize: resolution <= "1920X1200" || "1280X800" ? SIZES.h3_3 : SIZES.h4_4,
                color: COLORS.white,
                //alignSelf: "flex-start",
                flexWrap: "wrap",
                flex: 1,
                //flexDirection: "row", //marginRight: 16 * em,
                //backgroundColor: COLORS.grouponGreen,
                //paddingHorizontal: RH <= 1200 ? SIZES.low : SIZES.base,
                paddingLeft: 8 * em,
                paddingRight: 8 * em,
                paddingVertical: 2,
              }}
            >
              Register for a free family sharing experience including
              personalized recordings.
            </Text>

            {/* <Text style={{ ...FONTS.h3, color: COLORS.white, 
          alignSelf:"flex-start", //marginRight: 16 * em,
          backgroundColor: COLORS.grouponGreen, 
          paddingHorizontal: SIZES.paddingLow}}>
             including personalized recordings.
          </Text> */}
          </View>
          <View
            style={{
              // alignItems:"flex-start",
              flexDirection: "row",
              justifyContent: "flex-end",
              // marginEnd: 16 * em,
            }}
          >
            <View
              style={{
                justifyContent: "center",
              }}
            >
              <TouchableOpacity
                style={{ alignSelf: "center" }}
                onPress={() => {
                  setSearchView(!searchView);
                }}
              >
                <Image
                  source={icons.search_icon}
                  style={{
                    marginRight: 9 * em,
                    // marginBottom: 1* em,
                    width: 29,
                    height: 29,
                    backgroundColor: COLORS.black,
                  }}
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={{ alignSelf: "center" }}
              onPress={() => {
                navigation.navigate("Login");
                setSearchView(false);
              }}
            >
              <Image
                source={icons.user_icon}
                resizeMode="cover"
                style={{
                  width: 40 * em,
                  height: 70 * hm,
                  backgroundColor: "white",
                  marginLeft: SIZES.paddingLow,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 80 * hm }}>{renderTitle()}</View>
      <ScrollView style={{ marginTop: SIZES.body3 }}>
        <View>
          <BookCategory
            bookList={filteredBooks}
            latestBooks={latestBooks}
            upcomingBooks={upcomingBooks}
            bestSellerBooks={bestSellerBooks}
            searchView={searchView}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  vwSearch: {
    // flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
    //marginRight: 8 * em,
    // backgroundColor: COLORS.primary,
    height: 30,
    width: 30,
  },
  icSearch: {
    alignSelf: "center",
    justifyContent: "center",
    padding: 2,
    marginTop: 4 * hm,
    // height: 35*hm,
    // width: 19*em,
    height: 20,
    width: 20,
    backgroundColor: COLORS.black,
  },
});
