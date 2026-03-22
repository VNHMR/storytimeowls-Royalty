// import React from "react";
// import { useEffect, useState } from "react";
// import {
//   SafeAreaView,
//   View,
//   Text,
//   TouchableOpacity,
//   TouchableHighlight,
//   Image,
//   ScrollView,
//   VirtualizedList,
//   StyleSheet,
//   FlatList,
//   Modal,
// } from "react-native";
// import { BackHandler } from "react-native";
// import Singleton from "../services/SingletonService";
// import coreService from "../services/coreService";
// import { COLORS, FONTS, SIZES, icons, images } from "../constants";
// import { em, hm, W, H, RW, RH, PR } from "../constants/uivar";
// import Searchbar from "../components/Searchbar";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
// import RNFS from "react-native-fs";
// import Login from "./Login";
// import config from "../config.json";
// import _ from "underscore";
// const imageURL = config.rapidServerPath + config.BookImagePath;
// //import {renderAllBooksData} from "./RenderParent";
// import Library from "./Library";
// import ProfileManagement from "./ProfileManagement";
// import BookCategory from "./BookCategory";

// let bookData = Singleton.getInstance();
// var bookLocalFolder;
// //const userId = 213;
// const ParentHome = ({ navigation }) => {
//   var childItems;
//   const token = null;
//   const profileData = {
//     name: "Username",
//     point: 200,
//   };

//   //const books = [];
//   const [modalVisible, setModalVisible] = useState(false);
//   const [bookList, setBooks] = React.useState([]);
//   const [wishList, setWishList] = React.useState([]);
//   const [readRequestList, setReadRequestList] = React.useState([]);
//   var [loggedUser, setLoggedUser] = React.useState([]);
//   var [userData, setUserData] = React.useState([]);

//   const headersData = [
//     {
//       id: 1,
//       Title: "All Books",
//       Data: bookList[0],

//       //  books: [bookOtherWordsForHome, bookTheMetropolis, bookTheTinyDragon],
//     },
//     {
//       id: 2,
//       Title: "Wishlist",
//       Data: bookList[1],
//       //  books: [bookTheMetropolis],
//     },
//     {
//       id: 3,
//       Title: "Read Request",
//       Data: bookList,
//       //  books: [bookTheTinyDragon],
//     },
//     {
//       id: 4,
//       Title: "Profile",
//       Data: [],
//       //  books: [bookTheTinyDragon],
//     },
//   ];

//   const [filteredBooks, setFilterData] = useState();
//   const [profile, setProfile] = React.useState(profileData);
//   const [headers, setHeaders] = React.useState(headersData);
//   const [selectedHeader, setSelectedHeader] = React.useState(1);
//   const onChangeSearch = (retVal) => setFilterData(retVal);

//   useEffect(async () => {
//     setLoggedUser(JSON.parse(await common.getAsyncVal("LoggedUser")));
//     setUserData(JSON.parse(await common.getAsyncVal("LoggedUserData")));
//     getAllReadRequest(userData.UserID);
//     getAllWishlist(userData.UserID);

//     if (!(await common.getAsyncVal("RESOLUTION"))) getBestResolution();

//     bookLocalFolder =
//       "file://" +
//       RNBackgroundDownloader.directories.documents +
//       "/book-photos/";
//     // To Prevent go back
//     // BackHandler.addEventListener('hardwareBackPress', () => true);
//     //navigation.goBack(null);
//   }, []);

//   getBestResolution = async () => {
//     try {
//       console.log("PR - " + PR + " RW" + RW + " AND RH -" + RH);
//       await coreService
//         .getResolution(RW + "X" + RH)
//         .then((res) => {
//           console.log("INCOMING - " + JSON.stringify(res));
//           console.log(res.data[0]["RESOLUTION"].split('"')[1]);
//           AsyncStorage.setItem(
//             "RESOLUTION",
//             JSON.stringify(res.data[0]["RESOLUTION"]).split('"')[1]
//           );
//           getAllBooks(userData.UserID);
//           console.log("LOCAL - " + common.getAsyncVal("RESOLUTION"));
//         })
//         .catch((err) => console.log(err));
//     } catch (err) {
//       console.log("ERROR :" + err);
//     }
//   };

//   var book_Data = [];
//   getAllBooks = async () => {
//     var response = await coreService
//       .getAllBooks()
//       .then((res) => {
//         //console.log("RESPONSE DATA - GETALLBOOKS -" + res.data);
//         setBooks(res.data);
//         setFilterData(res.data);
//       })
//       .catch((err) => console.log("ERROR :" + err));
//   };

//   getAllReadRequest = async (userID) => {
//     try {
//       //code For User Id
//       await coreService
//         .getAllReadRequest(userID, loggedUser.token)
//         .then((res) => {
//           console.log(
//             "RESPONSE DATA - GET ALL READ REQUEST -" + JSON.stringify(res)
//           );
//           setReadRequestList(res.data);
//         })
//         .catch((err) => console.log(err));
//     } catch (err) {
//       console.log("ERROR :" + err);
//     }
//   };

