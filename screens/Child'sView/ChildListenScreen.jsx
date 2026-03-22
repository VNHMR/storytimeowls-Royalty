import React, { useCallback, useEffect, useState } from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  ScrollView,
  Image,
  Platform,
} from "react-native";
import { unzip } from "react-native-zip-archive";
import RNFS from "react-native-fs";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import Orientation from "react-native-orientation-locker";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import config from "../../config.json";
import common from "../../services/common";
import coreService from "../../services/coreService";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import _ from "lodash";
import RequestSentModal from "./components/RequestSentModal";
import DownloadModal from "../Bookshelves/components/DownloadModal";
import {
  hideGlobalLoader,
  showGlobalLoader,
} from "../../components/GlobalLoader";

const ChildListenScreen = () => {
  const [defaultRecAvatar, setDefRecAvatar] = useState();
  const [defaultRecFlag, setDefaultRecFlag] = useState();
  const [filteredRequestees, setFilteredRequestees] = useState([]);
  const [showRequestSentModal, setShowRequestSentModal] = useState(false);
  const [selectedRequestee, setSelectedRequestee] = useState(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadParams, setDownloadParams] = useState(null);
  const route = useRoute();
  const { bookDetails, requestees, childDetails } = route.params || {};
  const [listenList, setListenList] = useState();
  const [books, setBooks] = useState([]);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();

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
      Orientation.lockToLandscape();
    }, [])
  );

  useEffect(() => {
    fetchDefaultRec();
    fetchListenList();
    fetchBooks();
  }, []);

  const fetchDefaultRec = async () => {
    const user = await common.getAsyncVal("LoggedUser");
    checkDefaultRec(bookDetails.Name, user.token);
  };

  const fetchListenList = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const familyDetails = await coreService.getFamilyDetails(
      userData.token,
      userDetails.FamilyID
    );
    const filteredFamily = familyDetails.data.filter(
      (fD) => fD.IsChildren == 0 && fD.IsACTIVE == 1 && fD.IsReader == 1
    );
    const res = await coreService.getAllReadRequest(
      userDetails.UserID,
      userDetails.FamilyID,
      userData.token
    );
    const filteredIncomingRequests = res.data.INCOMINGREADREQUEST.filter(
      (request) =>
        request.ReqStatus === "7" &&
        request.CreatedByID === childDetails.MemberUserID &&
        request.BookID === bookDetails.BookID
    );
    const f_IR = res.data.INCOMINGREADREQUEST.filter(
      (request) =>
        request.CreatedByID === childDetails.MemberUserID &&
        request.BookID === bookDetails.BookID
    );
    const filteredOutgoingRequests = res.data.OUTGOINGREADREQUEST.filter(
      (request) =>
        request.ReqStatus === "7" &&
        request.CreatedByID === childDetails.MemberUserID &&
        request.BookID === bookDetails.BookID
    );
    const f_OR = res.data.OUTGOINGREADREQUEST.filter(
      (request) =>
        request.CreatedByID === childDetails.MemberUserID &&
        request.BookID === bookDetails.BookID
    );

    const allRequest = _.uniqBy(
      [...filteredIncomingRequests, ...filteredOutgoingRequests],
      "RequestId"
    );
    const all_request = _.uniqBy([...f_IR, ...f_OR], "RequestId");
    console.log("ALL REQUESTS---", allRequest);
    setListenList(allRequest);
    const f_requestees = filteredFamily.filter((_r) => {
      const isRequestee = all_request.find(
        (r) => r.CreatedForID === _r.MemberUserID
      );
      return isRequestee ? null : _r;
    });
    setFilteredRequestees(f_requestees);
  };

  const fetchBooks = async () => {
    const user = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const familyList = await coreService.getFamilyList(
      user.token,
      userDetails.UserID
    );
    if (familyList.data) {
      const familyIds = familyList.data.map((_f) => _f.FamilyID);
      const res = await coreService.getFamilyBookshelfSubs(
        familyIds,
        user.token
      );
      const sortedBookList = _.sortBy(res.data, "Name");
      setBooks(sortedBookList);
    }
  };

  const makeReadRequest = async (
    userDetails,
    bookItem,
    childData,
    adminData,
    userData
  ) => {
    let requestData = {};
    (requestData.Subject = "Please read " + bookItem.Name + " to me!"),
      (requestData.BookID = bookItem.BookID),
      (requestData.BookName = bookItem.Name),
      (requestData.CreatedByID = childData.MemberUserID),
      (requestData.CreatedByName = childData.FullName.trim()),
      (requestData.CreatedForID = userDetails.MemberUserID), // requesteeId),
      (requestData.CreatedForName = userDetails.FullName.trim()), // requesteeName),
      (requestData.TypeOfReq = 2),
      (requestData.TypeOfReqName = "ReadRequest"),
      (requestData.AdminID = adminData.FamilyAdminID),
      (requestData.AdminName = (
        adminData.FirstName +
        " " +
        adminData.LastName
      ).trim()),
      (requestData.FamilyID = adminData.FamilyID),
      (requestData.FamilyName = adminData.FamilyName.trim()),
      (requestData.Comments = ""),
      (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());
    (requestData.ReqStatusText = "Created"),
      (requestData.ReqStatus = "1"),
      (requestData.IsActive = 1),
      // const requesteeDetail = familyDetails.filter(
      //   (obj) => obj.MemberUserID == userDetails.Key
      // );
      (requestData.CreatedForEmail = userDetails.EMail);
    await generateRequest(
      JSON.stringify(requestData),
      null,
      childData,
      userData
    );
  };

  const generateRequest = async (requestData, emailPairWL, child, userData) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        await coreService
          .generateRequest(reqData, emailPairWL, userData.token)
          .then(async (response) => {
            setShowRequestSentModal(true);
            await fetchListenList();
          });
      }
    } catch (error) {
      console.log("ERROR--   ", error);
      // if (!(error.response.status == 200)) {
      // common.showAlertMsg("ERROR", error, "warning", 3000);
      common.callWriteLog(error, "Error in generateRequest");
      // }
    }
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date;
  };

  const handleBackButtonPress = () => {
    navigation.goBack();
  };

  const handleBookshelvesButtonPress = () => {
    navigation.navigate("ChildsViewBookshelf", { childDetails: childDetails });
  };

  const checkDefaultRec = async (itemName, token) => {
    try {
      const fileExists = await coreService.checkIfFileExists(itemName, token);

      if (fileExists.data.success == true && fileExists.data.status == 200) {
        console.log("FILE EXISTS--", fileExists.data.defaultReader);
        setDefRecAvatar(fileExists.data.defaultReader);
      } else if (
        fileExists.data.success == false &&
        fileExists.data.status == 200
      ) {
        setDefaultRecFlag(false);
      }
    } catch (error) {
      console.error("1. Error checking file1:  ", error.message);
      if (error.message == "Request failed with status code 404") {
        setDefaultRecFlag(false);
        console.log("File does not exist:   ", error);
      }
    }
  };

  const handleRequest = async (fR) => {
    console.log("Requestee:------", fR);
    setSelectedRequestee(fR);
    const userData = await common.getAsyncVal("LoggedUser");
    const admin = await common.getAsyncVal("FamilyAdminData");
    await makeReadRequest(fR, bookDetails, childDetails, admin, userData);
  };

  const handleDownload = async () => {
    try {
      setShowDownloadModal(false);

      if (downloadParams?.action === "defaultRecording") {
        // Handle default recording flow
        await handleDefaultRecordingDownload();
      } else if (downloadParams?.action === "listeningScreen") {
        // Handle listening screen flow
        await handleListeningScreenDownload();
      } else {
        // Fallback to original downloadBook logic
        await downloadBook(
          downloadParams?.user,
          true // isPurchased
        );
      }
    } catch (error) {
      console.error("Error handling download:", error);
      common.showAlertMsg(
        "Error",
        "Failed to start download. Please try again.",
        "danger",
        3000
      );
    }
  };

  const handleDefaultRecordingDownload = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      // Show loading indicator for the entire process
      showGlobalLoader({ width: 200, fps: 18 });

      // Step 1: Download book content first
      console.log("Step 1: Downloading book content...");
      await downloadBookContent(bookDetails, userData, userDetails);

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
        bookDetails.Name +
        "/" +
        "Reader" +
        defaultRecAvatar +
        "STO" +
        "/" +
        "Default";

      const recordingExists = await RNFS.exists(defaultRecordingPath);

      if (!recordingExists) {
        console.log("Step 2: Downloading default recording...");
        const fCMemberItem = await coreService.getFamilyConnections(
          userData.token,
          userDetails.UserID
        );
        const _childData = fCMemberItem.data.filter(
          (_child) => _child.FamilyID === userDetails.FamilyID
        );
        const relatedBooks = books.filter(
          (obj) =>
            obj.BookID != bookDetails?.BookID &&
            (obj.Author == bookDetails?.Author ||
              obj.Category == bookDetails?.Category ||
              obj.Tags == bookDetails?.Tags)
        );
        const filteredBooks = books.filter((_b) =>
          relatedBooks.find((_r) => _r.BookID === _b.BookID)
        );

        await downloadBundleDefault(
          bookDetails,
          "Reader" + defaultRecAvatar + "STO",
          "Default",
          userDetails,
          books,
          userData,
          _childData,
          filteredBooks
        );
        console.log("Default recording download completed");
      }

      // Step 3: Navigate to BookView with both book and recording available
      console.log("Step 3: Navigating to BookView...");
      hideGlobalLoader();

      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const _childData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === userDetails.FamilyID
      );
      const relatedBooks = books.filter(
        (obj) =>
          obj.BookID != bookDetails?.BookID &&
          (obj.Author == bookDetails?.Author ||
            obj.Category == bookDetails?.Category ||
            obj.Tags == bookDetails?.Tags)
      );
      const filteredBooks = books.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );

      navigation.navigate("BookView", {
        bookItem: bookDetails,
        bookPages: bookDetails.DemoPageID
          ? bookDetails.DemoPageID.split(",").map((element) => element.trim())
          : [],
        childItem: childDetails,
        recordFromName: "Reader" + defaultRecAvatar + "STO",
        recordToName: "Default",
        recFlag: true,
        mode: "Listen",
        isPurchased: true,
        familyID: userDetails.FamilyID,
        reqItem: null,
        bookshelfData: null,
        parentScreen: "ChildListenScreen",
        showDemoOnly: false,
        defRecAvatar: defaultRecAvatar,
        familyName: userDetails.FamilyName,
        childList: _childData,
        currFamilyId: userDetails.FamilyID,
        familyId: userDetails.FamilyID,
        similarBooksList: filteredBooks,
        childView: true,
      });
    } catch (error) {
      hideGlobalLoader();
      console.error("Failed to download book and recording:", error);
      common.showAlertMsg(
        "Error",
        "Failed to download book content. Please try again.",
        "danger",
        3000
      );
    }
  };

  const handleListeningScreenDownload = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const request = downloadParams?.request;

      if (!request) {
        console.error("Request not found in download params");
        return;
      }

      const book = books.find((b) => b.BookID === request.BookID);
      if (!book) {
        console.error("Book not found for request:", request.BookID);
        return;
      }

      // Show loading indicator for the entire process
      showGlobalLoader({ width: 200, fps: 18 });

      // Step 1: Download book content first
      console.log("Step 1: Downloading book content...");
      await downloadBookContent(book, userData, userDetails);

      // Step 2: Download recording if it doesn't exist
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
        (request.REQUESTEE || request.CreatedForName) +
        "/" +
        (request.REQUESTOR || request.CreatedByName);

      const recordingExists = await RNFS.exists(recordingPath);

      if (!recordingExists) {
        console.log("Step 2: Downloading recording bundle...");
        await downloadRecordingBundle(request, userDetails);
        console.log("Recording bundle download completed");
      }

      // Step 3: Navigate to BookView with both book and recording available
      console.log("Step 3: Navigating to BookView...");
      hideGlobalLoader();

      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const _childData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === request.FamilyID
      );
      const relatedBooks = books.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );
      const filteredBooks = books.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );
      request.REQUESTOR = childDetails?.FullName?.trim();
      navigation.navigate("BookView", {
        bookItem: book,
        bookPages: book.DemoPageID
          ? book.DemoPageID.split(",").map((element) => element.trim())
          : [],
        childItem: childDetails,
        recordFromName: request.REQUESTEE,
        recordToName: childDetails?.FullName?.trim(),
        recFlag: true,
        mode: "Listen",
        isPurchased: true,
        familyID: userDetails.FamilyID,
        reqItem: request,
        bookshelfData: null,
        parentScreen: "ChildListenScreen",
        showDemoOnly: false,
        defRecAvatar: null,
        familyName: userDetails.FamilyName,
        childList: _childData,
        currFamilyId: request.FamilyID,
        familyId: userDetails.FamilyID,
        similarBooksList: filteredBooks,
        childView: true,
      });
    } catch (error) {
      hideGlobalLoader();
      console.error("Failed to download book and recording:", error);
      common.showAlertMsg(
        "Error",
        "Failed to download book content. Please try again.",
        "danger",
        3000
      );
    }
  };

  const downloadBookContent = async (book, userData, userDetails) => {
    try {
      const deviceResln = await common.getAsyncVal("RESOLUTION");
      const loggedUser = await common.getAsyncVal("LoggedUser");

      let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      let bookLocalPath =
        RNBackgroundDownloader.directories.documents + bookDir + deviceResln;

      var bundleURL = config.rapidServerPath;
      bundleURL +=
        userData && userData.token
          ? config.GetAllPages
          : config.GetPreviewPages;

      bundleURL +=
        bookDir.split(" ").join("%20").split("'").join("%27") + deviceResln;

      if (userData && userData.token) {
        bundleURL = bundleURL.split("all//").join("all/");
      } else {
        bundleURL = bundleURL.split("preview//").join("preview/");
      }

      console.log("Downloading book content - URL:", bundleURL);
      console.log("Book local path:", bookLocalPath);

      // Return a Promise that resolves when download and unzip are complete
      return new Promise((resolve, reject) => {
        RNBackgroundDownloader.download({
          id: `book_content_${book.BookID}`,
          url: bundleURL,
          headers: {
            Apikey: "XYZ",
            Authorization: loggedUser ? loggedUser.token : "",
          },
          destination: bookLocalPath + ".zip",
        })
          .begin((expectedBytes) => {
            console.log(`Downloading book content - ${expectedBytes} bytes!`);
          })
          .progress((data) => {
            // if (
            //   typeof data === "object" &&
            //   data.bytesDownloaded &&
            //   data.bytesTotal
            // ) {
            //   const percent = Math.floor(
            //     (data.bytesDownloaded / data.bytesTotal) * 100
            //   );
            //   console.log(`Book content download progress: ${percent}%`);
            // } else if (typeof data === "number") {
            //   const percent = Math.floor(data * 100);
            //   console.log(`Book content download progress: ${percent}%`);
            // }
          })
          .done(() => {
            console.log("Book content download completed!");
            unzip(bookLocalPath + ".zip", bookLocalPath, "UTF-8")
              .then((path) => {
                console.log(`Book content unzipped at ${path}`);
                RNFS.unlink(bookLocalPath + ".zip");
                resolve();
              })
              .catch((error) => {
                console.error("Error unzipping book content:", error);
                reject(error);
              });
          })
          .error((error) => {
            console.error("Book content download failed:", error);
            reject(error);
          });
      });
    } catch (error) {
      console.error("Error in downloadBookContent:", error);
      throw error;
    }
  };

  const downloadBook = async (userData, isPurchased) => {
    try {
      const book = downloadParams?.book || bookDetails;
      if (!book) {
        console.error("Book not found in download params");
        return;
      }

      const deviceResln = await common.getAsyncVal("RESOLUTION");

      var bundleURL = config.rapidServerPath;
      bundleURL +=
        userData && userData.token && isPurchased
          ? config.GetAllPages
          : config.GetPreviewPages;

      let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      if (bookDir == "")
        bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";

      bundleURL +=
        bookDir.split(" ").join("%20").split("'").join("%27") + deviceResln;

      if (userData && userData.token && isPurchased) {
        bundleURL = bundleURL.split("all//").join("all/");
      } else {
        bundleURL = bundleURL.split("preview//").join("preview/");
      }

      let bookLocalPath =
        RNBackgroundDownloader.directories.documents + bookDir + deviceResln;

      console.log("URL OF ZIP - " + bundleURL);
      console.log("bookLocalPath-- ", bookLocalPath);

      showGlobalLoader({ width: 200, fps: 18 });

      let task = RNBackgroundDownloader.download({
        id: book.BookID.toString(),
        url: bundleURL,
        headers: {
          Apikey: "XYZ",
          Authorization: userData ? userData.token : "",
        },
        destination: bookLocalPath + ".zip",
      })
        .begin((expectedBytes) => {
          console.log(`Going to download ${expectedBytes} bytes!`);
        })
        .progress((percent) => {
          const processPercent = Number(percent * 100);
          console.log("Downloaded: " + processPercent + "%");
        })
        .done(() => {
          console.log("Download is done!");
          unzip(bookLocalPath + ".zip", bookLocalPath, "UTF-8")
            .then((path) => {
              RNFS.unlink(bookLocalPath + ".zip");
              hideGlobalLoader();
              // Navigate to BookView for listening
              navigation.navigate("BookView", {
                bookItem: book,
                bookPages: book.DemoPageID
                  ? book.DemoPageID.split(",").map((element) => element.trim())
                  : [],
                childItem: childDetails,
                recordFromName:
                  downloadParams?.recordFromName ||
                  "Reader" + defaultRecAvatar + "STO",
                recordToName: childDetails?.FullName?.trim() || "Default",
                recFlag: true,
                mode: "Listen",
                isPurchased: true,
                familyID: downloadParams?.userDetails?.FamilyID,
                reqItem: downloadParams?.request,
                bookshelfData: null,
                parentScreen: "ChildListenScreen",
                showDemoOnly: false,
                defRecAvatar: defaultRecAvatar,
                familyName: downloadParams?.userDetails?.FamilyName,
                childList: downloadParams?._childData,
                currFamilyId: downloadParams?.userDetails?.FamilyID,
                familyId: downloadParams?.userDetails?.FamilyID,
                similarBooksList: downloadParams?.filteredBooks,
                childView: true,
              });
            })
            .catch((error) => {
              hideGlobalLoader();
              console.error("Error unzipping book:", error);
              common.showAlertMsg(
                "Error",
                "Failed to extract book files. Please try again.",
                "danger",
                3000
              );
            });
        })
        .error((error) => {
          hideGlobalLoader();
          console.log("Download canceled due to error: ", error);
          common.showAlertMsg(
            "Error",
            "Failed to download book. Please try again.",
            "danger",
            3000
          );
        });
    } catch (error) {
      hideGlobalLoader();
      console.error("Error in downloadBook:", error);
      common.showAlertMsg(
        "Error",
        "Failed to start book download. Please try again.",
        "danger",
        3000
      );
    }
  };

  const handleDefaultRecording = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      if (!bookDetails) {
        console.error("Book details not found");
        common.showAlertMsg("Error", "Book details not found", "danger", 3000);
        return;
      }

      // Check if book content exists locally first
      const appBookPath =
        Platform.select({
          ios: "",
          android: "file://",
        }) +
        RNBackgroundDownloader.directories.documents +
        "/book-photos/";

      const bookPath =
        appBookPath + bookDetails.ImagePath + "/" + bookDetails.Name + "/";
      const bookExists = await RNFS.exists(bookPath);

      // Check if default recording exists locally
      const appRecPath =
        Platform.select({
          ios: "",
          android: "file://",
        }) +
        RNBackgroundDownloader.directories.documents +
        "/Recordings/";

      const defaultRecordingPath =
        appRecPath +
        bookDetails.Name +
        "/" +
        "Reader" +
        defaultRecAvatar +
        "STO" +
        "/" +
        "Default";

      const recordingExists = await RNFS.exists(defaultRecordingPath);

      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const _childData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === userDetails.FamilyID
      );
      const relatedBooks = books.filter(
        (obj) =>
          obj.BookID != bookDetails?.BookID &&
          (obj.Author == bookDetails?.Author ||
            obj.Category == bookDetails?.Category ||
            obj.Tags == bookDetails?.Tags)
      );
      const filteredBooks = books.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );

      console.log("Default recording check:", {
        bookExists,
        recordingExists,
        bookPath,
        recordingPath: defaultRecordingPath,
      });

      if (bookExists) {
        // Book content exists locally - check if default recording exists and is up-to-date
        if (recordingExists) {
          // Default recording exists - check if it needs update via API
          const fromName = "Reader" + defaultRecAvatar + "STO";
          const toName = "Default";
          const downloadFileName =
            "Default/" +
            bookDetails.Name +
            "-" +
            fromName.trim() +
            "-" +
            toName.trim() +
            ".zip";
          const downloadFilePath = config.Recordings + downloadFileName;
          const fileKey = "FileTimestamp_" + downloadFilePath.replace(/[^a-zA-Z0-9]/g, "_");

          // Get stored timestamp and check if update is needed
          const storedTimestamp = await common.getFileTimestamp(fileKey);
          let needsDownload = false;

          // Always check with API if we have user token (handles both cases: with/without timestamp)
          if (userData && userData.token) {
            try {
              console.log("Checking if existing default recording needs update...");
              const updateCheck = await coreService.checkFileS3Update(
                downloadFilePath,
                storedTimestamp || null, // Pass null if no stored timestamp
                userData.token
              );

              if (updateCheck && updateCheck?.data) {
                if (storedTimestamp) {
                  // We have a stored timestamp - check if update is needed
                  needsDownload = updateCheck.data.needsUpdate === true;
                  if (needsDownload) {
                    console.log("Existing default recording needs update, downloading...");
                  } else {
                    console.log("Existing default recording is up-to-date, navigating directly");
                  }
                } else {
                  // No stored timestamp but file exists - get timestamp from API
                  // If API says it needs update, download to get latest and store timestamp
                  if (updateCheck.data.needsUpdate === true) {
                    console.log("No timestamp stored, downloading to get latest version and timestamp");
                    needsDownload = true;
                  } else {
                    // API says no update needed but we have no timestamp - store the server timestamp
                    if (updateCheck.data.serverLastModified) {
                      await common.setFileTimestamp(fileKey, updateCheck.data.serverLastModified);
                      console.log("Stored server timestamp for existing default recording");
                    }
                  }
                }
              }
            } catch (error) {
              console.error("Error checking default recording update status:", error);
              // On error, assume it's fine and proceed with navigation
            }
          }

          if (needsDownload) {
            // Default recording exists but needs update - download updated version
            console.log("Default recording exists but needs update - downloading updated version");
            try {
              showGlobalLoader({ width: 200, fps: 18 });
              await downloadBundleDefault(
                bookDetails,
                fromName,
                toName,
                userDetails,
                books,
                userData,
                _childData,
                filteredBooks
              );
              hideGlobalLoader();
              console.log("Default recording bundle updated successfully");
            } catch (error) {
              hideGlobalLoader();
              console.error("Failed to update default recording bundle:", error);
              common.showAlertMsg(
                "Error",
                "Failed to update default recording. Using existing version.",
                "warning",
                3000
              );
            }
          }

          // Both book and default recording exist (and are up-to-date) - navigate to BookView
          console.log(
            "Book and default recording exist locally - navigating to BookView"
          );
          navigation.navigate("BookView", {
            bookItem: bookDetails,
            bookPages: bookDetails.DemoPageID
              ? bookDetails.DemoPageID.split(",").map((element) =>
                element.trim()
              )
              : [],
            childItem: childDetails,
            recordFromName: "Reader" + defaultRecAvatar + "STO",
            recordToName: "Default",
            recFlag: true,
            mode: "Listen",
            isPurchased: true,
            familyID: userDetails.FamilyID,
            reqItem: null,
            bookshelfData: null,
            parentScreen: "ChildListenScreen",
            showDemoOnly: false,
            defRecAvatar: defaultRecAvatar,
            familyName: userDetails.FamilyName,
            childList: _childData,
            currFamilyId: userDetails.FamilyID,
            familyId: userDetails.FamilyID,
            similarBooksList: filteredBooks,
            childView: true,
          });
        } else {
          // Book exists but default recording doesn't - download default recording
          console.log(
            "Book exists but default recording doesn't - downloading default recording"
          );
          try {
            console.log("Starting download of default recording...");
            await downloadBundleDefault(
              bookDetails,
              "Reader" + defaultRecAvatar + "STO",
              "Default",
              userDetails,
              books,
              userData,
              _childData,
              filteredBooks
            );
            console.log("Default recording download completed successfully");
            navigation.navigate("BookView", {
              bookItem: bookDetails,
              bookPages: bookDetails.DemoPageID
                ? bookDetails.DemoPageID.split(",").map((element) =>
                  element.trim()
                )
                : [],
              childItem: childDetails,
              recordFromName: "Reader" + defaultRecAvatar + "STO",
              recordToName: "Default",
              recFlag: true,
              mode: "Listen",
              isPurchased: true,
              familyID: userDetails.FamilyID,
              reqItem: null,
              bookshelfData: null,
              parentScreen: "ChildListenScreen",
              showDemoOnly: false,
              defRecAvatar: defaultRecAvatar,
              familyName: userDetails.FamilyName,
              childList: _childData,
              currFamilyId: userDetails.FamilyID,
              familyId: userDetails.FamilyID,
              similarBooksList: filteredBooks,
              childView: true,
            });
          } catch (error) {
            console.error("Failed to download default recording:", error);
            common.showAlertMsg(
              "Error",
              "Failed to download default recording. Please try again.",
              "danger",
              3000
            );
          }
        }
      } else {
        // Book content doesn't exist locally - show download modal
        console.log(
          "Book content doesn't exist locally - showing download modal"
        );

        // Set download params for default recording flow
        setDownloadParams({
          action: "defaultRecording",
          user: userData,
          userDetails: userDetails,
          book: bookDetails,
          request: null,
          filteredRecReq: [],
          filteredBooks: filteredBooks,
          _childData: _childData,
        });

        // Show download modal
        setShowDownloadModal(true);
      }
    } catch (error) {
      console.log("🚀 ~ handleDefaultRecording ~ error:", error);
      common.showAlertMsg(
        "Error",
        "Failed to process default recording request",
        "danger",
        3000
      );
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
      const fileKey = "FileTimestamp_" + downloadFilePath.replace(/[^a-zA-Z0-9]/g, "_");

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

      // Show loading indicator
      showGlobalLoader({ width: 200, fps: 18 });

      // Define paths for download
      const defaultRecordingPathForDownload =
        folderPath +
        item.Name +
        "/" +
        fromName.trim() +
        "/" +
        toName.trim();
      const zipFilePath =
        defaultRecordingPathForDownload +
        "/" +
        recFileName +
        ".zip";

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
                  const files = await RNFS.readDir(defaultRecordingPathForDownload);
                  for (const file of files) {
                    // Don't delete the zip file - we need it for extraction
                    if (!file.name.endsWith('.zip')) {
                      console.log(`Deleting existing file before extraction: ${file.name}`);
                      await RNFS.unlink(file.path);
                    }
                  }
                } catch (error) {
                  console.error("Error deleting existing files (may not exist):", error);
                  // Continue with extraction even if deletion fails
                }
              }
            })
            .catch((error) => {
              console.error("Error checking directory:", error);
            })
            .finally(() => {
              // Unzip the file after deletion attempt
              unzip(
                zipFilePath,
                defaultRecordingPathForDownload,
                "UTF-8"
              )
                .then(async (path) => {
                  console.log(`UnZip completed at ${path}`);

                  // Delete the zip file after successful extraction
                  await RNFS.unlink(zipFilePath);

                  // Store the server's last modified timestamp
                  if (serverLastModified) {
                    await common.setFileTimestamp(fileKey, serverLastModified);
                    console.log("Default recording timestamp stored:", serverLastModified);
                  } else {
                    // Don't store timestamp if server timestamp unavailable
                    // This ensures next check will treat it as fresh download and get real server timestamp
                    console.log("Server timestamp not available, skipping storage to ensure fresh check next time");
                  }

                  // Hide loading indicator
                  hideGlobalLoader();

                  // Resolve the promise after successful unzip - navigation handled by caller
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
                    error,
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
            error,
            "Default recording download canceled due to error"
          );
          reject(error);
        });
    });
  };

  const downloadRecordingBundle = async (request, userDetails) => {
    console.log("downloadRecordingBundle called with request:", request);
    try {
      const user = await common.getAsyncVal("LoggedUser");
      const book = books?.find((b) => b.BookID === request.BookID);

      if (!book) {
        console.error("Book not found for request:", request.BookID);
        return;
      }

      // Use consistent naming like downloadBundle
      const fromName = request.REQUESTEE || request.CreatedForName;
      // const toName = request.REQUESTOR || request.CreatedByName;
      const toName = childDetails?.FullName?.trim();


      const downloadFileName =
        book.Name + "-" + fromName.trim() + "-" + toName.trim() + ".zip";
      const bundleDownloadURL =
        config.rapidServerPath + config.DownloadFileFromS3;
      console.log("BUNDLE DOWNLOAD URL------>", downloadFileName);
      const downloadFilePath = config.Recordings + downloadFileName;
      const folderPath =
        RNBackgroundDownloader.directories.documents + "/Recordings/";

      // Use downloadFilePath as the file key for AsyncStorage
      // Sanitize the path to make it safe for AsyncStorage key usage
      const fileKey = "FileTimestamp_" + downloadFilePath.replace(/[^a-zA-Z0-9]/g, "_");

      // Check if file needs update
      const storedTimestamp = await common.getFileTimestamp(fileKey);
      // Check if recording folder exists locally
      const recordingPath =
        folderPath +
        "/" +
        book.Name +
        "/" +
        fromName.trim() +
        "/" +
        toName.trim();
      const recordingExists = await RNFS.exists(recordingPath);

      let needsUpdate = true;
      let serverLastModified = null;

      // Always call API to get server timestamp (handles all scenarios)
      if (user && user?.token) {
        try {
          console.log("Checking file update status with API...");

          const updateCheck = await coreService.checkFileS3Update(
            downloadFilePath,
            storedTimestamp || null, // Pass null if no stored timestamp
            user.token
          );

          if (updateCheck && updateCheck?.data?.success) {
            serverLastModified = updateCheck.data.serverLastModified;

            if (storedTimestamp) {
              // We have a stored timestamp - check if update is needed
              needsUpdate = updateCheck.data.needsUpdate === true;

              if (!needsUpdate) {
                console.log("File is up-to-date, skipping download");
                // Check if file exists locally before resolving
                if (recordingExists) {
                  needsUpdate = false;
                  // File exists and is up-to-date, resolve immediately
                  return Promise.resolve();
                } else {
                  // Timestamp says up-to-date but file missing, force download
                  console.log("File timestamp exists but file missing, downloading...");
                  needsUpdate = true;
                }
              } else {
                console.log("File needs update, proceeding with download");
              }
            } else {
              // No stored timestamp - first time download or folder doesn't exist
              // Always download in this case, but we now have the server timestamp
              console.log("No stored timestamp (first download or folder missing), proceeding with download");
              needsUpdate = true;
            }
          } else {
            console.log("File update check failed, proceeding with download");
            needsUpdate = true;
          }
        } catch (error) {
          console.error("Error checking file update, proceeding with download:", error);
          // On error, proceed with download as safe default
          needsUpdate = true;
        }
      } else {
        console.log("No user token available, proceeding with download");
        needsUpdate = true;
      }

      console.log("Download details:", {
        fileName: downloadFileName,
        url: bundleDownloadURL,
        path: downloadFilePath,
        folderPath: folderPath,
      });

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
            fromName.trim() +
            "/" +
            toName.trim() +
            ".zip",
        })
          .begin((expectedBytes) => {
            // console.log(`DOWNLOADING RECORDING - ${expectedBytes} bytes!`);
          })
          .progress((percent) => {
            // const processPercent = Number(percent * 100);
            // console.log("DOWNLOAD PERCENT -: " + processPercent + "%");
          })
          .done(() => {
            console.log("Download is done!");

            // Delete existing folder before extraction to ensure clean update
            const recordingPath =
              folderPath +
              "/" +
              book.Name +
              "/" +
              fromName.trim() +
              "/" +
              toName.trim();

            // Delete folder (fire and forget - won't block unzip)
            RNFS.exists(recordingPath)
              .then((exists) => {
                if (exists) {
                  console.log("Deleting existing recording folder before extraction");
                  return RNFS.unlink(recordingPath);
                }
              })
              .catch((error) => {
                console.error("Error deleting existing folder (may not exist):", error);
                // Continue with extraction even if deletion fails
              })
              .finally(() => {
                // Unzip the downloaded file after deletion attempt
                unzip(
                  folderPath +
                  "/" +
                  book.Name +
                  "/" +
                  fromName.trim() +
                  "/" +
                  toName.trim() +
                  ".zip",
                  folderPath +
                  "/" +
                  book.Name +
                  "/" +
                  fromName.trim() +
                  "/" +
                  toName.trim(),
                  "UTF-8"
                )
                  .then(async (path) => {
                    console.log(`UnZip completed at ${path}`);
                    // Remove the zip file after extraction
                    await RNFS.unlink(
                      folderPath +
                      "/" +
                      book.Name +
                      "/" +
                      fromName.trim() +
                      "/" +
                      toName.trim() +
                      ".zip"
                    );

                    // Store the server's last modified timestamp
                    if (serverLastModified) {
                      await common.setFileTimestamp(fileKey, serverLastModified);
                      console.log("File timestamp stored:", serverLastModified);
                    } else {
                      // Don't store timestamp if server timestamp unavailable
                      // This ensures next check will treat it as fresh download and get real server timestamp
                      console.log("Server timestamp not available, skipping storage to ensure fresh check next time");
                    }

                    // Resolve the promise after successful unzip
                    console.log("Resolving download promise");
                    resolve();
                  })
                  .catch((error) => {
                    console.error("Unzip error:", error);
                    reject(error);
                  });
              });
          })
          .error((error) => {
            console.log("Download cancelled due to error: ", error);
            common.showAlertMsg(
              "ERROR",
              "Recordings Not Downloaded, Please Try again",
              "danger",
              3000
            );
            reject(error);
          });
      });
    } catch (error) {
      console.error("Error downloading recording bundle:", error);
      common.showAlertMsg(
        "Error",
        "Failed to download recording",
        "danger",
        3000
      );
      throw error;
    }
  };

  const navigateToListeningScreen = async (request) => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    try {
      const book = books.find((b) => b.BookID === request.BookID);
      if (!book) {
        console.error("Book not found for request:", request.BookID);
        return;
      }

      // Check if book content exists locally first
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
        (request.REQUESTEE || request.CreatedForName) +
        "/" +
        (request.REQUESTOR || request.CreatedByName);

      const recordingExists = await RNFS.exists(recordingPath);

      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const _childData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === request.FamilyID
      );
      const relatedBooks = books.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );
      const filteredBooks = books.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );
      console.log("bookExists", bookExists);
      console.log("recordingExists", recordingExists);
      if (bookExists) {
        // Book content exists locally - check if recording exists and is up-to-date
        if (recordingExists) {
          //console.log("recordingExists...");
          // Recording exists - check if it needs update via API
          const fromName = request.REQUESTEE || request.CreatedForName;
          const toName = request.REQUESTOR || request.CreatedByName;
          const downloadFileName =
            book.Name + "-" + fromName.trim() + "-" + toName.trim() + ".zip";
          const downloadFilePath = config.Recordings + downloadFileName;
          const fileKey = "FileTimestamp_" + downloadFilePath.replace(/[^a-zA-Z0-9]/g, "_");

          // Get stored timestamp and check if update is needed
          const storedTimestamp = await common.getFileTimestamp(fileKey);
          let needsDownload = false;

          // Always check with API if we have user token (handles both cases: with/without timestamp)
          if (userData && userData.token) {
            try {
              console.log("Checking if existing recording needs update...");
              const updateCheck = await coreService.checkFileS3Update(
                downloadFilePath,
                storedTimestamp || null, // Pass null if no stored timestamp
                userData.token
              );
              //console.log("checkFileS3Update retval", updateCheck, updateCheck.data)
              if (updateCheck && updateCheck.data) {
                if (storedTimestamp) {
                  // We have a stored timestamp - check if update is needed
                  needsDownload = updateCheck.data.needsUpdate === true;
                  if (needsDownload) {
                    console.log("Existing recording needs update, downloading...");
                  } else {
                    console.log("Existing recording is up-to-date, navigating directly");
                  }
                } else {
                  // No stored timestamp but file exists - get timestamp from API
                  // If API says it needs update, download to get latest and store timestamp
                  if (updateCheck.data.needsUpdate === true) {
                    console.log("No timestamp stored, downloading to get latest version and timestamp");
                    needsDownload = true;
                  } else {
                    // API says no update needed but we have no timestamp - store the server timestamp
                    if (updateCheck.data.serverLastModified) {
                      await common.setFileTimestamp(fileKey, updateCheck.data.serverLastModified);
                      console.log("Stored server timestamp for existing recording");
                    }
                  }
                }
              }
            } catch (error) {
              console.error("Error checking recording update status:", error);
              // On error, assume it's fine and proceed with navigation
            }
          }

          if (needsDownload) {
            // Recording exists but needs update - download updated version
            console.log("Recording exists but needs update - downloading updated version");
            try {
              showGlobalLoader({ width: 200, fps: 18 });
              await downloadRecordingBundle(request, userDetails);
              hideGlobalLoader();
              console.log("Recording bundle updated successfully");
            } catch (error) {
              hideGlobalLoader();
              console.error("Failed to update recording bundle:", error);
              common.showAlertMsg(
                "Error",
                "Failed to update recording. Using existing version.",
                "warning",
                3000
              );
            }
          }

          // Both book and recording exist (and are up-to-date) - navigate to BookContent for listening
          console.log(
            "Book and recording exist locally - navigating to BookContent"
          );
          request.REQUESTOR = childDetails?.FullName?.trim();
          navigation.navigate("BookView", {
            bookItem: book,
            bookPages: book.DemoPageID
              ? book.DemoPageID.split(",").map((element) => element.trim())
              : [],
            childItem: childDetails,
            recordFromName: request.REQUESTEE,
            recordToName: childDetails?.FullName?.trim(),
            recFlag: true,
            mode: "Listen",
            isPurchased: true,
            familyID: userDetails.FamilyID,
            reqItem: request,
            bookshelfData: null, // You may want to fetch this if needed
            parentScreen: "RecordingStudio",
            showDemoOnly: false,
            defRecAvatar: null,
            familyName: userDetails.FamilyName,
            childList: _childData,
            currFamilyId: request.FamilyID,
            familyId: userDetails.FamilyID,
            similarBooksList: filteredBooks,
            childView: true,
          });
        } else {
          // Book exists but recording doesn't - download recording bundle first
          console.log(
            "Book exists but recording doesn't - downloading recording bundle"
          );
          try {
            console.log("Starting download of recording bundle...");
            showGlobalLoader({ width: 200, fps: 18 });
            await downloadRecordingBundle(request, userDetails);
            hideGlobalLoader();
            console.log("Recording bundle download completed successfully");
            request.REQUESTOR = childDetails?.FullName?.trim();
            // Then navigate to listening screen
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: book.DemoPageID
                ? book.DemoPageID.split(",").map((element) => element.trim())
                : [],
              childItem: childDetails,
              recordFromName: request.REQUESTEE,
              recordToName: childDetails?.FullName?.trim(),
              recFlag: true,
              mode: "Listen",
              isPurchased: true,
              familyID: userDetails.FamilyID,
              reqItem: request,
              bookshelfData: null, // You may want to fetch this if needed
              parentScreen: "RecordingStudio",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: userDetails.FamilyName,
              childList: _childData,
              currFamilyId: request.FamilyID,
              familyId: userDetails.FamilyID,
              similarBooksList: filteredBooks,
              childView: true,
            });
          } catch (error) {
            hideGlobalLoader();
            console.error("Failed to download recording bundle:", error);
            common.showAlertMsg(
              "Error",
              "Failed to download recording. Please try again.",
              "danger",
              3000
            );
          } finally {
            hideGlobalLoader();
          }
        }
      } else {
        // Book content doesn't exist locally - show download modal
        console.log(
          "Book content doesn't exist locally - showing download modal"
        );

        // Set download params for listening screen flow
        setDownloadParams({
          action: "listeningScreen",
          user: userData,
          userDetails: userDetails,
          book: book,
          request: request,
          filteredRecReq: [],
          filteredBooks: filteredBooks,
          _childData: _childData,
        });

        // Show download modal
        setShowDownloadModal(true);
      }
    } catch (error) {
      console.error("Error navigating to listening screen:", error);
      common.showAlertMsg(
        "Error",
        "Failed to open listening screen",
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

          {/* Back Button - Positioned at top left */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBackButtonPress}
          >
            <Image source={icons.back_icon1} style={styles.backIcon} />
          </TouchableOpacity>

          {/* Home Button - Positioned at top right */}
          <TouchableOpacity
            style={styles.childViewBookshelfButton}
            onPress={handleBookshelvesButtonPress}
          >
            <Image source={icons.book_icon} style={styles.bookIcon} />
          </TouchableOpacity>

          <ScrollView
            contentContainerStyle={[
              !isLandscape
                ? !isTablet()
                  ? styles.inner_container
                  : styles.inner_container_tablet
                : !isTablet()
                  ? styles.inner_container_landscape
                  : styles.inner_container_landscape_tablet,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              {bookDetails ? (
                <>
                  {/* Book Image */}
                  <View style={styles.bookImageContainer}>
                    <Image
                      source={
                        bookDetails.ImagePath
                          ? {
                            uri:
                              appBookPath +
                              bookDetails.ImagePath +
                              "/COVERFRONT.jpg",
                          }
                          : { uri: appBookPath + "defaultBook.jpg" }
                      }
                      style={styles.bookImage}
                      resizeMode="cover"
                    />
                    {/* Book Title */}
                    <Text style={styles.bookTitle}>
                      {bookDetails.Name || "Book Title"}
                    </Text>
                  </View>

                  {/* Dashed Line */}
                  <View style={styles.dashedLine} />

                  {/* Listen Section */}
                  <View style={styles.sectionRow}>
                    <View style={styles.sectionHeader}>
                      <View style={styles.sectionIconContainer}>
                        <Image
                          source={icons.listen2}
                          style={styles.sectionIcon}
                        />
                      </View>
                      <Text style={styles.sectionTitle}>Listen</Text>
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.horizontalScroll}
                      contentContainerStyle={styles.scrollContent}
                      bounces={false}
                      decelerationRate="fast"
                      snapToInterval={92}
                      snapToAlignment="start"
                    >
                      {defaultRecAvatar && (
                        <TouchableOpacity
                          style={styles.scrollItem}
                          onPress={handleDefaultRecording}
                        >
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
                          <Text style={styles.scrollItemText}>
                            {defaultRecAvatar == "GPa"
                              ? "Grandpa Owl"
                              : defaultRecAvatar == "GMa"
                                ? "Grandma Owl"
                                : defaultRecAvatar == "Dad"
                                  ? "Daddy Owl"
                                  : "Mama Owl"}
                          </Text>
                        </TouchableOpacity>
                      )}

                      {listenList &&
                        listenList.map((requestee, index) => {
                          return (
                            <TouchableOpacity
                              style={styles.scrollItem}
                              key={requestee.RequestId}
                              onPress={() => navigateToListeningScreen(requestee)}
                            >
                              <Image
                                style={styles.avatar}
                                source={
                                  requestee?.REQUESTEE_AVATAR == 1 ||
                                    requestee?.REQUESTEE_AVATAR == null
                                    ? icons.user_icon
                                    : {
                                      uri:
                                        userImagePath +
                                        requestee?.REQUESTEE_AVATAR?.trim(),
                                    }
                                }
                              />
                              <Image
                                source={icons.mic_red}
                                style={styles.micIcon}
                              />
                              <Text style={styles.scrollItemText}>
                                {requestee?.REQUESTEE}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                    </ScrollView>
                  </View>

                  {/* Request Section */}
                  <View style={styles.sectionRow}>
                    <View style={styles.sectionHeader}>
                      <View style={styles.sectionIconContainer}>
                        <Image
                          source={icons.mic_icon}
                          style={styles.sectionIcon}
                        />
                      </View>
                      <Text style={styles.sectionTitle}>Request</Text>
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.horizontalScroll}
                      contentContainerStyle={styles.scrollContent}
                      bounces={false}
                      decelerationRate="fast"
                      snapToInterval={92}
                      snapToAlignment="start"
                    >
                      {filteredRequestees.length > 0 ?
                        filteredRequestees.map((fR, index) => (
                          <TouchableOpacity
                            style={styles.scrollItem}
                            onPress={() => handleRequest(fR)}
                            key={fR.RequestId}
                          >
                            <Image
                              source={
                                fR?.AvatarID == 1 || fR?.AvatarID == null
                                  ? icons.user_icon
                                  : {
                                    uri: userImagePath + fR?.AvatarID?.trim(),
                                  }
                              }
                              style={styles.avatar}
                            />
                            <Text style={styles.scrollItemText}>
                              {fR.FullName}
                            </Text>
                          </TouchableOpacity>
                        ))
                        :(<>
                        <View style={styles.emptyState}>
                <Text style={styles.emptyStateTitle}>No Available Members</Text>
              </View>
                        </>)
                      }
                    </ScrollView>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.title}>Listen to Story</Text>
                  <Text style={styles.subtitle}>No book selected</Text>
                </>
              )}
            </View>
          </ScrollView>

          {/* RequestSent Modal */}
          {showRequestSentModal && (
            <RequestSentModal
              visible={showRequestSentModal}
              onClose={() => setShowRequestSentModal(false)}
              // requestee={selectedRequestee}
              recipientName={selectedRequestee?.FullName}
            />
          )}

          {/* Download Modal */}
          <DownloadModal
            visible={showDownloadModal}
            onContinue={handleDownload}
            onCancel={() => setShowDownloadModal(false)}
          />
        </SafeAreaView>

      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ChildListenScreen;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
    marginTop: -20,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: Platform.OS === "android" ? 50 : 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.lightBlue6,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  childViewBookshelfButton: {
    position: "absolute",
    top: 50,
    right: Platform.OS === "android" ? 50 : 20,
    width: 60,
    height: 60,
    borderRadius: 99,
    backgroundColor: COLORS.lightBlue6,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  bookIcon: {
    width: 50,
    height: 50,
    resizeMode: "contain",
  },
  inner_container: {
    width: "100%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
  },
  inner_container_tablet: {
    width: "70%",
    display: "flex",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    justifyContent: "center",
    marginTop: 38,
  },
  inner_container_landscape: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 56,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "70%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  content: {
    justifyContent: "center",
    alignItems: "center",
    flexGrow: 1,
    marginTop: 50,
    width: "100%",
  },
  title: {
    color: COLORS.text2,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    marginTop: 12,
  },
  subtitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
    opacity: 0.9,
  },
  bookImageContainer: {
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  bookImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: COLORS.transparent,
  },
  bookTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  dashedLine: {
    width: "100%",
    height: 1,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: COLORS.lightGray3,
    marginBottom: 24,
  },
  sectionRow: {
    width: "100%",
    flexDirection: "row",
    marginBottom: 20,
  },
  sectionHeader: {
    alignItems: "center",
    gap: 15,
    minWidth: 100,
    marginRight: 16,
  },
  sectionIconContainer: {
    paddingVertical: 4,
    paddingHorizontal: 15,
    backgroundColor: COLORS.white,
    borderRadius: 12,
  },
  sectionIcon: {
    width: 80,
    height: 72,
    marginBottom: 8,
    resizeMode: "contain",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    textAlign: "center",
  },
  horizontalScroll: {
    flex: 1,
    height: 120,
  },
  scrollContent: {
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 24,
  },
  scrollItem: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    width: 120,
    height: "100%",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderStyle: "dashed",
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
    right: 20,
    bottom: 30,
    position: "absolute",
    zIndex: 2,
    resizeMode: "contain",
  },
  scrollItemIcon: {
    width: 32,
    height: 32,
    marginBottom: 6,
    resizeMode: "contain",
  },
  scrollItemText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.bold,
    color: COLORS.text2,
    textAlign: "center",
    marginTop: 5,
  },
  audioPlayerContainer: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    textAlign: "center",
    marginBottom: 20,
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.lightGray,
    borderRadius: 3,
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.gray,
    textAlign: "center",
  },
  controlsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.lightGray,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 20,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 20,
  },
  controlIcon: {
    width: 24,
    height: 24,
  },
  playIcon: {
    width: 32,
    height: 32,
  },
  volumeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  volumeIcon: {
    width: 20,
    height: 20,
    marginHorizontal: 12,
  },
  volumeBar: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.lightGray,
    borderRadius: 2,
  },
  volumeFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  optionsContainer: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyStateSubtitle: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: COLORS.gray,
    textAlign: "center",
    lineHeight: 20,
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  optionButton: {
    alignItems: "center",
    padding: 12,
  },
  optionIcon: {
    width: 32,
    height: 32,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.text2,
    textAlign: "center",
  },
});
