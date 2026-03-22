import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import {
  View,
  StyleSheet,
  ImageBackground,
  Platform,
  Text,
} from "react-native";
import { isTablet } from "../../utils/responsive";
import { useWindowDimensions } from "react-native";
import { COLORS, icons } from "../../constants";
import config from "../../config.json";
import common from "../../services/common";
import coreService from "../../services/coreService";
import {
  useRoute,
  useNavigation,
  useFocusEffect,
} from "@react-navigation/native";
import ListenBookHeader from "./components/ListenBookHeader";
import { Image } from "react-native";
import RNFS, { exists } from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { typography } from "../../constants/theme/theme";
import { Pressable } from "react-native";
import { zip, unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import {
  hideGlobalLoader,
  showGlobalLoader,
} from "../../components/GlobalLoader";

const ListenBookScreen = () => {
  const { width, height } = useWindowDimensions();
  const [availableRec, setAvailableRec] = useState();
  const [defaultRecAvatar, setDefRecAvatar] = useState();
  const [defaultRecFlag, setDefaultRecFlag] = useState();
  const [bookList, setBookList] = useState();
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadParams, setDownloadParams] = useState(null);
  const [reload, setReload] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [childData, setChildData] = useState([]);
  const isLandscape = width > height;
  const route = useRoute();
  const navigation = useNavigation();
  const {
    book: book,
    familyId: familyId,
    currFamilyId: currFamilyId,
  } = route.params;
  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  useFocusEffect(
    useCallback(() => {
      fetchData();
      if (reload) {
        setReload(false);
      }
    }, [reload])
  );

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const user = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const res = await coreService.getAllReadRequest(
        userDetails.UserID,
        userDetails.FamilyID,
        user.token
      );
      const fCMemberItem = await coreService.getFamilyConnections(
        user.token,
        userDetails.UserID
      );
      if (familyId) {
        const _childData = fCMemberItem.data.filter(
          (_child) => _child.FamilyID === familyId
        );
        setChildData(_childData);
      }


      //fetch books
      const books = await coreService.getAllBooks();
      setBookList(books);

      //default recording
      await isDefaultRec(user.token);
      //current recording
      const incoming_req = res?.data?.INCOMINGREADREQUEST?.filter(
        (_i) => _i.ReqStatus === "7" && _i.CreatedForID === userDetails.UserID
      );
      const outgoing_req = res?.data?.OUTGOINGREADREQUEST?.filter(
        (_i) => _i.ReqStatus === "7" && _i.CreatedForID === userDetails.UserID
      );
      const filtered_incoming = incoming_req.filter(
        (_i) => _i.BookID === book.BookID
      );
      // console.log("🚀 ~ fetchData ~ tI:", filtered_incoming);
      const filtered_outgoing = outgoing_req.filter(
        (_i) => _i.BookID === book.BookID
      );
      // console.log("🚀 ~ fetchData ~ tO:", filtered_outgoing);
      const all_req_list = [...filtered_incoming, ...filtered_outgoing].filter(
        (req, index, self) =>
          index === self.findIndex((r) => r.RequestId === req.RequestId)
      );
      // setAvailableRec(all_req_list);
      setAvailableRec([]);

    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSimilarBooks = async (book) => {
    try {
      const res = await coreService.getAllBooks();
      const relatedBooks = res.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );

      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const familyList = await coreService.getFamilyList(
        userData.token,
        userDetails.UserID
      );

      if (familyList.data) {
        const familyIds = familyList.data.map((_f) => _f.FamilyID);
        const res = await coreService.getFamilyBookshelfSubs(
          familyIds,
          userData.token
        );
        const filteredBooks = res.data.filter((_b) =>
          relatedBooks.find((_r) => _r.BookID === _b.BookID)
        );
        return filteredBooks;
      }
      return [];
    } catch (error) {
      console.error("Error fetching similar books:", error);
      return [];
    }
  };

  const checkDefaultRec = async (itemName, token) => {
    await coreService
      .checkIfFileExists(itemName, token)
      .then((fileExists) => {
        if (fileExists.data.success == true && fileExists.data.status == 200) {
          setDefRecAvatar(fileExists.data.defaultReader);
        } else if (
          fileExists.data.success == false &&
          fileExists.data.status == 200
        ) {
          setDefaultRecFlag(false);
        }
      })
      .catch((error) => {
        console.error("1. Error checking file1:  ", error.message);
        common.callWriteLog(error, "CALLING checkDefaultRec");
        if (error.message == "Request failed with status code 404") {
          setDefaultRecFlag(false);
          console.log("File does not exist:   ", error);
        }
      });
  };

  const isDefaultRec = async (token) => {
    var bookDir = config.Recordings + book.Name + "/";
    var bookLocalPath =
      RNBackgroundDownloader.directories.documents +
      bookDir +
      "ReaderSTO/Default";
    await RNFS.exists(bookLocalPath).then((resp) => {
      if (resp) {
        setDefaultRecFlag(true);
        // console.log("DEFAULT REC EXISTS IN LOCAL");
      } else {
        setDefaultRecFlag(false);
        checkDefaultRec(book.Name, token);
      }
    });
  };

  const handleDefaultRecording = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const relatedBooks = bookList.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );
      const filteredBooks = bookList.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );

      // Step 2: Download default recording if it doesn't exist
      const appRecPath =
        Platform.select({
          ios: "",
          android: "file://",
        }) +
        RNBackgroundDownloader.directories.documents +
        "/Recordings/";

      const defaultRecordingPath =
        appRecPath +
        book.Name +
        "/" +
        "Reader" +
        defaultRecAvatar +
        "STO" +
        "/" +
        "Default";


      // Helper function to navigate to BookView
      const navigateToBookView = () => {
        navigation.navigate("BookView", {
          bookItem: book,
          bookPages: book.DemoPageID
            ? book.DemoPageID.split(",").map((element) => element.trim())
            : [],
          childItem: null,
          recordFromName: "Reader" + defaultRecAvatar + "STO",
          recordToName: "Default",
          recFlag: true,
          mode: "Listen",
          isPurchased: true,
          familyID: userData.FamilyID,
          reqItem: null,
          bookshelfData: null,
          parentScreen: "ListenBookScreen",
          showDemoOnly: false,
          defRecAvatar: defaultRecAvatar,
          familyName: userData.FamilyName,
          childList: childData,
          currFamilyId: currFamilyId,
          familyId: familyId,
          similarBooksList: filteredBooks,
          childView: false,
        });
      };

      console.log("Step 2: Checking for download of default recording...");
      try {
        await downloadBundleDefault(
          book,
          "Reader" + defaultRecAvatar + "STO",
          "Default",
          userDetails,
          bookList,
          userData,
          childData,
          filteredBooks
        );
        console.log(
          "Default recording download completed - navigating to BookView"
        );
        navigateToBookView();
      } catch (error) {
        console.log("🚀 ~ handleDefaultRecording ~ error:", error);

        // Check if recording exists locally despite download error
        // This allows graceful degradation - use existing recording if available
        try {
          const recordingStillExists = await RNFS.exists(defaultRecordingPath);
          if (recordingStillExists) {
            // Check if directory has content
            try {
              const files = await RNFS.readDir(defaultRecordingPath);
              if (files.length > 0) {
                console.log(
                  "Recording exists locally despite download error - navigating with existing recording"
                );
                // common.showAlertMsg(
                //   "Info",
                //   "Using existing recording. Some features may be limited.",
                //   "info",
                //   2000
                // );
                navigateToBookView();
                return; // Exit early - navigation handled
              }
            } catch (readDirError) {
              console.warn("Error checking recording directory:", readDirError);
            }
          }
        } catch (checkError) {
          console.warn("Error checking if recording exists:", checkError);
        }

        // If we reach here, recording doesn't exist or is empty
        common.showAlertMsg(
          "Error",
          "Failed to download default recording. Please try again.",
          "danger",
          3000
        );
        hideGlobalLoader();
      }
    } catch (outerError) {
      console.error("🚀 ~ handleDefaultRecording ~ outer error:", outerError);
      common.showAlertMsg(
        "Error",
        "An unexpected error occurred. Please try again.",
        "danger",
        3000
      );
      hideGlobalLoader();
    }
  };

  const downloadBundleDefault = async (
    item,
    fromName,
    toName,
    userData,
    bookList,
    user,
    _childData,
    filteredBooks
  ) => {
    // Return a Promise that resolves when download and unzip are complete
    return new Promise(async (resolve, reject) => {
      var recFileName = item.Name + "-" + fromName.trim() + "-" + toName.trim();
      var downloadFileName =
        "Default/" +
        item.Name +
        "-" +
        fromName.trim() +
        "-" +
        toName.trim() +
        ".zip";
      var folderPath =
        RNBackgroundDownloader.directories.documents + "/Recordings/";
      var bundleDownloadURL =
        config.rapidServerPath + config.DownloadFileFromS3;
      var downloadFilePath = config.Recordings + downloadFileName;

      // Use downloadFilePath as the file key for AsyncStorage
      // Sanitize the path to make it safe for AsyncStorage key usage
      const fileKey =
        "FileTimestamp_" + downloadFilePath.replace(/[^a-zA-Z0-9]/g, "_");

      // Check if default recording already exists locally
      const defaultRecordingPath =
        folderPath + item.Name + "/" + fromName.trim() + "/" + toName.trim();
      const recordingExists = await RNFS.exists(defaultRecordingPath);

      // Check if file needs update before proceeding
      const storedTimestamp = await common.getFileTimestamp(fileKey);
      let needsUpdate = true;
      let serverLastModified = null;

      // Always call API to get server timestamp (handles all scenarios)
      if (user && user.token) {
        try {
          // Check if the directory has actual content (if it exists)
          let hasContent = false;
          if (recordingExists) {
            try {
              const files = await RNFS.readDir(defaultRecordingPath);
              hasContent = files.length > 0;
            } catch (error) {
              console.log("Error checking default recording directory:", error);
            }
          }

          console.log("Checking default recording update status with API...");
          const updateCheck = await coreService.checkFileS3Update(
            downloadFilePath,
            storedTimestamp || null, // Pass null if no stored timestamp
            user.token
          );

          if (updateCheck && updateCheck.data) {
            serverLastModified = updateCheck.data.serverLastModified;

            if (storedTimestamp) {
              // We have a stored timestamp - check if update is needed
              needsUpdate = updateCheck.data.needsUpdate === true;

              if (!needsUpdate && hasContent) {
                console.log(
                  "Default recording is up-to-date and exists locally, skipping download"
                );
                // Resolve immediately since recording exists and is up-to-date
                // Navigation will be handled by the caller (handleDefaultRecording)
                resolve();
                return;
              } else if (!needsUpdate && !hasContent) {
                // Timestamp says up-to-date but file missing or empty, force download
                console.log(
                  "Default recording timestamp exists but file missing or empty, downloading..."
                );
                needsUpdate = true;
              } else {
                console.log(
                  "Default recording needs update, proceeding with download"
                );
              }
            } else {
              // No stored timestamp - first time download or folder doesn't exist
              if (hasContent) {
                // File exists but no timestamp - assume it's old, download to get latest
                console.log(
                  "Default recording exists but no timestamp, proceeding with download to get latest version"
                );
                needsUpdate = true;
              } else {
                // No file, no timestamp - first time download
                console.log(
                  "No stored timestamp (first download or folder missing), proceeding with download"
                );
                needsUpdate = true;
              }
            }
          }
        } catch (error) {
          console.error(
            "Error checking default recording update, proceeding with download:",
            error
          );
          // On error, proceed with download as safe default
          needsUpdate = true;
        }
      } else {
        // No user token available
        if (recordingExists) {
          try {
            const files = await RNFS.readDir(defaultRecordingPath);
            if (files.length > 0) {
              console.log(
                "Default recording exists locally but no token, resolving immediately"
              );
              resolve();
              return;
            }
          } catch (error) {
            console.log("Error checking default recording directory:", error);
          }
        }
        console.log("No user token available, proceeding with download");
        needsUpdate = true;
      }

      // Only show loading indicator if we actually need to download
      if (needsUpdate) {
        showGlobalLoader({ width: 200, fps: 18 });
      }

      // Define paths for download
      const defaultRecordingPathForDownload =
        folderPath + item.Name + "/" + fromName.trim() + "/" + toName.trim();
      const zipFilePath =
        defaultRecordingPathForDownload + "/" + recFileName + ".zip";

      // Ensure parent directory exists before download
      try {
        const parentDir = folderPath + item.Name + "/" + fromName.trim();
        const dirExists = await RNFS.exists(parentDir);
        if (!dirExists) {
          await RNFS.mkdir(parentDir);
        }
        // Create the full directory path if it doesn't exist
        const recDirExists = await RNFS.exists(defaultRecordingPathForDownload);
        if (!recDirExists) {
          await RNFS.mkdir(defaultRecordingPathForDownload);
        }
      } catch (error) {
        console.error("Error creating directory structure:", error);
        // Continue with download - RNBackgroundDownloader might create it
      }

      RNBackgroundDownloader.download({
        id: `default_${item.BookID}_${fromName}_${toName}`,
        url: bundleDownloadURL,
        headers: {
          Apikey: "XYZ",
          Authorization: user ? user.token : "",
          path: downloadFilePath,
        },
        destination: zipFilePath,
      })
        .begin((expectedBytes) => {
          console.log(
            `DOWNLOADING DEFAULT RECORDING - ${expectedBytes} bytes!`
          );
        })
        .progress((percent) => {
          console.log("DOWNLOAD PERCENT -: " + Number(percent * 100) + "%");
        })
        .done(() => {
          console.log("Default recording download is done!");

          // Delete existing extracted files/folders before extraction to ensure clean update
          // But keep the zip file - we'll delete it after extraction
          RNFS.exists(defaultRecordingPathForDownload)
            .then(async (exists) => {
              if (exists) {
                try {
                  // Read directory to delete only the extracted contents, not the zip file
                  const files = await RNFS.readDir(
                    defaultRecordingPathForDownload
                  );
                  for (const file of files) {
                    // Don't delete the zip file - we need it for extraction
                    if (!file.name.endsWith(".zip")) {
                      console.log(
                        `Deleting existing file before extraction: ${file.name}`
                      );
                      await RNFS.unlink(file.path);
                    }
                  }
                } catch (error) {
                  console.error(
                    "Error deleting existing files (may not exist):",
                    error
                  );
                  // Continue with extraction even if deletion fails
                }
              }
            })
            .catch((error) => {
              console.error("Error checking directory:", error);
            })
            .finally(() => {
              // Unzip the file after deletion attempt
              unzip(zipFilePath, defaultRecordingPathForDownload, "UTF-8")
                .then(async (path) => {
                  console.log(`UnZip completed at ${path}`);

                  // Delete the zip file after successful extraction
                  try {
                    await RNFS.unlink(zipFilePath);
                  } catch (unlinkError) {
                    console.warn(
                      "Error deleting zip file (non-critical):",
                      unlinkError
                    );
                    // Non-critical error, continue
                  }

                  // Store the server's last modified timestamp
                  if (serverLastModified) {
                    await common.setFileTimestamp(fileKey, serverLastModified);
                    console.log(
                      "Default recording timestamp stored:",
                      serverLastModified
                    );
                  } else {
                    // Don't store timestamp if server timestamp unavailable
                    // This ensures next check will treat it as fresh download and get real server timestamp
                    console.log(
                      "Server timestamp not available, skipping storage to ensure fresh check next time"
                    );
                  }

                  // Hide loading indicator
                  hideGlobalLoader();

                  // Resolve the promise after successful unzip - navigation will be handled by caller
                  console.log(
                    "Default recording download and extraction completed successfully"
                  );
                  resolve();
                })
                .catch((error) => {
                  console.error("Error in unzipping: ", error);
                  hideGlobalLoader();
                  common.showAlertMsg(
                    "ERROR",
                    "Failed to extract recording files. Please try again.",
                    "danger",
                    3000
                  );
                  common.callWriteLog(
                    typeof error === "string" ? error : JSON.stringify(error),
                    "Error in unzipping default recording"
                  );
                  reject(error);
                });
            });
        })
        .error((error) => {
          console.log(
            "Default recording download canceled due to error: ",
            error
          );
          hideGlobalLoader();
          common.showAlertMsg(
            "ERROR",
            "Default Recording Not Found, Please Try again",
            "danger",
            3000
          );
          common.callWriteLog(
            typeof error === "string" ? error : JSON.stringify(error),
            "Default recording download canceled due to error"
          );
          reject(error);
        });
    });
  };

  const downloadRecordingBundle = async (request, userDetails) => {
    console.log("downloadRecordingBundle called with request:", request);
    try {
      showGlobalLoader({ width: 200, fps: 18 });
      if (bookList.length > 0) {
        const user = await common.getAsyncVal("LoggedUser");
        const book = bookList?.find((b) => b.BookID === request.BookID);
        const userData = await common.getAsyncVal("LoggedUser");
        const fCMemberItem = await coreService.getFamilyConnections(
          userData.token,
          userDetails.UserID
        );
        const _childData = fCMemberItem.data.filter(
          (_child) => _child.FamilyID === request.FamilyID
        );
        const filteredBooks = await fetchSimilarBooks(book);
        console.log(
          "downloadRecordingBundle called with request:",
          request.RequestId
        );
        if (!book) {
          console.error("Book not found for request:", request.BookID);
          return;
        }

        const downloadFileName =
          book.Name +
          "-" +
          userDetails.FullName.trim() +
          "-" +
          (request.REQUESTOR || request.CreatedByName) +
          ".zip";
        const bundleDownloadURL =
          config.rapidServerPath + config.DownloadFileFromS3;
        const downloadFilePath = config.Recordings + downloadFileName;
        const folderPath =
          RNBackgroundDownloader.directories.documents + "/Recordings/";

        console.log("Download details:", {
          fileName: downloadFileName,
          url: bundleDownloadURL,
          path: downloadFilePath,
          folderPath: folderPath,
        });

        // Show loading indicator

        // Return a Promise that resolves when download and unzip are complete
        return new Promise((resolve, reject) => {
          console.log("Creating download task...");
          RNBackgroundDownloader.download({
            id: String(request.RequestId),
            url: bundleDownloadURL,
            headers: {
              Apikey: "XYZ",
              Authorization: user.token,
              path: downloadFilePath,
            },
            destination:
              folderPath +
              "/" +
              book.Name +
              "/" +
              userDetails.FullName.trim() +
              "/" +
              (request.REQUESTOR || request.CreatedByName) +
              ".zip",
          })
            .begin((expectedBytes) => {
              console.log(`DOWNLOADING RECORDING - ${expectedBytes} bytes!`);
            })
            .progress((percent) => {
              const processPercent = Number(percent * 100);
              console.log("DOWNLOAD PERCENT -: " + processPercent + "%");
            })
            .done(() => {
              console.log("Download is done!");
              // Unzip the downloaded file
              unzip(
                folderPath +
                "/" +
                book.Name +
                "/" +
                userDetails.FullName.trim() +
                "/" +
                (request.REQUESTOR || request.CreatedByName) +
                ".zip",
                folderPath +
                "/" +
                book.Name +
                "/" +
                userDetails.FullName.trim() +
                "/" +
                (request.REQUESTOR || request.CreatedByName),
                "UTF-8"
              )
                .then((path) => {
                  console.log(`UnZip completed at ${path}`);
                  // Remove the zip file after extraction
                  RNFS.unlink(
                    folderPath +
                    "/" +
                    book.Name +
                    "/" +
                    userDetails.FullName.trim() +
                    "/" +
                    (request.REQUESTOR || request.CreatedByName) +
                    ".zip"
                  );
                  // Hide loading indicator
                  hideGlobalLoader();
                  // Resolve the promise after successful unzip
                  console.log("Resolving download promise");
                  resolve();
                })
                .catch((error) => {
                  console.error("Unzip error:", error);
                  // Hide loading indicator on error
                  hideGlobalLoader();
                  reject(error);
                });
            })
            .error((error) => {
              console.log("Download cancelled due to error: ", error);
              // Hide loading indicator on error
              hideGlobalLoader();
              common.showAlertMsg(
                "ERROR",
                "Recordings Not Downloaded, Please Try again",
                "danger",
                3000
              );
              reject(error);
            });
        });
      } else {
        console.log("bookList not available");
        common.showAlertMsg("Error", "Book list not available", "danger", 3000);
        setReload(true);
      }
    } catch (error) {
      console.error("Error downloading recording bundle:", error);
      // Hide loading indicator on error
      hideGlobalLoader();
      common.showAlertMsg(
        "Error",
        "Failed to download recording",
        "danger",
        3000
      );
      throw error;
    }
  };

  const handleRecording = async (request) => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      const book = bookList?.find((b) => b.BookID === request.BookID);
      if (!book) {
        console.error("Book not found for request:", request.BookID);
        common.showAlertMsg("Error", "Book not found", "danger", 3000);
        return;
      }

      // Get family connections and related data
      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
      const familyIDs = connFamilyInfo.map((family) => family.FamilyID);
      const res = await coreService.getRecordedBooksForChild(
        familyIDs,
        userDetails.UserID,
        userData.token
      );
      const filteredRecReq = res.data.filter(
        (obj) => obj.FamilyID == userDetails.FamilyID
      );

      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const _childData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === request.FamilyID
      );

      // Get similar books
      const relatedBooks = bookList.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );
      const filteredBooks = bookList.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );

      // Check if book content exists locally
      const appBookPath =
        Platform.select({
          ios: "",
          android: "file://",
        }) +
        RNBackgroundDownloader.directories.documents +
        "/book-photos/";

      const bookPath = appBookPath + book.ImagePath + "/" + book.Name + "/";
      const bookExists = await RNFS.exists(bookPath);

      // Check if recording exists locally
      const appRecPath =
        Platform.select({
          ios: "",
          android: "file://",
        }) +
        RNBackgroundDownloader.directories.documents +
        "/Recordings/";

      const recordingPath =
        appRecPath +
        book.Name +
        "/" +
        userDetails.FullName.trim() +
        "/" +
        (request.REQUESTOR || request.CreatedByName);

      const recordingExists = await RNFS.exists(recordingPath);

      console.log("Recording check:", {
        bookExists,
        recordingExists,
        bookPath,
        recordingPath,
      });

      // Navigation function to avoid code duplication
      const navigateToBookView = () => {
        navigation.navigate("BookView", {
          bookItem: book,
          bookPages: book.DemoPageID
            ? book.DemoPageID.split(",").map((element) => element.trim())
            : [],
          childItem: null,
          recordFromName: request.REQUESTEE,
          recordToName: request.REQUESTOR,
          recFlag: true,
          mode: "Listen",
          isPurchased: true,
          familyID: userDetails.FamilyID,
          reqItem: request,
          bookshelfData: null,
          parentScreen: "ListenBookScreen",
          showDemoOnly: false,
          defRecAvatar: null,
          familyName: userDetails.FamilyName,
          childList: _childData,
          currFamilyId: request.FamilyID,
          familyId: userDetails.FamilyID,
          similarBooksList: filteredBooks,
          childView: false,
        });
      };

      if (bookExists && recordingExists) {
        // Both book and recording exist - navigate directly
        console.log("Both book and recording exist - navigating to BookView");
        navigateToBookView();
      } else if (bookExists && !recordingExists) {
        // Book exists but recording doesn't - download recording first
        console.log(
          "Book exists but recording doesn't - downloading recording"
        );
        try {
          common.showAlertMsg("Info", "Downloading recording...", "info", 2000);
          await downloadRecordingBundle(request, userDetails);
          console.log("Recording download completed - navigating to BookView");
          navigateToBookView();
        } catch (error) {
          console.error("Failed to download recording:", error);
          common.showAlertMsg(
            "Error",
            "Failed to download recording. Please try again.",
            "danger",
            3000
          );
        }
      } else {
        // Book doesn't exist - show download modal for book content
        console.log("Book content doesn't exist - showing download modal");

        // Download recording first if it doesn't exist
        if (!recordingExists) {
          try {
            console.log("Downloading recording bundle first...");
            await downloadRecordingBundle(request, userDetails);
            console.log("Recording download completed");
          } catch (error) {
            console.error("Failed to download recording:", error);
            // Continue with book download even if recording fails
          }
        }

        // Set up download parameters for the book download modal
        setDownloadParams({
          user: userData,
          filteredRecReq: filteredRecReq,
          action: "Listen",
          book: book,
          request: request,
          userDetails: userDetails,
          _childData: _childData,
          filteredBooks: filteredBooks,
        });
        setShowDownloadModal(true);
      }
    } catch (error) {
      console.error("Error in handleRecording:", error);
      common.showAlertMsg(
        "Error",
        "Failed to process recording request",
        "danger",
        3000
      );
    }
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.signup_background}
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{
          transform: [{ scale: 1.5 }],
        }}
      >
        <SafeAreaView style={styles.safe_area}>
          <View style={styles.white_overlay} />
          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.inner_container}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={100}
            enableResetScrollToCoords={true}
            keyboardOpeningTime={0}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={
                !isLandscape
                  ? !isTablet()
                    ? styles.container
                    : styles.container_tablet
                  : !isTablet()
                    ? styles.container_landscape
                    : styles.container_landscape_tablet
              }
            >
              <ListenBookHeader
                title="Available Recordings"
                onBack={() => navigation.goBack()}
              />
              {isLoading ? (
                <View style={[styles.greenBirdContainer, { height: height - 150 }]}>
                  <View style={styles.greenBirdCircle}>
                    <Image
                      source={icons.green_bird}
                      style={styles.greenBirdIcon}
                    />
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.space_44} />
                  <View style={styles.img_bg}>
                    <Image
                      style={styles.img}
                      source={
                        book.ImagePath
                          ? {
                            uri: appBookPath + book.ImagePath + "/COVERFRONT.jpg",
                          }
                          : { uri: appBookPath + "defaultBook.jpg" }
                      }
                    />
                  </View>
                  {Array.isArray(availableRec) && availableRec.length > 0 ? (
                    <View style={styles.gridContainer}>
                      {availableRec.map((rec, idx) => (
                        <Pressable
                          key={rec.RequestId || idx}
                          style={styles.card}
                          onPress={() => {
                            handleRecording(rec);
                          }}
                        >
                          <View style={styles.avatarWrapper}>
                            <Image
                              style={styles.avatar}
                              source={
                                rec.REQUESTOR_AVATAR
                                  ? { uri: userImagePath + rec.REQUESTOR_AVATAR }
                                  : icons.child3_icon
                              }
                            />
                            <Image source={icons.mic_red} style={styles.micIcon} />
                          </View>
                          <View style={styles.nameWrapper}>
                            <Text style={styles.nameText}>
                              {rec.REQUESTOR || "-"}
                            </Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  ) : defaultRecAvatar ? (
                    <View style={styles.gridContainer}>
                      <Pressable
                        style={styles.card}
                        onPress={() => handleDefaultRecording()}
                      >
                        <View style={styles.avatarWrapper}>
                          <Image
                            style={styles.avatar}
                            source={
                              defaultRecAvatar == "GPa"
                                ? icons.GPa_icon
                                : defaultRecAvatar == "GMa"
                                  ? icons.GMa_icon
                                  : defaultRecAvatar == "Dad"
                                    ? icons.Dad_icon
                                    : icons.Mom_icon
                            }
                          />
                          <Image source={icons.mic_red} style={styles.micIcon} />
                        </View>
                        <View style={styles.nameWrapper}>
                          <Text style={styles.nameText}>
                            {defaultRecAvatar == "GPa"
                              ? "Grandpa Owl"
                              : defaultRecAvatar == "GMa"
                                ? "Grandma Owl"
                                : defaultRecAvatar == "Dad"
                                  ? "Daddy Owl"
                                  : "Mama Owl"}
                          </Text>
                        </View>
                      </Pressable>
                    </View>
                  ) : null}
                </>
              )}
            </View>
          </KeyboardAwareScrollView>
        </SafeAreaView>
        {/* Download Modal */}
        {showDownloadModal && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Download Required</Text>
              <Text style={styles.modalMessage}>
                This book needs to be downloaded before you can listen to
                recordings.
              </Text>
              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowDownloadModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.downloadButton]}
                  onPress={() => {
                    // Handle download logic here
                    setShowDownloadModal(false);
                    // Navigate to BookDetails for download
                    navigation.navigate("BookDetails", {
                      book: downloadParams?.book,
                      showPurchaseModal: false,
                      showGiftModal: false,
                    });
                  }}
                >
                  <Text style={styles.downloadButtonText}>Download</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}

      </ImageBackground>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "70%",
    alignItems: "center",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    alignItems: "center",
    width: "70%",
    alignSelf: "center",
  },
  img_bg: {
    width: 80,
    height: 80,
    borderRadius: 99,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    alignSelf: "center",
  },
  space_44: {
    marginTop: 44,
  },
  img: {
    width: 80,
    height: 80,
    borderRadius: 99,
    resizeMode: "cover",
    overflow: "hidden",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 32,
    marginLeft: 40,
    marginRight: 40,
  },
  card: {
    width: "48%",
    marginBottom: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderStyle: "dashed",
    borderRadius: 16,
    marginRight: 5,
    paddingVertical: 8,
    backgroundColor: COLORS.white,
  },
  avatarWrapper: {
    width: 80,
    height: 80,
    overflow: "hidden",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    // marginBottom: 8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 99,
    resizeMode: "cover",
  },
  micIcon: {
    width: 24,
    height: 24,
    right: 5,
    position: "absolute",
    bottom: 5,
    zIndex: 2,
    resizeMode: "contain",
  },
  nameWrapper: {
    alignItems: "center",
    // marginTop: 4,
  },
  nameText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.black,
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    margin: 20,
    maxWidth: 400,
    width: "90%",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    marginBottom: 12,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.text2,
    marginBottom: 24,
    textAlign: "center",
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
  },
  downloadButton: {
    backgroundColor: COLORS.progressBar,
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.progressBar,
  },
  downloadButtonText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.white,
  },
  greenBirdContainer: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  greenBirdCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },
  greenBirdIcon: {
    width: 56,
    height: 42,
    resizeMode: "contain",
  },
});

export default ListenBookScreen;