//   getAllWishlist = async (userID) => {
//     try {
//       var response = await coreService
//         .getAllWishlist(userID, loggedUser.token)
//         .then((res) => {
//           console.log(
//             "RESPONSE DATA - GET WISH LIST DATA -" + JSON.stringify(res)
//           );
//           setWishList(res.data);
//         })
//         .catch((err) => console.log(err));
//     } catch (err) {
//       console.log("ERROR :" + err);
//     }
//   };

//   var logout = async () => {
//     await AsyncStorage.clear();
//     if (await RNFS.exists(bookLocalFolder)) {
//       console.log("Folder to delete", bookLocalFolder);
//       RNFS.unlink(bookLocalFolder);
//     }
//     // setLoginState(false);
//     var loggedUserPost = JSON.parse(await common.getAsyncVal("LoggedUser"));
//     console.log("Is User Logged-in ---   ", loggedUserPost);
//     alert("You are Logged-out");
//     //setItem("LoggedUser", JSON.stringify(loginResponse.data));
//   };

//   const LineDivider = () => {
//     return (
//       <View style={{ width: 1, paddingVertical: 18 }}>
//         <View
//           style={{
//             flex: 1,
//             borderLeftColor: COLORS.lightGray,
//             borderLeftWidth: 1,
//           }}
//         ></View>
//       </View>
//     );
//   };

//   // SearchBar filter code
//   function updateSearch(criteria, book_Data) {
//     if (criteria) {
//       setFilterData(
//         bookList.filter((item) =>
//           item.Name.toUpperCase().includes(criteria.toUpperCase())
//         )
//       );
//     } else setFilterData(bookList);
//   }

//   function renderTitle() {
//     return (
//       <View style={{ flex: 1, marginTop: 32 * hm }}>
//         {/* Header */}

