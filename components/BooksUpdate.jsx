import React from "react";
import RNFS from "react-native-fs";
import { CommonActions } from "@react-navigation/native";
import config from "../config.json";
import styling from "../constants/styling";
import common from "../services/common";
import coreService from "../services/coreService";
import { useState, useEffect, useRef } from "react";
import { COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import { BackHandler } from "react-native";
import HMRImg from "../assets/images/Logo_Small.png";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import { Text, View, TouchableOpacity, Image, StyleSheet } from "react-native";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";

const BooksUpdate = () => {
  var processPercent, booksOnServer = [], needToDownload = [];
  // var [downloadPerc, setDownloadPerc] = useState("0");
  // var [processView, setProcessView] = React.useState("DOWNLOAD");
  var [logUser, setLogUser] = useState([]);
  useEffect(() => {
    async function fetchData() {
      console.log(" ----------------------------- INSIDE BooksUpdate ");
      const loggedUser = await common.getAsyncVal("LoggedUser");
      setLogUser(loggedUser);
      var needsUpdate = await checkAssets();
      console.log(" ----------------------------- INSIDE needsUpdate-  ", needsUpdate);
      if (needsUpdate) {
        downloadNavigate();
      }      
    }
    fetchData();
  }, []);
  
  // ************************ BOOKSUPDATE DATA **********************
        const checkForUpdates = async (books, serverData) => {
        const booksToUpdate = books.filter((book) => {
          const localVersion = getVersionFromTags(book.Tags); // Extract version from local book tags
          const serverBook = serverData.find((item) => item.BookID === book.BookID);
          const serverVersion = serverBook
            ? getVersionFromTags(serverBook.Tags)
            : null; // Extract version from server book tags
    
          return serverVersion && parseInt(serverVersion) != parseInt(localVersion); // Check if server version is different/higher
        });
        console.log("Books to Update - ", JSON.stringify(booksToUpdate));
        return booksToUpdate;
      };
    
       const getVersionFromTags = (tags) => {
        const versionTag = tags
          .split(",")
          .find((tag) => tag.trim().startsWith("Version-"));
        return versionTag ? versionTag.trim().split("-")[1] : null; // Extract version number
      };
      
       const clearOutdatedBooks = async (booksToUpdate) => {
        for (const book of booksToUpdate) {
          await unlinkBookFiles(book);
        }
      };
      // Clear cache directory
      const clearCache = async () => {
        RNFS.unlink(RNFS.CachesDirectoryPath)
          .then(() => console.log("Cache cleared"))
          .catch((err) => console.error("Error clearing cache:", err));
      };
    
      const unlinkBookFiles = async (book) => {
        //const bookFolderPath = `${RNFS.DocumentDirectoryPath}/books/${book.BookID}`;
        var imgDir = "book-photos/" + book.ImagePath + "/" + book.Name;
        var bookFolderPath =
          RNBackgroundDownloader.directories.documents + "/" + imgDir;
        if (Platform.OS === "android") bookFolderPath = "file://" + bookFolderPath;
        console.log("unlinkBookFiles - Book Path: ", bookFolderPath);
        try {
          const exists = await RNFS.exists(bookFolderPath);
          if (exists) {
            await RNFS.unlink(bookFolderPath); // Deletes the folder and all contents
            console.log(`Deleted files for BookID: ${book.BookID}`);
          }
        } catch (error) {
          console.error(`Error deleting files for BookID: ${book.BookID}`, error);
        }
      };
      const syncBooksWithServer = async (localBooks) => {
        console.log("syncBooksWithServer"); 
    
        var serverData = await coreService.getAllBooksForce();
        // Identify outdated books
        const booksToUpdate = await checkForUpdates(localBooks, serverData);
    
        // Unlink files for outdated books
        if (booksToUpdate.length > 0) {
          await clearOutdatedBooks(booksToUpdate);
          //Clear App cache so that the latest book images are displayed
          await clearCache();
        }
    
        // Update AsyncStorage with the latest server data
        // const updatedBooks = localBooks.map((book) => {
        //   const serverVersion = serverData.find((item) => item.BookID === book.BookID)?.Version;
        //   if (serverVersion) {
        //     const updatedTags = book.Tags.replace(/Version-\d+/, `Version-${serverVersion}`);
        //     return { ...book, Tags: updatedTags };
        //   }
        //   return book;
        // });
    
        // await updateBooksInStorage(updatedBooks);
      };
    
        const checkAssets = async () => {
        var retVal1 = false;
        var retVal2 = false;
        const serverVersionofBooksCover = await coreService.getBookCoversVersion();
        const booksCoverVersionhere = await common.getAsyncVal("BookCoversVersion");
        if (
          serverVersionofBooksCover.data.booksCoverZipVersion !=
          booksCoverVersionhere
        ) {
          retVal2 = true;
        }
        //var retVal = await common.getAsyncVal("AllBooks");
        const localBooks = (await common.getAsyncVal("AllBooks")) || [];
        if (localBooks) {
          console.log("books in AyncStorage ", JSON.stringify(localBooks.length));
        } else {
          console.log("No books in AyncStorage");
        }
        await syncBooksWithServer(localBooks);
        await coreService.getAllBooksForce().then((res) => {
          res.filter((obj) => {
            if (obj.isPublished) {
              booksOnServer.push(obj.ImagePath);
              //console.log("Book Tag: ", obj.Tags );
            }
          });
        });
    
        // var retVal1 = await common.getAsyncVal("AllBooks");
        // if (retVal1)
        // {
        //   console.log("books in AyncStorage retVal1", JSON.stringify(retVal1))
        // }
    
        for (var i = 0; i < booksOnServer.length; i++) {
          var imgDir = "book-photos/" + booksOnServer[i];
          //console.log("Book Path: ",  "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir);
    
          await RNFS.exists(
            "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir
          ).then((exists) => {
            if (!exists) {
              // console.log("if");
              needToDownload.push(booksOnServer[i]);
            }
          });
        }
        // console.log(needToDownload);
        if (needToDownload.length > 0) {
          retVal1 = true;
        }
        console.log(retVal1, retVal2);
    
        //Clear the cache if book covers are updated:
        // Unlink files for outdated books
        if (retVal2) {
          //Clear App cache so that the latest book images are displayed
          await clearCache();
        }
    
        return retVal1 || retVal2;
      };
    
      // ***************************** BOOKSUPDATE DATA END ********************************

  const downloadNavigate = () => {
    var downloadFileName = "bookCovers.zip";
    var folderPath =
      RNBackgroundDownloader.directories.documents + "/book-photos/";
    var bundleDownloadURL =
      config.rapidServerPath + config.DownloadFileWithoutAuth;
    var downloadFilePath = downloadFileName; // path of the file on server

    let task = RNBackgroundDownloader.download({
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
        // setProcessView("PROGRESS");
      })
      .progress((percent) => {
        processPercent = Number(percent * 100);
        //downloadPerc = parseFloat(processPercent).toFixed(0);
        console.log("DOWNLOAD PERCENT -: " + percent * 100 + "%");
        // setDownloadPerc(parseFloat(processPercent).toFixed(0));
      })
      .done(() => {
        console.log("Download is done!");
        unzip(folderPath + downloadFileName, folderPath, "UTF-8")
          .then(async (path) => {
            console.log(`UnZip completed at ${path}`);
            const versionofBooksCover =
              await coreService.getBookCoversVersion();
            common.setAsyncVal(
              "BookCoversVersion",
              versionofBooksCover.data.booksCoverZipVersion
            );
            RNFS.unlink(folderPath + downloadFileName);
          //  navigation.navigate(logUser ? "ParentHome" : "UserType");
          })
          .catch((error) => {
            console.error(error);
          });
      })
      .error((error) => {
        console.log("DownloadingAssetsAgain Download canceled due to error: ", error);
        common.showAlertMsg(
          "Error",
          "Failed to download book covers. Please restart the app.",
          "warning",
          3000
        );
        setTimeout(() => {
          BackHandler.exitApp();
        }, 2000);
      });
  };
};
export default BooksUpdate;