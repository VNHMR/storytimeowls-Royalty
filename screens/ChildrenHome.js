import React from "react";
import { useState, useEffect } from "react";
import {
  View,
  //Modal,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  FlatList,
  Keyboard,
  BackHandler,
  ImageBackground,
} from "react-native";
import Modal from "react-native-modal";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import RNFS from "react-native-fs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Singleton from "../services/SingletonService";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import config from "../config.json";
import SelectListModal from "./SelectListModal";
import HomeBG from "../assets/images/home2960x1440.jpg";
//import FamilyListModal from "./FamilyListModal";

let bookData = Singleton.getInstance();

const imageURL = config.rapidServerPath + config.BookImagePath;

const ChildrenHome = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const { childData } = route.params;
  var [familyArray, setFamilyArray] = useState([]);
  var [childItems, setChildItems] = React.useState([0]);
  // const [genNumber] = useState(Math.floor(1000 + Math.random() * 9000));
  const [modalVisible, setModalVisible] = useState(false);
  const [childModalVisible, setChildModalVisible] = useState(false);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [navMode, setNavMode] = useState(false);
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  const [readCaptcha, setReadCaptcha] = useState(0);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [bookList, setBookList] = useState([]);
  var [bookToBuy, setbookToBuy] = useState([]);
  const [searchValue, setSearchValue] = useState();
  const [adminData, setAdminData] = useState([]);
  //  const [showCart, setShowCart] = useState(true);
  const [filteredBooks, setFilterData] = useState();
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [finalKeyValuePair, setFinalKeyValuePair] = useState([]);
  var [searchView, setSearchView] = useState(false);
  const onChangeSearch = (retVal) => setFilterData(retVal);
  var [validationText, setValidationText] = useState("Enter Family PIN");

  useEffect(() => {
    async function fetchData() {
      console.log("Route--   ", route.name);
      await common.setAsyncVal("Loggedchild", childData);

      console.log("------------Welcome Child----------", childData);
      // var date = utilities.getCurrentDate();

      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);

      const familyDetails = await common.getAsyncVal("FamilyDetails");
      const familyAdmin = await common.getAsyncVal("FamilyAdminData");
      setAdminData(familyAdmin);

      const childIinfo = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 1 &&
          familyDetails.IsACTIVE == 1 &&
          familyDetails.IsReader == 0
      );
      // await common.getAsyncVal("ChildrenData");
      setChildItems(childIinfo);

      // await coreService.getAllBooks().then((res) => {
      //    console.log("RESPONSE DATA - GETALLBOOKS -     " , res[0]);
      //   setBookList(res);
      //   // setFilterData(res);
      // });

      //Handling of the Android Phone Back Button Press/Click
      // if(route.name ==="ChildrenHome")
      // {
      // const backAction = () => {
      //   console.log("You can not go back CH");
      //   setExitModalVisible(true);
      //   setNavMode("PARENTVIEW");
      //   setValidationText("Enter Family PIN");
      //   return true;
      // };

      // const backHandler = BackHandler.addEventListener(
      //   "hardwareBackPress",
      //   backAction
      // );

      // return () => backHandler.remove();
      // }
    }
    fetchData();
  }, []);

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  // SearchBar filter code
  function updateSearch(criteria) {
    if (criteria) {
      setFilterData(
        bookToBuy.filter(
          (item) =>
            item.Name.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Category.toUpperCase().includes(criteria.toUpperCase()) ||
            item.Tags.toUpperCase().includes(criteria.toUpperCase())
        )
      );
    } else setFilterData(bookToBuy);
  }

  // For SelectListModal
  function setupKeyValue(obj) {
    //  console.log("OBJ-  ", obj);
    var name = [];
    var id = [];
    var pic = [];

    id = obj.map(function (o) {
      return o.MemberUserID;
    });
    name = obj.map(function (o) {
      return o.FullName;
    });
    pic = obj.map(function (o) {
      return o.AvatarID;
    });

    const pair = id.map((id, index) => {
      return {
        Key: id,
        Value1: name[index],
        Value2: pic[index],
      };
    });
    //  console.log("PAIR-  ", pair);
    setFamilyKeyValuePair(pair);
  }

  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }

  const validatePIN = async (readPIN) => {
    console.log("Captcha- ", adminData.PIN);
    console.log("navMode- ", navMode);
    if (readPIN) {
      const familyAdmin = await common.getAsyncVal("FamilyAdminData");
      setAdminData(familyAdmin);
      readPIN == familyAdmin.PIN
        ? navMode == "CHILDVIEW"
          ? (setExitModalVisible(false),
            navigation.navigate("ChildrenHome", {
              childData: currentlySelectedItem,
              AvatarID: currentlySelectedItem.AvatarID,
            }))
          : (await common.removeKey("Loggedchild"),
            await navigation.navigate("ParentHome"))
        : //common.showAlertMsg("ERROR", "Try Again", "warning", 3000);
          setValidationText("ERROR: Wrong PIN!");
      // setReadCaptcha("");
    } else {
      // common.showAlertMsg("ERROR", "Family PIN Please:", "warning", 3000);
      setValidationText("ERROR: Missing PIN!");
    }
  };

  function renderTopBar() {
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: SIZES.padding,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <View
          style={{
            flexDirection: "row", //marginRight:60*em
          }}
        >
          {/* Modal for child Exit */}
          <Modal
            isVisible={exitModalVisible}
            onSwipeComplete={() => {
              setExitModalVisible(!exitModalVisible);
              setFinalKeyValuePair([]);
            }}
            swipeDirection="right"
            onBackdropPress={() => {
              setExitModalVisible(!exitModalVisible);
              setFinalKeyValuePair([]);
            }}
            animationIn="slideInRight"
            animationOut="slideOutRight"
            // backgroundColor="gray"
            style={{
              position: "absolute",
              marginTop: 0,
              marginRight: 0,
              marginBottom: 0,
              color: "white",
              borderColor: "white",
              border: 2 * em,
              right: 0,
            }}
          >
            <View style={styles.rightMenuView}>
              <View style={styles.exitModalView}>
                <View>
                  <Text
                    //placeholder="Story Line"
                    style={[
                      styles.modalText,
                      {
                        fontSize: SIZES.body3,
                        color: COLORS.white,
                        fontSize: 24,
                        color: "#e33843",
                        paddingBottom: 10 * hm,
                      },
                    ]}
                  >
                    {validationText}
                  </Text>
                </View>
                <View style={styles.exitModalItem}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="PIN"
                    // editable={false}
                    textContentType="oneTimeCode"
                    disableFullscreenUI={true}
                    placeholderTextColor={COLORS.lightGray4}
                    maxLength={8}
                    keyboardType="numeric"
                    returnKeyType="done"
                    onChangeText={(value) => {
                      setReadCaptcha(String(value));
                      if (String(adminData.PIN).length == value.length)
                        Keyboard.dismiss();
                    }}
                  />
                </View>
                <View
                  style={[styles.modalItem, { backgroundColor: "#3933ff" }]}
                >
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        width: "100%",
                        alignItems: "center",
                        marginTop: 13 * hm,
                      },
                    ]}
                    onPress={() => {
                      validatePIN(readCaptcha);
                    }}
                  >
                    <Text style={[styles.modalText, { fontSize: 16 * em }]}>
                      OK
                    </Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={[styles.modalItem, { backgroundColor: "#e33843" }]}
                >
                  <TouchableOpacity
                    style={[
                      styles.button,
                      {
                        width: "100%",
                        alignItems: "center",
                        marginTop: 13 * hm,
                      },
                    ]}
                    onPress={() => {
                      setExitModalVisible(false);
                    }}
                  >
                    <Text style={[styles.modalText, { fontSize: 16 * em }]}>
                      CANCEL
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setExitModalVisible(false);
                    navigation.navigate("ForgotPassword", {
                      PIN: true,
                      childData: childData,
                    });
                  }}
                >
                  <Text style={styles.forgot_button}>Forgot PIN?</Text>
                </TouchableOpacity>
                <View style={[{ opacity: 1, height: 80 * hm }]} />
              </View>
            </View>
          </Modal>
          <TouchableOpacity
            style={{
              marginLeft: SIZES.paddingLow,
              marginRight: SIZES.paddingLow,
            }}
            onPress={() => {
              setExitModalVisible(true);
              setNavMode("PARENTVIEW");
              setValidationText("Enter Family PIN");
            }}
          >
            <Image
              source={icons.back_arrow_icon}
              resizeMode="contain"
              style={{
                width: 77 * em,
                height: 77 * em,
                // tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>

          {/* <Image
                source={
                  childData.AvatarID == null || childData.AvatarID == "1"
                    ? icons.child3_icon
                    : { uri: userImagePath + childData.AvatarID }
                }
                style={{
                  marginTop: 4 * em,
                  width: 35 * em,
                  height: 35 * em,
                  backgroundColor: COLORS.royalBlue,
                  borderRadius: 30 / 2,
                }}
              />
               <Text
                style={{
                  ...FONTS.h2,
                  color: COLORS.white,
                  marginLeft: SIZES.radiusLow,
                  marginTop: 2 * em,
                }}
              >
                {childData.NickName}
              </Text> */}
        </View>

        {/* Child Switch Modal */}
        <View
          style={{
            flexDirection: "row", //marginRight:60*em
            // backgroundColor: COLORS.primary,
          }}
        >
          {/* <Modal
                isVisible={childModalVisible}
                onSwipeComplete={() => {
                  setChildModalVisible(!childModalVisible);
                }}
                swipeDirection="right"
                onBackdropPress={() => {
                  setChildModalVisible(!childModalVisible);
                }}
                animationIn="slideInRight"
                animationOut="slideOutRight"
                backdropOpacity={0.1}
                style={{
                  position: "absolute",
                  marginTop: 0,
                  marginRight: 0,
                  marginBottom: 0,
                  color: "white",
                  borderColor: "white",
                  border: 2 * em,
                  right: 0,
                }}
              >
                <View style={styles.rightMenuView}>
                  <ScrollView style={styles.modalView}>
                    {childItems.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() => {
                          setChildModalVisible(!childModalVisible);
                           console.log("SELECTED MODAL ITEM--  ", item)
                          setNavMode("CHILDVIEW");
                          setCurrentlySelectedItem(item);                         
                          navigation.navigate("ChildrenHome", { childData: item, AvatarID: item.AvatarID });                        
                        }}
                      >
                        <View
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            flexDirection: "column",
                          }}
                        >
                          <View
                            key={item.MemberUserID}
                            style={styles.modalItem}
                          >
                            <Image
                              source={
                                item.AvatarID == null || item.AvatarID == "1"
                                  ? icons.child3_icon
                                  : { uri: userImagePath + item.AvatarID }
                              }
                              style={{
                                alignSelf: "flex-end",
                                marginLeft: 8 * em,
                                width: 37 * em,
                                height: 37 * em,
                                borderRadius: 37 / 2,
                                zIndex: 1000,
                              }}
                            />
                            <Text style={[styles.modalText]}>
                              {item.NickName}
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                    <View style={{ marginBottom: 24 }}></View>
                  </ScrollView>
                </View>
              </Modal> */}
          <Modal
            isVisible={childModalVisible}
            // deviceWidth={(SIZES.width)/4}
            // deviceHeight={SIZES.height}
            onSwipeComplete={() => setChildModalVisible(false)}
            swipeDirection="right"
            onBackdropPress={() => setChildModalVisible(false)}
            animationIn="slideInRight"
            animationOut="slideOutRight"
            // customBackdrop={<View style={{ flex: 1 }} />}
            // animationInTiming ="500"
            // animationOutTiming ="500"
            // onRequestClose={() => {
            //   setChildModalVisible(!childModalVisible);
            // }}
            style={{
              // ...Platform.select({
              //   ios: { zIndex: 480 },
              //   android: { elevation: 400 },
              // }),
              marginTop: 0,
              marginRight: 0,
              marginBottom: 0,
              color: "white",
              // backgroundColor:"gray",
              //left : SIZES.width - 30 * em,
              // height: SIZES.height / 2,
              borderColor: "white",
              border: "2px",
              // width:SIZES.width/2
            }}
            // animationType="fade"
            // transparent={true}
            // supportedOrientations={["portrait", "landscape"]}
          >
            <View style={styles.rightMenuView}>
              <ScrollView style={styles.modalView}>
                {childItems.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => {
                      setChildModalVisible(!childModalVisible);
                      console.log("SELECTED CHILD--  ", item);
                      setNavMode("CHILDVIEW");
                      setCurrentlySelectedItem(item);
                      navigation.navigate("ChildrenHome", {
                        childData: item,
                        AvatarID: item.AvatarID,
                      });
                      common.setAsyncVal("Loggedchild", item);
                    }}
                  >
                    <View
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        flexDirection: "column",
                        // width: SIZES.width / 3,
                      }}
                    >
                      <View
                        key={item.MemberUserID}
                        style={[
                          styles.modalItem,
                          // { backgroundColor: COLORS.primary },
                        ]}
                      >
                        <Image
                          source={
                            item.AvatarID == null || item.AvatarID == "1"
                              ? icons.child3_icon
                              : { uri: userImagePath + item.AvatarID }
                          }
                          style={{
                            marginLeft: 4 * em,
                            marginTop: 0 * hm,
                            width: 45 * em,
                            height: 45 * em,
                            // backgroundColor: COLORS.white,
                            borderRadius: (45 * em) / 2,
                          }}
                        />
                        <Text style={[styles.modalText]}>{item.NickName}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
                <View style={{ marginBottom: 24 }}></View>
              </ScrollView>
            </View>
          </Modal>
          <TouchableOpacity
            onPress={() => {
              setChildModalVisible(true);
              // setModalVisible(true);
            }}
          >
            <Image
              source={icons.child_switch}
              style={{
                //  marginLeft: SIZES.radius,
                width: 80 * em,
                height: 80 * em,
                // backgroundColor: COLORS.lightBlue,
                borderRadius: (80 * em) / 2,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function renderImgButtons() {
    return (
      <View style={{ alignItems: "center" }}>
        <Image
          source={
            childData.AvatarID == null || childData.AvatarID == "1"
              ? icons.child3_icon
              : { uri: userImagePath + childData.AvatarID }
          }
          style={{
            width: 120 * em,
            height: 120 * em,
            borderRadius: (120 * em) / 2,
          }}
        />

        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("BookStoreChild", {
                childData: childData,
                AvatarID: childData.AvatarID,
              });
            }}
          >
            <Image
              source={icons.wishlist_icon1}
              style={{
                width: 120 * em,
                height: 120 * em,
                borderRadius: (120 * em) / 2,
              }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("BookShelfChild", { childData: childData });
            }}
          >
            <Image
              source={icons.childBookshelf_icon}
              style={{
                marginLeft: SIZES.padding4,
                width: 120 * em,
                height: 120 * em,
                borderRadius: (120 * em) / 2,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1, // backgroundColor: COLORS.black
      }}
    >
      <ImageBackground
        source={HomeBG}
        resizeMode="cover"
        style={{
          width: W,
          height: H,
          // borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <View style={{ height: 80, marginTop: SIZES.radius }}>
          {renderTopBar()}
        </View>
        {/* Body Section */}
        <View style={{ marginTop: -12 * em }}>{renderImgButtons()}</View>
      </ImageBackground>
    </View>
  );
};

export default ChildrenHome;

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
  textInput: {
    height: 90 * hm,
    width: 150 * em,
    marginTop: 20 * hm,
    marginRight: 16 * em,
    marginLeft: 16 * em,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    fontSize: 25,
    color: "#0600d7",
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  textInput2: {
    ...FONTS.h4,
    flex: 1,
    fontSize: 18,
    color: COLORS.lightGray4,
    paddingTop: 4 * hm,
    backgroundColor: COLORS.black,
    justifyContent: "center",
    // {color: COLORS.white, alignSelf:"center"}
  },
  // MODAL STYLE
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    //paddingVertical: 2 * hm,
    fontWeight: "bold",
    fontSize: 17 * em,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
    alignItems: "center",
  },
  modalItem: {
    width: 220 * em,
    backgroundColor: "#0600d7", //#3933ff - Another color choice we have
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
    height: 110 * hm,
  },
  centeredView: {
    flex: 1,
    justifyContent: "flex-start",
    alignSelf: "center",
    alignItems: "center",
    marginTop: SIZES.paddingLow,
    marginEnd: SIZES.padding3,
  },

  rightMenuView: {
    flex: 1,
    justifyContent: "flex-end",
    alignSelf: "flex-end",
    alignItems: "center",
    marginTop: 0,
    marginEnd: 0,
  },

  modalView: {
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 11,
    backgroundColor: COLORS.black,
    borderRadius: 0,
    paddingRight: 11,
    paddingLeft: 11,
    paddingTop: 11,
    paddingBottom: 11,
    // alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 2,
  },

  // Exit Modal style
  exitModalView: {
    margin: 20,
    // backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
    // alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 2,
  },

  exitModalItem: {
    paddingVertical: 16 * hm,
    backgroundColor: COLORS.lightGray,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    padding: SIZES.padding,
    flexDirection: "row",
    // justifyContent:"space-around",
    //padding:4,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderBottomWidth: 1,
    borderRadius: 8,
  },
  vwSearch: {
    flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SIZES.radius,
  },
  icSearch: {
    alignSelf: "center",
    justifyContent: "center",
    // marginLeft:2,
    // height: 35*hm,
    // width: 19*em,
    height: 25,
    width: 25,
    backgroundColor: COLORS.black,
  },
  forgot_button: {
    marginRight: 12 * em,
    color: COLORS.lightorange,
    alignSelf: "flex-end",
  },
});