//         <View
//           style={{
//             paddingHorizontal: SIZES.padding,
//             flexDirection: "row",
//             justifyContent: "space-between",
//           }}
//         >
//           <View
//             style={{
//               flex: 1,
//               flexDirection: "row",
//               alignItems: "flex-end",
//               justifyContent: "flex-end",
//               // marginLeft:32*em,
//               // backgroundColor:COLORS.lightGray4
//             }}
//           >
//             <Searchbar
//               value={filteredBooks}
//               updateSearch={updateSearch}
//               onChangeText={onChangeSearch}
//               style={{ marginright: 10 * em, width: 250 * em }}
//             />
//             {/* Modal code here */}
//             <View
//               style={{
//                 flex: 1, //backgroundColor: COLORS.lightBlue,// width:100
//               }}
//             >
//               {/*  <Modal
//                 style={{
//                   ...Platform.select({
//                     ios: { zIndex: 480 },
//                     android: { elevation: 400 },
//                   }),
//                   color: "white",
//                 }}
//                 animationType="fade"
//                 transparent={true}
//                 supportedOrientations={["portrait", "landscape"]}
//                 visible={modalVisible}
//                 onRequestClose={() => {
//                   setModalVisible(!modalVisible);
//                 }}
//               >
//                 <View style={styles.centeredView}>
//                   <View style={styles.modalView}>
//                     <TouchableOpacity
//                       onPress={() => {
//                         setModalVisible(!modalVisible);
//                       }}
//                     >
//                       <Image
//                         source={icons.close_icon}
//                         style={{
//                           // backgroundColor:COLORS.darkRed,
//                           alignSelf: "flex-end",
//                           //marginBottom: 8*em,
//                           width: 20,
//                           height: 20,
//                           tintColor: COLORS.white,
//                         }}
//                       />
//                     </TouchableOpacity>
//                     <TouchableOpacity
//                       onPress={() => {
//                         console.log("Modal Clicked");
//                         // navigation.navigate("ChildrenHome");
//                         navigation.navigate("ChildrenList");
//                         setModalVisible(!modalVisible);
//                       }}
//                     >
//                       <View
//                         style={{
//                           display: "flex",
//                           flexWrap: "wrap",
//                           flexDirection: "column",
//                         }}
//                       >
//                         {familyArray.map((item, index) => (
//                           <View
//                             key={index}
//                             style={[
//                               styles.modalItem,
//                               { backgroundColor: item.backgroundColor },
//                             ]}
//                           >
//                             <Image
//                               source={item.Avatar}
//                               style={{
//                                 marginLeft: 4,
//                                 width: 30,
//                                 height: 30,
//                                 tintColor: COLORS.white,
//                               }}
//                             />
//                             <Text style={styles.modalText}>{item.Name}</Text>
//                           </View>
//                         ))}
//                       </View>
//                     </TouchableOpacity>
//                   </View>
//                 </View>
//               </Modal> */}
//               <TouchableOpacity
//                 style={{
//                   alignSelf: "flex-end",
//                   //  backgroundColor: COLORS.lightGray
//                   //  tintColor: COLORS.white,
//                 }}
//                 onPress={() => {
//                   //setModalVisible(true)
//                   navigation.navigate("ChildrenList");
//                 }}
//               >
//                 <Image
//                   source={icons.child_icon}
//                   style={{
//                     //  marginLeft: SIZES.radius,
//                     width: 30,
//                     height: 30,
//                     backgroundColor: COLORS.black,
//                     //  tintColor: COLORS.white,
//                   }}
//                 />
//               </TouchableOpacity>
//             </View>
//             <TouchableOpacity
//               style={{
//                 marginLeft: SIZES.base,
//                 marginRight: SIZES.base,
//                 backgroundColor: COLORS.black,
//                 // ...Platform.select({
//                 //   ios: { zIndex: 350 },
//                 //   android: { elevation: 300 },
//                 // }),
//               }}
//               //  onPress={() => drawerOpen()}
//               onPress={() => alert("Cart is Under-Construction...  ;-)")}
//             >
//               <Image
//                 source={icons.cart_icon}
//                 resizeMode="cover"
//                 style={{
//                   width: 30,
//                   height: 30,
//                   backgroundColor: COLORS.black,
//                   tintColor: COLORS.white,
//                 }}
//               />
//             </TouchableOpacity>
//             {/* <TouchableOpacity
//               style={{
//                 marginLeft: 2,
//                 backgroundColor: COLORS.black,
//                 marginRight: SIZES.base,
//                 // ...Platform.select({
//                 //   ios: { zIndex: 350 },
//                 //   android: { elevation: 300 },
//                 // }),
//               }}
//               //  onPress={() => drawerOpen()}
//               onPress={() => navigation.navigate("ProfileManagement")}
//             >
//               <Image
//                 source={icons.menu_icon}
//                 resizeMode="cover"
//                 style={{
//                   width: 30,
//                   height: 30,
//                   backgroundColor: COLORS.black,
//                   tintColor: COLORS.white,
//                 }}
//               />
//             </TouchableOpacity> */}
//             <TouchableOpacity
//               style={{
//                 marginLeft: 2,
//                 backgroundColor: COLORS.black,
//                 // ...Platform.select({
//                 //   ios: { zIndex: 350 },
//                 //   android: { elevation: 300 },
//                 // }),
//               }}
//               //  onPress={() => drawerOpen()}
//               onPress={() => {
//                 logout();
//                 navigation.navigate("Home");
//               }}
//             >
//               <Image
//                 source={icons.shutdown_icon}
//                 resizeMode="cover"
//                 style={{
//                   width: 30,
//                   height: 30,
//                   backgroundColor: COLORS.black,
//                   tintColor: COLORS.white,
//                 }}
//               />
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   }

//   // function renderMyBookSection(myBooks, token) {
//   //   const renderItem = ({ item, index }) => {
//   //     var imgURI = imageURL + item.ImagePath;
//   //     return (
//   //       <View style={{ marginLeft: 8 }}>
//   //         {/* Book Cover */}
//   //         {/* <Text style={{...FONTS.h3, color: COLORS.white}}>{imageURL + item.bookCover}</Text> */}
//   //         <TouchableOpacity
//   //           style={{
//   //             paddingRight: SIZES.padding,
//   //           }}
//   //           onPress={() => navigation.navigate("BookDetail", { bookItem: item })
//   //            // navigation.navigate("BookContent", { bookItem: item })
//   //           }
//   //         >
//   //           <Image
//   //             source={{ uri: imageURL + item.ImagePath }}
//   //             resizeMode="cover"
//   //             style={{
//   //               marginLeft: SIZES.paddingLow,
//   //              //   width: 180,
//   //               minWidth: 180,
//   //               height: 180,
//   //               borderRadius: 20,
//   //             }}
//   //           />
//   //         </TouchableOpacity>
//   //         {/* Book Info */}
//   //         <View style={{ marginLeft: SIZES.margin3 }}>
//   //           <Text
//   //             style={{
//   //               marginTop: SIZES.radius,
//   //               paddingRight: SIZES.padding,
//   //               ...FONTS.h3,
//   //               color: COLORS.white,
//   //               maxWidth: 200 * em,
//   //             }}
//   //             numberOfLines={1}
//   //           >
//   //             {item.Name}
//   //           </Text>
//   //         </View>
//   //         <View
//   //           style={{
//   //             flexDirection: "row",
//   //             alignItems: "center",
//   //             marginLeft: SIZES.margin2,
//   //           }}
//   //         >
//   //           <TouchableOpacity
//   //             onPress={() =>
//   //               navigation.navigate("BookContent", {
//   //                 bookItem: item,
//   //               })
//   //             }
//   //           >
//   //             <Image
//   //               source={icons.download_icon}
//   //               style={{
//   //                 width: 30,
//   //                 height: 30,
//   //                 margin: 10,
//   //                 // tintColor: COLORS.white,
//   //               }}
//   //             />
//   //           </TouchableOpacity>

