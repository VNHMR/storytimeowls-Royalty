import React, { useState } from "react";
import styling from "../constants/styling";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
import AsyncStorage from "@react-native-async-storage/async-storage";
import common from "../services/common";
import coreService from "../services/coreService";
import { CommonActions } from "@react-navigation/native";
import RNFS, { exists } from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";

import { View, Image } from "react-native";

const Splash = ({ navigation }) => {
  var booksOnServer = [];
  var needToDownload = [];
  // const [needsUpdate,setNeedsUpdate]=useState();
  React.useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      getAllUserType();
      //console.log("Logged User in SPLASH ---   ", loggedUser);
      var everLaunched = await common.getAsyncVal("HAS_LAUNCHED");
      // console.log(everLaunched);
      var needsUpdate = await checkAssets();

      console.log("Splash Params ", everLaunched, needsUpdate);
      // console.log(needsUpdate);
      if (!everLaunched) {
        navigation.navigate("DownloadingAssets");
      } else if (needsUpdate) {
        navigation.navigate("DownloadingAssetsAgain");
      } else navigation.navigate(loggedUser ? "ParentHome" : "Home");
    }
    fetchData();
  }, []);

  const getVersionFromTags = (tags) => {
    const versionTag = tags
      .split(",")
      .find((tag) => tag.trim().startsWith("Version-"));
    return versionTag ? versionTag.trim().split("-")[1] : null; // Extract version number
  };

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
    //const localBooks = await common.getAsyncVal("AllBooks") || [];

    // Fetch updated version data from the server
    //const serverData = await coreService.getAllBooksForce();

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

  getAllUserType = async () => {
    try {
      await coreService.getAllUserType().then((resp) => {
        common.setAsyncVal("UserType", resp.data);
      });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  return (
    <View style={styling.container}>
      <View
        style={{
          paddingBottom: 16,
          marginHorizontal: 300 * em,
          flex: 1,
          //backgroundColor:"orange"
          justifyContent: "center",
        }}
      >
        <View>
          <Image
            source={HMRImg} /*  style={styles.logoTop} */
            style={{
              // marginLeft: SIZES.radius,
              width: 300 * em,
              height: 300 * hm,
              resizeMode: "contain",
              // justifyContent: "center",
              alignSelf: "center",
            }}
          />
        </View>
      </View>
    </View>
  );
};

export default Splash;
