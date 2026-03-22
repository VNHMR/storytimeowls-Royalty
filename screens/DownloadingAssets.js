import { StyleSheet } from "react-native";
import RNFS from "react-native-fs";
import { CommonActions } from "@react-navigation/native";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import coreService from "../services/coreService";
import config from "../config.json";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import React from "react";
import styling from "../constants/styling";
import common from "../services/common";
import { Text, View, TouchableOpacity, Image } from "react-native";
import { useState, useEffect, useRef } from "react";
import { COLORS, SIZES } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import { BackHandler } from "react-native";
import { icons } from "../constants";
import HMRImg from "../assets/images/Logo_Small.png";
const DownloadingAssets = ({ navigation }) => {
  var [downloadPerc, setDownloadPerc] = useState("0");
  var [processView, setProcessView] = React.useState("DOWNLOAD");
  var [logUser, setLogUser] = useState([]);
  useEffect(() => {
    async function fetchData() {
      downloadNavigate();
      logUser = await common.getAsyncVal("LoggedUser");
      //setLogUser(loggedUser);
    }
    fetchData();
  }, []);
  var processPercent;
  const downloadNavigate = () => {
    var downloadFileName = "bookCovers.zip";
    var folderPath =
      RNBackgroundDownloader.directories.documents + "/book-photos/";
      console.log("----------------------- FOLDER PATH- ", folderPath);
    var bundleDownloadURL =
      config.rapidServerPath + config.DownloadFileWithoutAuth;
    var downloadFilePath = downloadFileName; // path of the file on server

    RNBackgroundDownloader.download({
      id: "bookphotos",
      url: bundleDownloadURL,
      headers: {
        Apikey: "XYZ",
        path: downloadFilePath,
      },
      destination: folderPath + downloadFileName,
    })
      .begin((expectedBytes) => {
        console.log(`DOWNLOADING PHOTOS - ${expectedBytes} bytes!`);
      })
      .progress((percent) => {
        processPercent = parseFloat(Number(percent * 100)).toFixed(0);
        setProcessView("PROGRESS");
        console.log("DOWNLOAD PERCENT -: " + processPercent + "%");
        setDownloadPerc(parseFloat(processPercent).toFixed(0));
      })
      .done(() => {
        // console.log("Download is done!");
        unzip(folderPath + downloadFileName, folderPath, "UTF-8")
          .then(async (path) => {
            // console.log(`UnZip completed at ${path}`);
            RNFS.unlink(folderPath + downloadFileName);
            const versionofBooksCover =
              await coreService.getBookCoversVersion();
            common.setAsyncVal(
              "BookCoversVersion",
              versionofBooksCover.data.booksCoverZipVersion
            );
            common.setAsyncVal("HAS_LAUNCHED", true);
            navigation.dispatch(
              CommonActions.reset({
                index: 1,
                routes: [{ name: "Home" }],
              })
            );
          })
          .catch((error) => {
            console.error(error);
          });
      })
      .error((error) => {
        console.log("Download canceled due to error: ", error);
        common.showAlertMsg("ERROR : Contact Support", error, "danger", 2000);
        setTimeout(() => {
          BackHandler.exitApp();
        }, 2000);
      });
  };

  return (
    <View
      style={
        ([styles.containerRow],
        {
          width: W,
          height: H,
          backgroundColor: COLORS.black,
          justifyContent: "center",
          alignItems: "center",
        })
      }
    >
      <Image
        source={HMRImg} /*  style={styles.logoTop} */
        style={{
          // position: "absolute",
          // top: 70 * em,
          // left:210 * em,
          // marginLeft: SIZES.radius,
          width: 300 * em,
          height: 300 * hm,
          resizeMode: "contain",
          // justifyContent: "center",
          // alignSelf: "center",
        }}
      />
      {processView === "PROGRESS" ? (
        <View
          style={
            {
              // justifyContent: "center",
              // alignSelf: "center",
            }
          }
        >
          <Text
            style={{
              color: COLORS.white,
              // position: "absolute",
              // top: 190 * em,
              // left: 260 * em,
              alignSelf: "center",
              opacity: 100,
              // width: 60 * em,
              // height: 60 * em,
              borderRadius: 5,
              marginRight: 2,
              justifyContent: "center",
            }}
          >
            Setting up the Books
          </Text>
          <Text
            style={{
              color: COLORS.white,
              // position: "absolute",
              // top: 190 * em,
              // left: 260 * em,
              alignSelf: "center",
              opacity: 100,
              // width: 60 * em,
              // height: 60 * em,
              borderRadius: 5,
              marginRight: 2,
              justifyContent: "center",
            }}
          >
            {downloadPerc}%
          </Text>
          <Image
            source={processView === "PROGRESS" ? icons.loadingGIF : null}
            resizeMode="cover"
            style={{
              zIndex: 1000,
              alignSelf: "center",
              opacity: 100,
              width: 60 * em,
              height: 60 * em,
              borderRadius: 5,
              marginRight: 2,
              justifyContent: "center",
            }}
          ></Image>
        </View>
      ) : null}

      {/* {downloadNavigate()} */}
    </View>
  );
};
export default DownloadingAssets;
const styles = StyleSheet.create({
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "600",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.black,
    fontWeight: "900",
  },
  button: {
    height: 90 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    marginLeft: 30 * em,
    marginTop: 20 * hm,
    width: 120 * em,
    borderRadius: SIZES.radiusLow,
    // marginBottom:0
  },
  containerRow: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    width: W,
    height: H,
    margin: 0 * em,
    left: 0 * em,
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 250 * hm,
    margin: 20 * em,
  },
});