//   //           <Image
//   //             source={icons.cart_icon}
//   //             style={{
//   //               marginLeft: SIZES.radius,
//   //               width: 30,
//   //               height: 30,
//   //             }}
//   //           />
//   //         </View>
//   //       </View>
//   //     );
//   //   };

//   //   return (
//   //     <View style={{ flex: 1 }}>
//   //       {/* Header */}
//   //       {/*  <View
//   //         style={{
//   //           paddingHorizontal: SIZES.paddingLow,
//   //           flexDirection: "row",
//   //           justifyContent: "space-between",
//   //         }}
//   //       >
//   //         <Text style={{ ...FONTS.h2, color: COLORS.white }}>
//   //           Family Book Shelf
//   //         </Text>
//   //         <View
//   //           style={{
//   //             // paddingHorizontal: SIZES.padding,
//   //             flexDirection: "row",
//   //             justifyContent: "space-between",
//   //           }}
//   //         >
//   //           <Searchbar
//   //             value={filteredBooks}
//   //             updateSearch={updateSearch}
//   //             onChangeText={onChangeSearch}
//   //             style={{ marginTop: 0 * em }}
//   //           />
//   //           <TouchableOpacity
//   //             onPress={() => navigation.navigate("Login")}
//   //             //  onPress={() => navigation.navigate("GuestReaderInvite")}
//   //           >
//   //             <Image
//   //               source={icons.user_icon}
//   //               resizeMode="cover"
//   //               style={{
//   //                 width: 45 * em,
//   //                 height: 85 * hm,
//   //                 backgroundColor: "white",
//   //               }}
//   //             />
//   //           </TouchableOpacity>
//   //         </View>
//   //       </View> */}

//   //       {/* Books */}
//   //       <View style={{ flex: 1, marginTop: SIZES.padding }}>
//   //         <FlatList
//   //           data={myBooks}
//   //           renderItem={renderItem}
//   //           keyExtractor={(item) => item.BookID}
//   //           horizontal
//   //           showsHorizontalScrollIndicator={false}
//   //         />
//   //       </View>
//   //     </View>
//   //   );
//   //   return renderItem;
//   // }

//   function renderHeaders() {
//     const renderItem = ({ item }) => {
//       return (
//         <TouchableOpacity
//           style={{ flex: 1, marginRight: SIZES.padding }}
//           onPress={() => setSelectedHeader(item.id)}
//         >
//           {selectedHeader == item.id && (
//             <Text style={{ ...FONTS.h2, color: COLORS.white }}>
//               {item.Title}
//             </Text>
//           )}
//           {selectedHeader != item.id && (
//             <Text style={{ ...FONTS.h2, color: COLORS.lightGray }}>
//               {item.Title}
//             </Text>
//           )}
//         </TouchableOpacity>
//       );
//     };

//     return (
//       <View style={{ flex: 1, paddingLeft: SIZES.padding }}>
//         <FlatList
//           data={headers}
//           showsHorizontalScrollIndicator={false}
//           renderItem={renderItem}
//           keyExtractor={(item) => item.id}
//           horizontal
//         />
//       </View>
//     );
//   }

//   var headerDataRR = _.keys(
//     _.countBy(readRequestList, function (readRequestList) {
//       return readRequestList.BookName;
//     })
//   );

//   function renderReadRequestData(myBooks) {
//     var books = [];
//     books = { myBooks };
//     // console.log("Category Book data---- ",books);

//     let selectedHeaders = headers.filter((a) => a.id == selectedHeader);

//     if (selectedHeaders.length > 0) {
//       books = selectedHeaders[0].Data;
//     }

//     const renderItem = ({ item }) => {
//       return (
//         <View style={{ marginVertical: SIZES.base }}>
//           <TouchableOpacity
//             style={{ flex: 1, flexDirection: "row" }}
//             onPress={() =>
//               navigation.navigate("BookContent", { bookItem: item })
//             }
//           >
//             {/* Book Cover */}
//             <Image
//               //source={require('../assets/images/the_metropolist.jpg')}
//               source={{
//                 uri: imageURL + item.ImagePath,
//               }}
//               resizeMode="cover"
//               style={{ width: 100, height: 150, borderRadius: 10 }}
//             />

