import React from "react";
import RNFS from "react-native-fs";
import { CommonActions } from "@react-navigation/native";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import coreService from "../services/coreService";
import config from "../config.json";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import styling from "../constants/styling";
import common from "../services/common";
import Loader from "../screens/loader";
import { Text, View, TouchableOpacity, Image, StyleSheet } from "react-native";
import { useState, useEffect, useRef } from "react";
import { COLORS, SIZES } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import { BackHandler } from "react-native";
import { icons } from "../constants";
import HMRImg from "../assets/images/Logo_Small.png";

const BooksDownload = () => {
  const [showLoader, setShowLoader] = useState(false);
  // var [downloadPerc, setDownloadPerc] = useState("0");
  var [processView, setProcessView] = React.useState("DOWNLOAD");
  var [logUser, setLogUser] = useState([]);
  useEffect(() => {
    async function fetchData() {
      console.log(" ----------------------------- INSIDE BooksDownload ");
      await downloadNavigate();
      logUser = await common.getAsyncVal("LoggedUser");
      //setLogUser(loggedUser);
    }
    fetchData();
  }, []);
  var processPercent;
  const downloadNavigate = async () => {
    console.log(" ----------------------------- INSIDE downloadNavigate ");
    setShowLoader(true);
    var downloadFileName = "bookCovers.zip";
    var folderPath =
      RNBackgroundDownloader.directories.documents + "/book-photos/";
    var bundleDownloadURL =
      config.rapidServerPath + config.DownloadFileWithoutAuth;
    var downloadFilePath = downloadFileName; // path of the file on server
    console.log(" ----------------------------- bundleDownloadURL  - ", bundleDownloadURL);
   await RNBackgroundDownloader.download({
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
        // setDownloadPerc(parseFloat(processPercent).toFixed(0));
      })
      .done(() => {
         console.log("Download is done!");
        unzip(folderPath + downloadFileName, folderPath, "UTF-8")
          .then(async (path) => {
            console.log(`UnZip completed at ${path}`);
            RNFS.unlink(folderPath + downloadFileName);
            const versionofBooksCover =
              await coreService.getBookCoversVersion();
            console.log("versionofBooksCover- ",  versionofBooksCover);
            common.setAsyncVal(
              "BookCoversVersion",
              versionofBooksCover.data.booksCoverZipVersion
            );
            common.setAsyncVal("HAS_LAUNCHED", true);
            // navigation.dispatch(
            //   CommonActions.reset({
            //     index: 1,
            //     routes: [{ name: "UserType" }],
            //   })
            // );
          })
          .catch((error) => {
            console.error(error);
          });
      })
      .error((error) => {
        setShowLoader(false);
        console.log("DownloadingAssets Download canceled due to error: ", error);
        common.showAlertMsg("ERROR : Contact Support", error, "danger", 2000);
        setTimeout(() => {
          BackHandler.exitApp();
        }, 2000);
      });
  };

  return (<View><Loader visible={showLoader} loadingOn={"BookDownload"} /></View>);
};
export default BooksDownload;