import { CommonActions, useNavigation } from "@react-navigation/native";
import React from "react";
import { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  FlatList,
  Platform,
  requireNativeComponent,
  ImageBackground,
  PermissionsAndroid,
} from "react-native";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import config from "../config.json";
import common from "../services/common";
import FamilyPINModal from "./FamilyPINModal";
import uploadService from "../services/uploadService";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import { showMessage } from "react-native-flash-message";
import Share from "react-native-share";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { zip, unzip, unzipAssets, subscribe } from "react-native-zip-archive";

export default function BGPageUpload({
  bookItem,
  reqItem,
  bookPageList,
  OnRestart,
}) {
  var refPlayer = useRef();
  const navigation = useNavigation();
  const bookImagePath = config.rapidServerPath + config.BookImagePath;
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [exitModalVisible, setExitModalVisible] = useState(false);
  var [appDocPath] = React.useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );
  var [appBookPath] = useState(appDocPath + "book-photos/");
  var [appRecPath] = React.useState(appDocPath + "Recordings/");
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);

  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);
    }
    fetchData();
  }, [bookItem]);

  function OnClickShare() {
    console.log("OnClickShare");
    common.shareMessage();
    setExitModalVisible(false);
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  function renderTopBar() {
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: SIZES.padding,
          alignItems: "flex-end",
          // flexDirection: "row",
          // justifyContent: "space-between",
        }}
      >
        <TouchableOpacity
          onPress={() => {
            // console.log("Share HMR App");
            setExitModalVisible(true);
            // common.shareMessage();
          }}
        >
          <Image
            source={icons.share_icon}
            style={{
              //  marginTop: SIZES.radius,
              width: 30 * em,
              height: 30 * em,
              // backgroundColor: COLORS.lightBlue,
              borderRadius: (30 * em) / 2,
            }}
          />
        </TouchableOpacity>
      </View>
    );
  }
  function renderImgButtons() {
    return (
      <View style={{ alignItems: "center" }}>
        <Image
          source={
            bookItem.ImagePath
              ? {
                  uri: appBookPath + bookItem.ImagePath + "/COVERFRONT.jpg",
                }
              : { uri: appBookPath + "defaultBook.jpg" }
          }
          resizeMode="cover"
          style={{
            width: 120 * em,
            height: 120 * em,
            borderRadius: 20 * em,
            borderColor: COLORS.white,
            borderWidth: 2 * em,
          }}
        />

        <View style={{ flexDirection: "row", marginTop: SIZES.padding }}>
          <TouchableOpacity
            style={{
              width: 120 * em,
              height: 120 * em,
              backgroundColor: COLORS.white,
              borderRadius: (120 * em) / 2,
              ...Platform.select({
                ios: { zIndex: 450 },
                //android: { elevation: 400 },
              }),
            }}
            onPress={() => {
              console.log("Resume Clicked");
              if (refPlayer && refPlayer.current) {
                refPlayer.current.audioRecorderPlayer.stopPlayer();
              }
              OnRestart();
            }}
          >
            <View
              style={{
                width: 120 * em,
                height: 120 * em,
                alignItems: "center",
              }}
            >
              <Image
                source={icons.record_icon2}
                resizeMode="cover"
                style={{
                  marginTop: 12 * hm,
                  marginBottom: 4 * hm,
                  width: 80 * em,
                  height: 80 * em,
                  // backgroundColor: COLORS.lightBlue,
                  borderRadius: (80 * em) / 2,
                  ...Platform.select({
                    ios: { zIndex: 450 },
                    //android: { elevation: 400 },
                  }),
                }}
              />
              <Text
                style={{
                  textAlign: "center",
                  width: 120 * em,
                  height: "auto",
                  marginRight: 2 * em,
                  fontWeight: "bold",
                  ...Platform.select({
                    ios: { zIndex: 450 },
                    //android: { elevation: 400 },
                  }),
                }}
              >
                RESUME
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              marginLeft: SIZES.padding4,
              width: 120 * em,
              height: 120 * em,
              backgroundColor: COLORS.white,
              borderRadius: (120 * em) / 2,
              ...Platform.select({
                ios: { zIndex: 450 },
                //android: { elevation: 400 },
              }),
            }}
            onPress={async () => {
              console.log("uploadBundle Clicked");
              common.showColorMsg(
                "WAIT: ",
                "Validating recordings...",
                "warning",
                3000,
                "#e33843"
              );
              await uploadService.uploadBundle(
                reqItem,
                bookPageList,
                logUser.token
              );
            }}
          >
            <View
              style={{
                flex: 1,
                width: 120 * em,
                height: 120 * em,
                alignItems: "center",
              }}
            >
              <Image
                source={icons.checkmark_icon}
                style={{
                  marginTop: 12 * hm,
                  marginBottom: 4 * hm,
                  width: 80 * em,
                  height: 80 * em,
                  borderRadius: (80 * em) / 2,
                  ...Platform.select({
                    ios: { zIndex: 450 },
                    //android: { elevation: 400 },
                  }),
                }}
              />
              <Text
                style={{
                  textAlign: "center",
                  width: 120 * em,
                  height: "auto",
                  marginRight: 2 * em,
                  fontWeight: "bold",
                  ...Platform.select({
                    ios: { zIndex: 450 },
                    //android: { elevation: 400 },
                  }),
                }}
              >
                DONE
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ height: 80, marginTop: SIZES.radius }}>
        {renderTopBar()}
      </View>
      {/* Body Section */}
      <View style={{ marginTop: -12 * em }}>{renderImgButtons()}</View>
      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={OnClickShare}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
    </View>
  );
}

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
    fontSize: 30,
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
    fontSize: 17,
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
    height: 25,
    width: 25,
    backgroundColor: COLORS.black,
  },
});