//             <View style={{ flex: 1, marginLeft: SIZES.radius }}>
//               {/* Book name and author */}
//               <View>
//                 <Text
//                   style={{
//                     paddingRight: SIZES.padding,
//                     ...FONTS.h2,
//                     color: COLORS.white,
//                   }}
//                 >
//                   {item.BookName}
//                 </Text>
//                 <Text style={{ ...FONTS.h3, color: COLORS.lightGray }}>
//                   {/* item.author */}
//                   {item.CreatedByName}
//                 </Text>
//               </View>

//               {/* Book Info */}
//               <View style={{ flexDirection: "row", marginTop: SIZES.radius }}>
//                 <Image
//                   source={icons.page_filled_icon}
//                   resizeMode="center"
//                   style={{
//                     width: 20,
//                     height: 20,
//                     tintColor: COLORS.lightGray,
//                   }}
//                 />
//                 <Text
//                   style={{
//                     ...FONTS.body4,
//                     color: COLORS.lightGray,
//                     paddingHorizontal: SIZES.radius,
//                   }}
//                 >
//                   {item.CreateDate}
//                 </Text>

//                 <Image
//                   source={icons.read_icon}
//                   resizeMode="contain"
//                   style={{
//                     width: 20,
//                     height: 20,
//                     tintColor: COLORS.lightGray,
//                   }}
//                 />
//                 <Text
//                   style={{
//                     ...FONTS.body4,
//                     color: COLORS.lightGray,
//                     paddingHorizontal: SIZES.radius,
//                   }}
//                 >
//                   {item.Comments}
//                 </Text>
//               </View>

//               {/* Genre */}
//               <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
//                 <View
//                   style={{
//                     justifyContent: "center",
//                     alignItems: "center",
//                     padding: SIZES.base,
//                     marginRight: SIZES.base,
//                     backgroundColor: COLORS.darkGreen,
//                     height: 40,
//                     borderRadius: SIZES.radius,
//                   }}
//                 >
//                   <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
//                     {item.Comments}
//                   </Text>
//                 </View>
//                 {/*  {item.Category.includes("Outdoor") && (
//                   <View
//                     style={{
//                       justifyContent: "center",
//                       alignItems: "center",
//                       padding: SIZES.base,
//                       marginRight: SIZES.base,
//                       backgroundColor: COLORS.darkGreen,
//                       height: 40,
//                       borderRadius: SIZES.radius,
//                     }}
//                   >
//                     <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
//                     {item.Category}
//                     </Text>
//                   </View>
//                 )} */}
//               </View>
//             </View>
//           </TouchableOpacity>

//           {/* Bookmark Button */}
//           {/*  <TouchableOpacity
//             style={{ position: "absolute", top: 5, right: 15 }}
//             onPress={() => console.log("Bookmark")}
//           >
//             <Image
//               source={icons.bookmark_icon}
//               resizeMode="contain"
//               style={{
//                 width: 25,
//                 height: 25,
//                 tintColor: COLORS.lightGray,
//               }}
//             />
//           </TouchableOpacity> */}
//         </View>
//       );
//     };

//     return (
//       <View
//         style={{
//           flex: 1,
//           marginTop: SIZES.radius,
//           paddingLeft: SIZES.padding,
//         }}
//       >
//         {/* <FlatList
//           data={myBooks}
//           renderItem={renderItem}
//           keyExtractor={(item) => item.BookID}
//           showsVerticalScrollIndicator={false}
//         /> */}

//         {headerDataRR.map((itemm, index) => (
//           <View style={{ marginVertical: SIZES.base }}>
//             <TouchableOpacity
//               style={{ flex: 1, flexDirection: "row" }}
//               onPress={
//                 (() =>
//                   navigation.navigate("BookDetail", {
//                     bookItem: readRequestList.filter(
//                       (readRequestList) => readRequestList.BookName == itemm
//                     )[0],
//                   }),
//                 console.log("bookItem ---  ", itemm))
//               }
//             >
//               {/* Book Cover */}
//               <Image
//                 // source={require('../assets/images/heroes.png')}
//                 source={{
//                   uri:
//                     imageURL +
//                     readRequestList.filter(
//                       (readRequestList) => readRequestList.BookName == itemm
//                     )[0].ImagePath,
//                 }}
//                 resizeMode="cover"
//                 style={{
//                   //marginLeft: SIZES.paddingLow,
//                   //   width: 180,
//                   minWidth: 180,
//                   height: 180,
//                   borderRadius: 20,
//                 }}
//               />

//               <View style={{ flex: 1, marginLeft: SIZES.radius }}>
//                 {/* Book name and author */}
//                 <View>
//                   <Text
//                     style={{
//                       paddingRight: SIZES.padding,
//                       ...FONTS.h2,
//                       color: COLORS.white,
//                     }}
//                   >
//                     {itemm}
//                   </Text>

