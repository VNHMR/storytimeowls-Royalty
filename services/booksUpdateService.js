import RNFS from "react-native-fs";
import { Platform, BackHandler, DeviceEventEmitter } from "react-native";
import config from "../config.json";
import common from "./common";
import coreService from "./coreService";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { unzip } from "react-native-zip-archive";

// Event names for book update events
export const BOOK_UPDATE_EVENTS = {
  UPDATE_NEEDED: "BOOK_UPDATE_NEEDED",
  DOWNLOAD_COMPLETE: "BOOK_DOWNLOAD_COMPLETE",
  DOWNLOAD_ERROR: "BOOK_DOWNLOAD_ERROR",
};

/**
 * Service function to check and update books
 * This can be called from anywhere in the app, including App.jsx
 * @returns {Promise<boolean>} Returns true if update/download is needed, false otherwise
 */
export const checkAndUpdateBooks = async () => {
  try {
    console.log(" ----------------------------- INSIDE checkAndUpdateBooks Service ");
    const needsUpdate = await checkAssets();
    console.log(" ----------------------------- INSIDE needsUpdate-  ", needsUpdate);
    if (needsUpdate) {
      // Fire event to notify that update is needed
      DeviceEventEmitter.emit(BOOK_UPDATE_EVENTS.UPDATE_NEEDED, {
        needsUpdate: true,
      });
      console.log("📢 Event fired: BOOK_UPDATE_NEEDED");
      
      // Start download
      await downloadBookCovers();
      return true;
    }
    return false;
  } catch (error) {
    console.error("Error in checkAndUpdateBooks:", error);
    // Fire error event
    DeviceEventEmitter.emit(BOOK_UPDATE_EVENTS.DOWNLOAD_ERROR, {
      error: error.message || "Unknown error",
    });
    return false;
  }
};

// Helper functions
const checkForUpdates = async (books, serverData) => {
  const booksToUpdate = books.filter((book) => {
    const localVersion = getVersionFromTags(book.Tags);
    const serverBook = serverData.find((item) => item.BookID === book.BookID);
    const serverVersion = serverBook
      ? getVersionFromTags(serverBook.Tags)
      : null;

    return serverVersion && parseInt(serverVersion) != parseInt(localVersion);
  });
  console.log("Books to Update - ", JSON.stringify(booksToUpdate));
  return booksToUpdate;
};

const getVersionFromTags = (tags) => {
  const versionTag = tags
    ?.split(",")
    .find((tag) => tag.trim().startsWith("Version-"));
  return versionTag ? versionTag.trim().split("-")[1] : null;
};

const clearOutdatedBooks = async (booksToUpdate) => {
  for (const book of booksToUpdate) {
    await unlinkBookFiles(book);
  }
};
const clearCache = async () => {
  try {
    const cacheDir = RNFS.CachesDirectoryPath;
    const files = await RNFS.readDir(cacheDir);

    for (const file of files) {
      try {
        await RNFS.unlink(file.path);
      } catch (innerErr) {
        console.warn(`Failed to delete ${file.path}:`, innerErr.message);
      }
    }

    console.log("Cache cleared successfully");
  } catch (err) {
    console.error("Error clearing cache:", err);
  }
};
const clearCacheold = async () => {
  try {
    await RNFS.unlink(RNFS.CachesDirectoryPath);
    console.log("Cache cleared");
  } catch (err) {
    console.error("Error clearing cache:", err);
  }
};

const unlinkBookFiles = async (book) => {
  var imgDir = "book-photos/" + book.ImagePath + "/" + book.Name;
  var bookFolderPath =
    RNBackgroundDownloader.directories.documents + "/" + imgDir;
  if (Platform.OS === "android") bookFolderPath = "file://" + bookFolderPath;
  console.log("unlinkBookFiles - Book Path: ", bookFolderPath);
  try {
    const exists = await RNFS.exists(bookFolderPath);
    if (exists) {
      await RNFS.unlink(bookFolderPath);
      console.log(`Deleted files for BookID: ${book.BookID}`);
    }
  } catch (error) {
    console.error(`Error deleting files for BookID: ${book.BookID}`, error);
  }
};

const syncBooksWithServer = async (localBooks) => {
  console.log("syncBooksWithServer");

  var serverData = await coreService.getAllBooksForce();
  const booksToUpdate = await checkForUpdates(localBooks, serverData);

  if (booksToUpdate.length > 0) {
    await clearOutdatedBooks(booksToUpdate);
    await clearCache();
  }
};

const checkAssets = async () => {
  var retVal1 = false;
  var retVal2 = false;
  var booksOnServer = [];
  var needToDownload = [];

  const serverVersionofBooksCover = await coreService.getBookCoversVersion();
  const booksCoverVersionhere = await common.getAsyncVal("BookCoversVersion");
  if (
    serverVersionofBooksCover.data.booksCoverZipVersion !=
    booksCoverVersionhere
  ) {
    retVal2 = true;
  }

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
      }
    });
  });

  for (var i = 0; i < booksOnServer.length; i++) {
    var imgDir = "book-photos/" + booksOnServer[i];
    await RNFS.exists(
      "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir
    ).then((exists) => {
      if (!exists) {
        needToDownload.push(booksOnServer[i]);
      }
    });
  }

  if (needToDownload.length > 0) {
    retVal1 = true;
  }
  console.log(retVal1, retVal2);

  if (retVal2) {
    await clearCache();
  }

  return retVal1 || retVal2;
};

const downloadBookCovers = () => {
  return new Promise((resolve, reject) => {
    var downloadFileName = "bookCovers.zip";
    var folderPath =
      RNBackgroundDownloader.directories.documents + "/book-photos/";
    var bundleDownloadURL =
      config.rapidServerPath + config.DownloadFileWithoutAuth;
    var downloadFilePath = downloadFileName;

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
      })
      .progress((percent) => {
        const processPercent = Number(percent * 100);
        console.log("DOWNLOAD PERCENT -: " + percent * 100 + "%");
      })
      .done(() => {
        console.log("Download is done!");
        unzip(folderPath + downloadFileName, folderPath, "UTF-8")
          .then(async (path) => {
            console.log(`UnZip completed at ${path}`);
            const versionofBooksCover =
              await coreService.getBookCoversVersion();
            await common.setAsyncVal(
              "BookCoversVersion",
              versionofBooksCover.data.booksCoverZipVersion
            );
            await RNFS.unlink(folderPath + downloadFileName);
            
            // Fire event to notify that download is complete
            DeviceEventEmitter.emit(BOOK_UPDATE_EVENTS.DOWNLOAD_COMPLETE, {
              success: true,
              path: path,
            });
            console.log("📢 Event fired: BOOK_DOWNLOAD_COMPLETE");
            
            resolve(true);
          })
          .catch((error) => {
            console.error(error);
            // Fire error event
            DeviceEventEmitter.emit(BOOK_UPDATE_EVENTS.DOWNLOAD_ERROR, {
              error: error.message || "Unzip failed",
            });
            reject(error);
          });
      })
      .error((error) => {
        console.log("DownloadingAssetsAgain Download canceled due to error: ", error);
        common.showAlertMsg("ERROR : Contact Support", error, "danger", 2000);
        
        // Fire error event
        DeviceEventEmitter.emit(BOOK_UPDATE_EVENTS.DOWNLOAD_ERROR, {
          error: error.message || "Download failed",
        });
        
        reject(error);
      });
  });
};

export default {
  checkAndUpdateBooks,
};

