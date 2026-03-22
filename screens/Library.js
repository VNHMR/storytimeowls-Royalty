import React from "react";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  TouchableHighlight,
  Image,
  ScrollView,
  VirtualizedList,
  StyleSheet,
  FlatList,
  Platform,
  Modal,
  RefreshControl,
} from "react-native";
import { BackHandler } from "react-native";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Login from "./Login";
import config from "../config.json";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
const imageURL = config.rapidServerPath + config.BookImagePath;
// const localImageURL = "../assets/book-photos/"; //config.LocaImageURL;
import common from "../services/common";
export default function Library({ bookList, searchView }) {
  const navigation = useNavigation();
  var [userData, setUserData] = useState([]);
  const [filteredBooks, setFilterData] = useState(bookList);

  useEffect(() => {
    async function fetchData() {
      setFilterData(bookList);
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setUserData(loggedUserData);
    }
    fetchData();
  }, [bookList]);

  //SearchBar filter code
  const onChangeSearch = (retVal) => {
    setFilterData(retVal);
  };
  function updateSearch(criteria) {
    if (criteria) {
      //  setCriteria(criteria);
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

  const renderItem = ({ item, index }) => {
    var imageLocalPath =
      Platform.select({ ios: "", android: "file://" }) +
      RNBackgroundDownloader.directories.documents +
      "/" +
      "book-photos/" +
      item.ImagePath +
      "/" +
      "COVERFRONT.jpg";
    return (
      <>
        {item.isPublished ? (
          <View style={{ marginLeft: 8 }}>
            {/* Book Cover */}
            {/* <Text style={{...FONTS.h3, color: COLORS.white}}>{imageURL + item.bookCover}</Text> */}
            <TouchableOpacity
              style={{
                paddingRight: SIZES.padding,
              }}
              onPress={() =>
                navigation.navigate("BookDetail", {
                  bookItem: item,
                  bookList,
                  mode: "READ",
                  wishList: null,
                  parentScreen: "Home",
                  familyID: userData ? userData.FamilyID : null,
                })
              }
            >
              <Image
                source={{ uri: imageLocalPath }}
                resizeMode="cover"
                style={{
                  marginLeft: SIZES.paddingLow,
                  width: 180 * em,
                  // minWidth: 180,
                  height: 180 * em,
                  borderRadius: 20,
                }}
              />
            </TouchableOpacity>
            {/* Book Info */}
            <View style={{ marginLeft: SIZES.margin3 }}>
              <Text
                style={{
                  marginTop: SIZES.radius,
                  paddingRight: SIZES.padding,
                  ...FONTS.h3,
                  color: COLORS.white,
                  maxWidth: 180 * em,
                }}
                numberOfLines={1}
              >
                {item.Name}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginLeft: SIZES.margin2,
              }}
            >
              {/*  <TouchableOpacity
            onPress={() =>
              navigation.navigate("BookContent", {
                bookItem: item,
              })
            }
          >
            <Image
              source={icons.download_icon}
              style={{
                width: 30,
                height: 30,
                margin: 10,
                // tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity> 
              <TouchableOpacity
                onPress={() =>
                  common.showAlertMsg(
                    "Sorry!!!",
                    "Cart is Under-Construction...  ;-)",
                    "info",
                    3000
                  )
                }
              >
                <Image
                  source={icons.cart_icon}
                  style={{
                    marginLeft: SIZES.radius,
                    width: 30,
                    height: 30,
                  }}
                />
              </TouchableOpacity>*/}
            </View>
          </View>
        ) : null}
      </>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, marginTop: SIZES.paddingLow }}>
        {searchView ? (
          <Searchbar
            value={bookList}
            updateSearch={updateSearch}
            onChangeText={onChangeSearch}
            style={{
              marginTop: -10 * hm,
              marginLeft: 17 * em,
              marginBottom: 35 * hm,
              width: SIZES.width,
              alignSelf: "flex-start",
            }}
          />
        ) : null}
        <FlatList
          removeClippedSubviews={true}
          data={filteredBooks}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.BookID}`}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  textInput: {
    ...FONTS.h4,
    flex: 1,
    fontSize: 18,
    color: COLORS.lightGray4,
    paddingTop: 4 * hm,
    backgroundColor: COLORS.black,
    justifyContent: "center",
    // {color: COLORS.white, alignSelf:"center"}
  },
});