//                   <View
//                     style={{
//                       flexDirection: "row",
//                     }}
//                   >
//                     {_.filter(readRequestList, (o) => o.BookName === itemm).map(
//                       (obj, j) => (
//                         <Text
//                           style={{
//                             ...FONTS.h3,
//                             color: COLORS.lightGray,
//                             marginHorizontal: 8,
//                           }}
//                         >
//                           {/* item.author */}
//                           {obj.CreatedForName}
//                         </Text>
//                       )
//                     )}
//                   </View>
//                 </View>

//                 {/* Book Info */}
//                 {/*  <View style={{ flexDirection: "row", marginTop: SIZES.radius }}>
//                   <Image
//                     source={icons.page_filled_icon}
//                     resizeMode="center"
//                     style={{
//                       width: 20,
//                       height: 20,
//                       tintColor: COLORS.lightGray,
//                     }}
//                   />
//                   <Text
//                     style={{
//                       ...FONTS.body4,
//                       color: COLORS.lightGray,
//                       paddingHorizontal: SIZES.radius,
//                     }}
//                   >
//                     {item.CreateDate}
//                   </Text>

//                   <Image
//                     source={icons.read_icon}
//                     resizeMode="contain"
//                     style={{
//                       width: 20,
//                       height: 20,
//                       tintColor: COLORS.lightGray,
//                     }}
//                   />
//                   <Text
//                     style={{
//                       ...FONTS.body4,
//                       color: COLORS.lightGray,
//                       paddingHorizontal: SIZES.radius,
//                     }}
//                   >
//                     {item.Comments}
//                   </Text>
//                 </View> */}

//                 {/* Genre */}
//                 {/*  <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
//                   <View
//                     style={{
//                       justifyContent: "center",
//                       alignItems: "center",
//                       padding: SIZES.base,
//                       marginRight: SIZES.base,
//                       backgroundColor: COLORS.darkGreen,
//                       height: 40,
//                       borderRadius: SIZES.radius,
//                     }}
//                   >
//                     <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
//                       {item.Comments}
//                     </Text>
//                   </View>

//                 </View> */}
//               </View>
//             </TouchableOpacity>

//             {/* Bookmark Button */}
//             {/*  <TouchableOpacity
//               style={{ position: "absolute", top: 5, right: 15 }}
//               onPress={() => console.log("Bookmark")}
//             >
//               <Image
//                 source={icons.bookmark_icon}
//                 resizeMode="contain"
//                 style={{
//                   width: 25,
//                   height: 25,
//                   tintColor: COLORS.lightGray,
//                 }}
//               />
//             </TouchableOpacity> */}
//           </View>
//         ))}
//       </View>
//     );
//   }

//   var headerData = _.keys(
//     _.countBy(wishList, function (wishList) {
//       return wishList.BookName;
//     })
//   );

//   function renderWishlistData(myWishList) {
//     var books = [];
//     var wishListData = { myWishList };
//     // console.log("Headers data---- ",books);

//     // let selectedHeaders = categories.filter(
//     //   (a) => a.id == selectedHeaders
//     // );

//     if (selectedHeader.length > 0) {
//       wishListData = headers.filter((a) => a.id == selectedHeader)[0].Data;
//     }

//     // const renderItem = ({ item }) => {
//     //   return (
//     //     <View>
//     //       {headerData.map((itemm, index) => (
//     //         <View style={{ marginVertical: SIZES.base }}>
//     //           <TouchableOpacity
//     //             style={{ flex: 1, flexDirection: "row" }}
//     //             onPress={() =>
//     //               navigation.navigate("BookContent", {
//     //                 bookItem: item,
//     //               })
//     //             }
//     //           >
//     //             {/* Book Cover */}
//     //             <Image
//     //               //source={require('../assets/images/heroes.png')}
//     //               source={{
//     //                 uri: imageURL + item.ImagePath,
//     //               }}
//     //               resizeMode="cover"
//     //               style={{ width: 100, height: 150, borderRadius: 10 }}
//     //             />

//     //             <View style={{ flex: 1, marginLeft: SIZES.radius }}>
//     //               {/* Book name and author */}
//     //               <View>
//     //                 <Text
//     //                   style={{
//     //                     paddingRight: SIZES.padding,
//     //                     ...FONTS.h2,
//     //                     color: COLORS.white,
//     //                   }}
//     //                 >
//     //                   {itemm}
//     //                 </Text>

//     //                 <View
//     //                   style={{
//     //                     flexDirection: "row",
//     //                   }}
//     //                 >
//     //                   {_.filter(wishList, (o) => o.BookName === itemm).map(
//     //                     (obj, j) => (
//     //                       <Text
//     //                         style={{
//     //                           ...FONTS.h3,
//     //                           color: COLORS.lightGray,
//     //                           marginHorizontal: 8,
//     //                         }}
//     //                       >
//     //                         {/* item.author */}
//     //                         {obj.CreatedByName}
//     //                       </Text>
//     //                     )
//     //                   )}
//     //                 </View>
//     //               </View>

