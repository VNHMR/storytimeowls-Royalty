import React from "react";
import { useEffect, useState, Component } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  TouchableHighlight,
  StyleSheet,
  Image,
  ScrollView,
  VirtualizedList,
  FlatList,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRoute } from "@react-navigation/native";
import { BackHandler } from "react-native";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
// import MenuDrawer from "react-native-side-drawer";
// import DrawerItems from "../components/DrawerItems";
//import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { NavigationContainer } from "@react-navigation/native";
//import { createDrawerNavigator } from "@react-navigation/drawer";
// import ProfileManagement from "./ProfileManagement";
import Settings from "./Settings";
import config from "../config.json";
const imageURL = config.rapidServerPath + config.BookImagePath;
// import SelectMultiple from 'react-native-select-multiple'

let bookData = Singleton.getInstance();
//const Drawer = createDrawerNavigator();

const ReaderHome = ({ route, navigation }) => {
  //   var [state, setState] = useState({selectedFruits: []});
  //   var [selectedFruits, setSelectedFruits] = useState();
  //   const fruits = ['Apples', 'Oranges', 'Pears']
  // // --- OR ---
  // // const fruits = [
  // //   { label: 'Apples', value: 'appls' },
  // //   { label: 'Oranges', value: 'orngs' },
  // //   { label: 'Pears', value: 'pears' }
  // // ]
  // const renderLabel = (label, style) => {
  //   return (
  //     <View style={{flexDirection: 'row', alignItems: 'center'}}>
  //       <Image style={{width: 42, height: 42}} source={{uri: 'https://dummyimage.com/100x100/52c25a/fff&text=S'}} />
  //       <View style={{marginLeft: 10}}>
  //         <Text style={style}>{label}</Text>
  //       </View>
  //     </View>
  //   )
  // }
  // function OnSelectionsChange (selectedFruits) {
  //   // selectedFruits is array of { label, value }
  //   console.log("selectedFruits--- ", selectedFruits);
  //   setState({ selectedFruits });
  // }
  // return (
  //   <View>
  //     <SelectMultiple
  //       items={fruits}
  //       renderLabel={renderLabel}
  //       selectedItems={state.selectedFruits}
  //       onSelectionsChange={OnSelectionsChange} />
  //   </View>
  // )
  // ------------ACTUAL CODE---------------//
  // //const route = useRoute();
  // const profileData = {
  //   name: "Username",
  //   point: 200,
  // };
  // //const books = [];
  // // const {userData} = route.params;
  // const [bookList, setBooks] = React.useState([]);
  // const categoriesData = [
  //   {
  //     id: 1,
  //     categoryName: "My Books",
  //     books: bookList,
  //     //  books: [bookOtherWordsForHome, bookTheMetropolis, bookTheTinyDragon],
  //   },
  //   {
  //     id: 2,
  //     categoryName: "Reading Requests",
  //     books: bookList[1],
  //     //  books: [bookTheMetropolis],
  //   },
  //   {
  //     id: 3,
  //     categoryName: "Wish List",
  //     books: bookList[0],
  //     //  books: [bookTheTinyDragon],
  //   },
  // ];
  // var [state, setState] = useState();
  // const [searchValue, setSearchValue] = useState();
  // const [profile, setProfile] = React.useState(profileData);
  // const [categories, setCategories] = React.useState(categoriesData);
  // const [selectedCategory, setSelectedCategory] = React.useState(1);
  // //  const [showCart, setShowCart] = React.useState(true);
  // const onChangeSearch = (query) => setSearchValue(query);
  // React.useEffect(async () => {
  //   console.log("------------ Welcome Reader ----------");
  //   var userData = await common.getAsyncVal("LoggedUser"); // JSON.parse(await common.getAsyncVal("LoggedUser"));
  //   console.log("User Data---   ", userData);
  //   console.log("User Type ID---  ", userData.UserTypeID);
  //   getAllBooks();
  //   state = false;
  //   // if(userData.UserTypeID!=1){
  //   //   setShowCart(!showCart)
  //   // }
  //   // navigation.goBack("Home");
  //   // To Prevent go back
  //   // BackHandler.addEventListener('hardwareBackPress', () => true);
  //   //navigation.goBack(null);
  // }, []);
  // getAllBooks = async () => {
  //   try {
  //     var response = await coreService.getAllBooks();
  //     setBooks(response.data);
  //   } catch (err) {
  //     console.log("ERROR :" + err);
  //   }
  // };
  // const LineDivider = () => {
  //   return (
  //     <View style={{ width: 1, paddingVertical: 18 }}>
  //       <View
  //         style={{
  //           flex: 1,
  //           borderLeftColor: COLORS.lightGray,
  //           borderLeftWidth: 1,
  //         }}
  //       ></View>
  //     </View>
  //   );
  // };
  // function updateSearch(value) {
  //   // if (value == book_Data.Name) {
  //   //   console.log(value + book_Data.Name);
  //   // }
  // }
  // function renderMyBookSection(myBooks) {
  //   const renderItem = ({ item, index }) => {
  //     var imgURI = imageURL + item.ImagePath;
  //     return (
  //       <View style={{ marginLeft: 8 }}>
  //         {/* Book Cover */}
  //         {/* <Text style={{...FONTS.h3, color: COLORS.white}}>{imageURL + item.bookCover}</Text> */}
  //         <TouchableOpacity
  //           style={{
  //             paddingRight: SIZES.padding,
  //           }}
  //           onPress={() =>
  //             navigation.navigate("BookContent", { bookItem: item })
  //           }
  //         >
  //           <Image
  //             source={{ uri: imageURL + item.ImagePath }}
  //             resizeMode="cover"
  //             style={{
  //               marginLeft: SIZES.paddingLow,
  //               //  width: 180,
  //               minWidth: 180,
  //               height: 250,
  //               borderRadius: 20,
  //             }}
  //           />
  //         </TouchableOpacity>
  //         {/* Book Info */}
  //         <View style={{ marginLeft: SIZES.margin3 }}>
  //           <Text
  //             style={{
  //               marginTop: SIZES.radius,
  //               paddingRight: SIZES.padding,
  //               ...FONTS.h3,
  //               color: COLORS.white,
  //               maxWidth: 200 * em,
  //             }}
  //             numberOfLines={1}
  //           >
  //             {item.Name}
  //           </Text>
  //         </View>
  //         <View
  //           style={{
  //             marginLeft: SIZES.margin2,
  //             flexDirection: "row",
  //             alignItems: "center",
  //           }}
  //         >
  //           {/*  <TouchableOpacity
  //             onPress={() =>
  //               navigation.navigate("BookDetail", {
  //                 book: item,
  //                 bookList
  //               })
  //             }
  //           >
  //             <Image
  //               source={icons.download_icon}
  //               style={{
  //                 width: 30,
  //                 height: 30,
  //                 margin: 10,
  //                 // tintColor: COLORS.white,
  //               }}
  //             />
  //           </TouchableOpacity>
  //           <Image
  //             source={icons.cart_icon}
  //             style={{
  //               marginLeft: SIZES.radius,
  //               width: 30,
  //               height: 30,
  //               // tintColor: COLORS.lightGray,
  //             }}
  //           />*/}
  //         </View>
  //       </View>
  //     );
  //   };
  //   return (
  //     <View style={{ flex: 1 }}>
  //       {/* Header */}
  //       <View
  //         style={{
  //           paddingHorizontal: SIZES.padding,
  //           flexDirection: "row",
  //           justifyContent: "space-between",
  //         }}
  //       >
  //         <Text style={{ ...FONTS.h2, color: COLORS.white }}>
  //           All Book List
  //         </Text>
  //         <View
  //           style={{
  //             // paddingHorizontal: SIZES.padding,
  //             flexDirection: "row",
  //             justifyContent: "space-evenly",
  //           }}
  //         >
  //           <Searchbar
  //             value={searchValue}
  //             updateSearch={updateSearch}
  //             onChangeText={onChangeSearch}
  //             //style={{ marginright: 10*em }}
  //           />
  //           {/* <TouchableOpacity
  //             style={{
  //                 //borderRadius: SIZES.radius,
  //                 //borderColor: COLORS.white,
  //                 //borderWidth: 2,
  //                 //backgroundColor: COLORS.black /* marginTop: SIZES.base ,
  //               ...Platform.select({
  //                 ios: { zIndex: 350 },
  //                 android: { elevation: 300 },
  //               }),
  //             }}
  //             //  onPress={() => drawerOpen()}
  //             onPress={() => navigation.navigate("ProfileManagement")}
  //           >
  //             <Image
  //               source={icons.menu_icon}
  //               resizeMode="cover"
  //               style={{
  //                 width: 30,
  //                 height: 30,
  //                 backgroundColor: COLORS.black,
  //                 tintColor: COLORS.white,
  //               }}
  //             />
  //           </TouchableOpacity> */}
  //         </View>
  //       </View>
  //       {/* Books */}
  //       <View style={{ flex: 1, marginTop: SIZES.padding }}>
  //         <FlatList
  //           data={myBooks}
  //           renderItem={renderItem}
  //           keyExtractor={(item) => `${item.BookID}`}
  //           horizontal
  //           showsHorizontalScrollIndicator={false}
  //         />
  //       </View>
  //     </View>
  //   );
  //   return renderItem;
  // }
  // return (
  //   <View style={{ flex: 1, backgroundColor: COLORS.black }}>
  //     {/* Body Section */}
  //     <ScrollView style={{ marginTop: SIZES.radius }}>
  //       {/* Books Section */}
  //       <View>{renderMyBookSection(bookList)}</View>
  //     </ScrollView>
  //   </View>
  // );
};

export default ReaderHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    zIndex: 0,
  },
  animatedBox: {
    flex: 1,
    backgroundColor: "#38C8EC",
    padding: 10,
  },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F04812",
  },
});