//     //               {/* Book Info */}
//     //               {/*  <View style={{ flexDirection: "row", marginTop: SIZES.radius }}>
//     //             <Image
//     //               source={icons.page_filled_icon}
//     //               resizeMode="center"
//     //               style={{
//     //                 width: 20,
//     //                 height: 20,
//     //                 tintColor: COLORS.lightGray,
//     //               }}
//     //             />
//     //             <Text
//     //               style={{
//     //                 ...FONTS.body4,
//     //                 color: COLORS.lightGray,
//     //                 paddingHorizontal: SIZES.radius,
//     //               }}
//     //             >
//     //               {item.CreateDate}
//     //             </Text>

//     //             <Image
//     //               source={icons.read_icon}
//     //               resizeMode="contain"
//     //               style={{
//     //                 width: 20,
//     //                 height: 20,
//     //                 tintColor: COLORS.lightGray,
//     //               }}
//     //             />
//     //             <Text
//     //               style={{
//     //                 ...FONTS.body4,
//     //                 color: COLORS.lightGray,
//     //                 paddingHorizontal: SIZES.radius,
//     //               }}
//     //             >
//     //               {item.Comments}
//     //             </Text>
//     //           </View>  */}

//     //               {/* Genre */}
//     //               {/*  <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
//     //             <View
//     //               style={{
//     //                 justifyContent: "center",
//     //                 alignItems: "center",
//     //                 padding: SIZES.base,
//     //                 marginRight: SIZES.base,
//     //                 backgroundColor: COLORS.darkGreen,
//     //                 height: 40,
//     //                 borderRadius: SIZES.radius,
//     //               }}
//     //             >
//     //               <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
//     //                 {item.Comments}
//     //               </Text>
//     //             </View>

//     //           </View> */}
//     //             </View>
//     //           </TouchableOpacity>

//     //           {/* Bookmark Button */}
//     //           {/*  <TouchableOpacity
//     //         style={{ position: "absolute", top: 5, right: 15 }}
//     //         onPress={() => console.log("Bookmark")}
//     //       >
//     //         <Image
//     //           source={icons.bookmark_icon}
//     //           resizeMode="contain"
//     //           style={{
//     //             width: 25,
//     //             height: 25,
//     //             tintColor: COLORS.lightGray,
//     //           }}
//     //         />
//     //       </TouchableOpacity> */}
//     //         </View>
//     //       ))}
//     //     </View>
//     //   );
//     // };

//     return (
//       <View
//         style={{
//           flex: 1,
//           marginTop: SIZES.radius,
//           paddingLeft: SIZES.padding,
//         }}
//       >
//         {/* <FlatList
//           data={myBooks}
//           renderItem={renderItem}
//           keyExtractor={(item) => item.BookID}
//           showsVerticalScrollIndicator={false}
//         /> */}

//         {headerData.map((itemm, index) => (
//           <View style={{ marginVertical: SIZES.base }}>
//             <TouchableOpacity
//               style={{ flex: 1, flexDirection: "row" }}
//               onPress={() =>
//                 navigation.navigate("BookDetail", {
//                   bookItem: wishList.filter(
//                     (wishList) => wishList.BookName == itemm
//                   )[0],
//                 })
//               }
//             >
//               {/* Book Cover */}
//               <Image
//                 // source={require('../assets/images/heroes.png')}
//                 source={{
//                   uri:
//                     imageURL +
//                     wishList.filter((wishList) => wishList.BookName == itemm)[0]
//                       .ImagePath,
//                 }}
//                 resizeMode="cover"
//                 style={{
//                   //marginLeft: SIZES.paddingLow,
//                   //   width: 180,
//                   minWidth: 180,
//                   height: 180,
//                   borderRadius: 20,
//                 }}
//               />

//               <View style={{ flex: 1, marginLeft: SIZES.radius }}>
//                 {/* Book name and author */}
//                 <View>
//                   <Text
//                     style={{
//                       paddingRight: SIZES.padding,
//                       ...FONTS.h2,
//                       color: COLORS.white,
//                     }}
//                   >
//                     {itemm}
//                   </Text>

//                   <View
//                     style={{
//                       flexDirection: "row",
//                     }}
//                   >
//                     {_.filter(wishList, (o) => o.BookName === itemm).map(
//                       (obj, j) => (
//                         <Text
//                           style={{
//                             ...FONTS.h3,
//                             color: COLORS.lightGray,
//                             marginHorizontal: 8,
//                           }}
//                         >
//                           {/* item.author */}
//                           {obj.CreatedByName}
//                         </Text>
//                       )
//                     )}
//                   </View>
//                 </View>

//                 {/* Book Info */}
//                 {/*  <View style={{ flexDirection: "row", marginTop: SIZES.radius }}>
//                   <Image
//                     source={icons.page_filled_icon}
//                     resizeMode="center"
//                     style={{
//                       width: 20,
//                       height: 20,
//                       tintColor: COLORS.lightGray,
//                     }}
//                   />
//                   <Text
//                     style={{
//                       ...FONTS.body4,
//                       color: COLORS.lightGray,
//                       paddingHorizontal: SIZES.radius,
//                     }}
//                   >
//                     {item.CreateDate}
//                   </Text>

//                   <Image
//                     source={icons.read_icon}
//                     resizeMode="contain"
//                     style={{
//                       width: 20,
//                       height: 20,
//                       tintColor: COLORS.lightGray,
//                     }}
//                   />
//                   <Text
//                     style={{
//                       ...FONTS.body4,
//                       color: COLORS.lightGray,
//                       paddingHorizontal: SIZES.radius,
//                     }}
//                   >
//                     {item.Comments}
//                   </Text>
//                 </View> */}

//                 {/* Genre */}
//                 {/*  <View style={{ flexDirection: "row", marginTop: SIZES.base }}>
//                   <View
//                     style={{
//                       justifyContent: "center",
//                       alignItems: "center",
//                       padding: SIZES.base,
//                       marginRight: SIZES.base,
//                       backgroundColor: COLORS.darkGreen,
//                       height: 40,
//                       borderRadius: SIZES.radius,
//                     }}
//                   >
//                     <Text style={{ ...FONTS.body3, color: COLORS.lightGreen }}>
//                       {item.Comments}
//                     </Text>
//                   </View>

//                 </View> */}
//               </View>
//             </TouchableOpacity>

//             {/* Bookmark Button */}
//             {/*  <TouchableOpacity
//               style={{ position: "absolute", top: 5, right: 15 }}
//               onPress={() => console.log("Bookmark")}
//             >
//               <Image
//                 source={icons.bookmark_icon}
//                 resizeMode="contain"
//                 style={{
//                   width: 25,
//                   height: 25,
//                   tintColor: COLORS.lightGray,
//                 }}
//               />
//             </TouchableOpacity> */}
//           </View>
//         ))}
//       </View>
//     );
//   }

//   function listByHeaders(selectedHeader) {
//     switch (selectedHeader) {
//       case 1:
//         // return <View>{renderMyBookSection(filteredBooks)}</View>;
//         return (
//           <View>
//             <BookCategory allBooks={filteredBooks} />
//           </View>
//         );
//         break;
//       case 2:
//         return <View>{renderWishlistData(wishList)}</View>;
//         break;
//       case 3:
//         return <View>{renderReadRequestData(readRequestList)}</View>;
//         break;
//       case 4:
//         return (
//           <View>
//             <ProfileManagement />
//           </View>
//         );
//         break;
//       default:
//         //renderAllBooksData([]);
//         return <View>{renderMyBookSection(filteredBooks)}</View>;
//         break;
//     }
//   }
//   return (
//     <View style={{ flex: 1, backgroundColor: COLORS.black }}>
//       {/* Header Section */}
//       <View style={{ height: 50 }}>{renderTitle()}</View>
//       <View style={{ height: 30, marginTop: SIZES.padding }}>
//         {renderHeaders()}
//       </View>
//       {/* Body Section */}
//       <ScrollView style={{ marginTop: 1 }}>
//         {/* Books Section */}
//         {/*   <View>{renderMyBookSection(filteredBooks)}</View> */}
//         {/* Categories Section */}
//         <View>{listByHeaders(selectedHeader)}</View>
//         {/* <View>{renderAllBooksData(filteredBooks)}</View> */}
//       </ScrollView>
//     </View>
//   );
// };

// export default GlobalFilter;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#fff",
//     alignItems: "center",
//     justifyContent: "center",
//     marginTop: 30,
//     zIndex: 0,
//   },
//   animatedBox: {
//     flex: 1,
//     backgroundColor: "#38C8EC",
//     padding: 10,
//   },
//   body: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#F04812",
//   },
//   modalText: {
//     paddingRight: 4,
//     paddingTop: 2,
//     paddingBottom: 2,
//     fontWeight: "bold",
//     color: COLORS.white,
//     margin: 4,
//   },
//   modalItem: {
//     display: "flex",
//     flexWrap: "wrap",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     padding: 4,
//     marginTop: 4,
//     marginBottom: 4,
//     marginRight: 8,
//     borderBottomWidth: 1,
//     borderRadius: 8,
//   },
//   centeredView: {
//     flex: 1,
//     justifyContent: "flex-start",
//     alignSelf: "flex-end",
//     alignItems: "center",
//     marginTop: SIZES.paddingLow,
//     marginEnd: SIZES.padding3,
//   },
//   modalView: {
//     margin: 20,
//     backgroundColor: COLORS.black,
//     borderRadius: 20,
//     padding: 16,
//     // alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.025,
//     shadowRadius: 2,
//     elevation: 2,
//   },
// });
