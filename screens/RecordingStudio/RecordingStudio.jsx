import {
  ImageBackground,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  Platform,
  TextInput,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../services/strings";
import { COLORS, icons } from "../../constants";
import { isTablet } from "../../utils/responsive";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Header from "../../components/CommonHeader";
import InfoModal from "./components/InfoModal";
import SubscriptionExpiryModal from "./components/SubscriptionExpiryModal";
import FreeRecordingLimitModal from "./components/FreeRecordingLimitModal";
import common from "../../services/common";
import coreService from "../../services/coreService";
import { typography, componentSizes } from "../../constants/theme/theme";
import config from "../../config.json";
import RNBackgroundDownloader, {
  download,
  completeHandler,
  directories,
} from "@kesha-antonov/react-native-background-downloader";
import RNFS from "react-native-fs";
import { unzip } from "react-native-zip-archive";
import _ from "underscore";
import uploadService from "../../services/uploadService";
import PurchaseSubscriptionModal from "../Bookshelves/components/PurchaseSubscriptionModal";
import GiftSubscriptionModal from "../../components/GiftSubscriptionModal/GiftSubscriptionModal";
import DownloadModal from "../Bookshelves/components/DownloadModal";
import UploadModal from "../../components/RecordingStudio/UploadModal";
import MissingRecordingModal from "../../components/Child'sView/MissingRecordingModal";
import {
  showGlobalLoader,
  hideGlobalLoader,
} from "../../components/GlobalLoader";
import { TapGesture } from "react-native-gesture-handler/lib/typescript/handlers/gestures/tapGesture";
import Orientation from "react-native-orientation-locker";
import { ScreenWidth } from "react-native-elements/dist/helpers";

const RecordingStudio = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [infoPosition, setInfoPosition] = useState({ top: 60 });
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [familyList, setFamilyList] = useState([]);
  const [books, setBooks] = useState([]);
  const [userDetails, setUserDetails] = useState(null);
  const [familySubscription, setFamilySubscription] = useState(null);

  // Modal states for subscription expiry
  const [showSubscriptionExpiryModal, setShowSubscriptionExpiryModal] =
    useState(false);
  const [showFreeRecordingLimitModal, setShowFreeRecordingLimitModal] =
    useState(false);
  const [currentRequest, setCurrentRequest] = useState(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [giftCode, setGiftCode] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadParams, setDownloadParams] = useState(null);
  const [childData, setChildData] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showMissingRecordingModal, setShowMissingRecordingModal] =
    useState(false);
  const [missingPages, setMissingPages] = useState([]);
  const [currentUploadRequest, setCurrentUploadRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  // Effect to handle search changes dynamically
  useEffect(() => {
    // This will trigger re-renders when searchKeyword changes
    // The filterRequestsBySearch function will be called automatically
    // when the component re-renders with the new search results
  }, [searchKeyword]);

  useEffect(() => {
    Orientation.unlockAllOrientations();
  }, []);
  // Effect to refresh data when screen comes into focus
  // useFocusEffect(
  //   useCallback(() => {
  //     // This will be called every time the screen comes into focus
  //     fetchData();
  //   }, [])
  // );

  useEffect(() => {
    fetchData();
  }, []);

  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();
  const tablet = isTablet();

  // Get responsive sizes based on device type
  const getResponsiveSizes = () => {
    const deviceType = tablet ? "tablet" : "mobile";
    return {
      bookCard: componentSizes.bookCard[deviceType],
      bookImage: componentSizes.bookImage[deviceType],
      childAvatar: componentSizes.childAvatar[deviceType],
    };
  };

  const responsiveSizes = getResponsiveSizes();
  const onBack = () => {
    navigation.navigate("HomeScreen");
  };

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const user = await common.getAsyncVal("LoggedUser");
      const userDetailsData = await coreService.getLoggedInUserData(user.token);
      const userDetails = userDetailsData.data[0];
      setUserDetails(userDetails);
      if(userDetails.UserTypeID == "1" || userDetails.UserTypeID == "2"){
        setIsAdmin(true);
      }
      const subs = await coreService.getFamilyTokensCountOnSubs(
        user.token,
        userDetails.FamilyID
      );
      console.log("Subs tokens---------", subs.data[0]);
      setFamilySubscription(subs.data[0]);
      if(subs.data[0]){
        await common.setAsyncVal("FamilySubscription", subs.data[0]);
      }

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
        // console.log("🚀 ~ fetchData ~ sortedBookList:", sortedBookList);
        setBooks(sortedBookList);
      }
      const res = await coreService.getAllReadRequest(
        userDetails.UserID,
        userDetails.FamilyID,
        user.token
      );
      // console.log("🚀 ~ fetchData ~ response:", res.data.INCOMINGREADREQUEST);
      // console.log("🚀 ~ fetchData ~ response:", res.data.OUTGOINGREADREQUEST);
      // console.log("🚀 ~ fetchData ~ res:", familyList.data);
      // Save the data in states
      if (familyList.data) {
        setFamilyList(familyList.data);
      }
      if (res.data.INCOMINGREADREQUEST) {
        const filteredIncomingRequests = res.data.INCOMINGREADREQUEST.filter(
          (request) => request.ReqStatus !== "8"
        );

        setIncomingRequests(filteredIncomingRequests);
        // setIncomingRequests([]);
      }
      if (res.data.OUTGOINGREADREQUEST) {
        // Filter out cancelled requests (status 8) - exactly like ReadRequest.js
        const filteredOutgoingRequests = res.data.OUTGOINGREADREQUEST.filter(
          (request) => request.ReqStatus !== "8"
        );
        setOutgoingRequests(filteredOutgoingRequests);
        // setOutgoingRequests([]);
      }

      // const familyDetails = await coreService.getFamilyDetails(user.token, userDetails.FamilyID)
      // console.log("🚀 ~ fetchData ~ familyDetails:", familyDetails.data);
      const fCMemberItem = await coreService.getFamilyConnections(
        user.token,
        userDetails.UserID
      );
      // console.log("🚀 ~ fetchData ~ fCMemberItem:", fCMemberItem.data);
      setChildData(fCMemberItem.data);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInfo = (event) => {
    // event.nativeEvent.layout.y + event.nativeEvent.layout.height + offset
    if (event && event.nativeEvent && event.nativeEvent.layout) {
      setInfoPosition({
        top: event.nativeEvent.layout.y + event.nativeEvent.layout.height + 5,
      });
    }
    setShowInfo(true);
  };

  const checkTokenStatus = async (selectedFamily, request) => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetailsData = await coreService.getLoggedInUserData(
      userData.token
    );
    const userDetails = userDetailsData.data[0];
    console.log("userDetails------>", userDetails);
    const familyTokens = await coreService.getSubscribedFamilyTokens(
      userData.token,
      selectedFamily.FamilyID
    );
    const validTokens =
      familyTokens.data?.filter((token) => token.RequestID === null) || [];

    //console.log("familyTokens.length------>", familyTokens.data);
    console.log("validTokens.length------>", validTokens.length);

    if (validTokens.length <= 0) {
      request.family = selectedFamily;
      request.FamilyID = selectedFamily.FamilyID;
      setCurrentRequest(request);
      if (userDetails.UserTypeID === "3") {
        console.log("Subscription expired, showing appropriate modal");
        setShowSubscriptionExpiryModal(true);
      } else {
        console.log(
          "Free book - recording limit exceeded - showing free recording limit modal"
        );
        setShowFreeRecordingLimitModal(true);
      }
      return true; // Show modal for free recording limit
    }
    return false; // Allow recording to proceed
  };

  const handleAction = async (request, actionType, family) => {
    console.log("handleAction called with:", {
      actionType,
      request: request,
      family: family,
    });
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const res = await coreService.getFamily(userData.token, family.FamilyID);
    const selectedFamily = res.data[0];
    console.log("selectedFamily------>", selectedFamily);
    console.log("CHILD DATA------>", childData);
    const selectedChild = childData.find(
      (child) => child.MemberUserID === request.CreatedByID
    );
    console.log("selectedChild------>", selectedChild);
    request.REQUESTOR = selectedChild?.FullName?.trim();
    // console.log("request------>", request);

    // const res2 = await coreService.getSubscribedFamilyTokens(
    //   userData.token,
    //   selectedFamily.FamilyID
    // );
    // const familyTokens = res2.data;
    // const validTokens = familyTokens?.filter((token) => token.RequestID === null);
    // console.log("validTokens------>", validTokens);
    try {
      console.log("handleAction called with:", {
        actionType,
        requestId: request.RequestId,
        family: family,
      });
      const user = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      let message = "";
      let status = "";

      // First check if book is free for this family
      const book = books.find((b) => b.BookID === request.BookID);
      if (!book) {
        console.error("❌ Book not found for request:", request.BookID);
        common.showAlertMsg("Error", "Book not found", "danger", 3000);
        return;
      }

      let isFreeBook = false;
      if (book.FamilyID && selectedFamily?.FamilyID) {
        let bookFamilyIDs = [];
        if (Array.isArray(book.FamilyID)) {
          bookFamilyIDs = book.FamilyID;
        } else if (typeof book.FamilyID === "string") {
          bookFamilyIDs = book.FamilyID.split(", ").map((id) => Number(id));
        }
        isFreeBook = bookFamilyIDs.includes(Number(selectedFamily.FamilyID));
      }
      console.log(
        "🔍 Incoming request - isFreeBook:",
        isFreeBook,
        "isSubscribed:",
        selectedFamily.isSubscribed
      );

      // Check subscription status based on whether it's a free book or not
      if (selectedFamily.isSubscribed === true) {
        // For subscribed families, check if subscription is expired
        if (await checkSubscriptionExpiry(request, selectedFamily)) {
          console.log("Subscription expired, showing appropriate modal");
          return; // Exit early, modal will be shown
        }
      } else {
        // For non-subscribed families
        if (isFreeBook) {
          // Free book - check token status for recording (status 1)
          if (request.ReqStatus === "1") {
            if (await checkTokenStatus(selectedFamily, request)) {
              console.log(
                "Token status is not valid, showing appropriate modal"
              );
              return; // Exit early, modal will be shown
            }
          }
        } else {
          // Not a free book and not subscribed - need to check subscription/tokens
          // Fetch subscription data
          const subs = await coreService.getFamilyTokensCountOnSubs(
            user.token,
            selectedFamily.FamilyID
          );
          const subscriptionData = subs.data?.[0];
          console.log("🔍 Non-free book - subscriptionData:", subscriptionData);

          // Check if subscription exists and is valid
          if (!subscriptionData || !subscriptionData.ExpiryDate) {
            console.log(
              "❌ No subscription for non-free book - showing subscription expiry modal"
            );
            request.family = selectedFamily;
            request.FamilyID = selectedFamily.FamilyID;
            setCurrentRequest(request);
            setShowSubscriptionExpiryModal(true);
            return;
          }

          console.log(
            "✅ Subscription is valid for non-free book - proceeding"
          );
        }
      }
      if (actionType === "upload") {
        // Upload functionality - show upload modal
        try {
          // Provide immediate feedback so UI doesn't feel stuck
          common.showAlertMsg(
            "Loading",
            "Preparing upload...",
            "warning",
            2000,
            "#e33843"
          );
          // Check if upload is appropriate for this status
          if (request.ReqStatus === "1") {
            // Status 1: New request - show notification that recording needs to be started first
            common.showAlertMsg(
              "Info",
              "Please start recording first before uploading",
              "info",
              4000
            );
            return;
          }

          // Get book pages for validation
          const bookPages = await coreService.getAllBookPages(request.BookID);
          if (bookPages.data && bookPages.data.length > 0) {
            // Find the book for this request
            const book = books.find((b) => b.BookID === request.BookID);
            if (!book) {
              common.showAlertMsg(
                "Error",
                "Book details not available. Please refresh and try again.",
                "danger",
                3000
              );
              return;
            }
            console.log("Opening upload modal . . .");
            request.REQUESTOR = selectedChild?.FullName?.trim();
            // Set the current request and show upload modal
            setCurrentUploadRequest({
              request: request,
              bookPages: bookPages.data,
              userDetails: userDetails,
              adminData: familySubscription,
              userData: user,
              book: book,
              childData: selectedChild,
              selectedFamily: selectedFamily,
            });
            setShowUploadModal(true);
            // showGlobalLoader();
          } else {
            message = "Book pages not found";
            status = "Error";
            console.log("Book pages not found");
          }
        } catch (error) {
          console.error("Error during upload:", error);
          message = "Upload failed";
          status = "Error";
        }
      } else if (actionType === "record") {
        // Handle different recording statuses
        if (request.ReqStatus === "1") {
          console.log("INSIDE REQUEST STATUS 1------>", request);
          if (selectedFamily.isSubscribed === false) {
            const res2 = await coreService.getSubscribedFamilyTokens(
              user.token,
              selectedFamily.FamilyID
            );
            const familyTokens = res2.data;
            const validTokens = familyTokens?.filter(
              (token) => token.RequestID === null
            );
            //console.log("validTokens------>", validTokens);
            if (validTokens.length > 0) {
              const TokenID = validTokens[0].TokenID;
              console.log("TokenID------>", TokenID, request.RequestId);
              const response = await coreService.updateTokenStatus(
                user.token,
                TokenID,
                1,
                "Using",
                request?.RequestId
              );
              console.log("response------>", response);
              if (response.status === 200) {
                request.REQUESTOR = selectedChild?.FullName?.trim();
                await updateRequestStatus(
                  user.token,
                  request.RequestId,
                  "2",
                  "Accepted",
                  request,
                  selectedFamily
                );
              }
            } else {
              console.log(
                "No valid tokens available - this should have been caught by checkTokenStatus"
              );
              return; // Exit early as no tokens available
            }
          } else {
            request.REQUESTOR = selectedChild?.FullName?.trim();
            await updateRequestStatus(
              user.token,
              request?.RequestId,
              "2",
              "Accepted",
              request,
              selectedFamily
            );
          }
          // Status 1: Record Now - navigate to recording screen
          // await navigateToRecordingScreen(request, userDetails, "Record");
          // message = "Recording started successfully";
          // status = "Success";
        } else if (request.ReqStatus === "2") {
          // Status 2: Resume - navigate to recording screen with existing progress
          await navigateToRecordingScreen(
            request,
            userDetails,
            "Resume",
            selectedFamily,
            selectedChild
          );
        } else if (request.ReqStatus === "10" || request.ReqStatus === "7") {
          // Status 10: Re-record - navigate to recording screen to re-record
          await navigateToRecordingScreen(
            request,
            userDetails,
            "Re-record",
            selectedFamily,
            selectedChild
          );
        } else {
          console.log("Record action for status:", request.ReqStatus);
          return;
        }
      }
      if (status === "Success") {
        common.showAlertMsg("Success", message, "success", 3000);
      } else if (status === "Error") {
        common.showAlertMsg("Error", message, "danger", 3000);
      } else if (status === "Warning") {
        // For warnings (like missing recordings), we don't show additional alert
        // as the missing recording notification is already shown by validateRecordingsBeforeUpload
        console.log("Warning:", message);
      } else if (status === "Info") {
        // For informational messages (like missing recordings), we don't show additional alert
        // as the detailed missing recordings alert is already shown
        console.log("Info:", message);
      }
    } catch (error) {
      console.error("Error during action:", error);
      common.showAlertMsg("Error", "Action failed", "danger", 3000);
    } finally {
      // await fetchData();
      setIsLoading(false);
    }
  };

  const updateRequestStatus = async (
    token,
    requestID,
    reqStatus,
    reqStatusText,
    request,
    selectedFamily
  ) => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const book = books.find((b) => b.BookID === request.BookID);

      if (!book) {
        console.error("Book not found for request:", request.BookID);
        common.showAlertMsg(
          "Error",
          "Book details not available. Please refresh and try again.",
          "danger",
          3000
        );
        return;
      }

      const _childData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === selectedFamily.FamilyID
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

      // Check if book is downloaded before proceeding
      const deviceResln = await common.getAsyncVal("RESOLUTION");
      let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      let bookLocalPath =
        RNBackgroundDownloader.directories.documents + bookDir + deviceResln;

      // Check if book content exists locally
      const bookExists = await RNFS.exists(bookLocalPath);
      console.log("BOOK EXISTS in updateRequestStatus--  ", bookExists);

      //console.log('INSIDE UPDATE STATUS  -- ', requestID, reqStatus, reqStatusText);
      if (requestID) {
        var apiResponse = await coreService.updateRequestStatus(
          token,
          requestID,
          reqStatus,
          reqStatusText
        );

        console.log("apiResponse------>", apiResponse.data);
        if (apiResponse.data.isSuccess === true) {
          console.log("Request Accepted");

          // Navigate based on whether book is downloaded or not
          if (bookExists) {
            // Book exists locally - navigate to BookView
            const bookPages = await RNFS.readDir(bookLocalPath);
            if (bookPages.length > 8) {
              navigation.navigate("BookView", {
                bookItem: book,
                bookPages: book.DemoPageID
                  ? book.DemoPageID.split(",").map((element) => element.trim())
                  : [],
                childItem: null,
                recordFromName: request.REQUESTEE,
                recordToName: request.REQUESTOR,
                recFlag: true,
                mode: "Record",
                isPurchased: true,
                familyID: userDetails.FamilyID,
                reqItem: request,
                bookshelfData: null,
                parentScreen: "Bookshelf",
                showDemoOnly: false,
                defRecAvatar: null,
                familyName: request.FamilyName,
                childList: _childData.filter(
                  (child) => child.MemberUserID !== request.CreatedByID
                ),
                currFamilyId: userDetails.FamilyID,
                familyId: selectedFamily.FamilyID,
                similarBooksList: filteredBooks,
              });
            } else {
              navigation.navigate("BookDetails", {
                book: book,
                familyId: selectedFamily.FamilyID,
                currFamilyId: userDetails.FamilyID,
                familyName: request.FamilyName,
                navKey: Date.now(),
                rs_mode: "Record",
                rs_recordFromName: request.REQUESTEE,
                rs_recordToName: request.REQUESTOR,
                rs_reqItem: request,
                rs_childList: _childData.filter(
                  (child) => child.MemberUserID !== request.CreatedByID
                ),
                rs_currFamilyId: userDetails.FamilyID,
                rs_similarBooksList: filteredBooks,
              });
            }
          } else {
            // Book doesn't exist locally - show download modal instead of navigating to BookDetails
            console.log("Book not downloaded - showing download modal");
            // Set up download parameters for the modal
            const user = await common.getAsyncVal("LoggedUser");
            const loggedUserData = await common.getAsyncVal("LoggedUserData");
            const connFamilyInfo = await common.getAsyncVal(
              "FamilyConnections"
            );
            const familyIDs = connFamilyInfo.map((family) => family.FamilyID);
            const res = await coreService.getRecordedBooksForChild(
              familyIDs,
              loggedUserData.UserID,
              user.token
            );
            const filteredRecReq = res.data.filter(
              (obj) => obj.FamilyID == loggedUserData.FamilyID
            );

            setDownloadParams({
              user: user,
              filteredRecReq: filteredRecReq,
              action: "Record",
              book: book,
              request: request,
              userDetails: userDetails,
              _childData: _childData.filter(
                (child) => child.MemberUserID !== request.CreatedByID
              ),
              filteredBooks: filteredBooks,
              selectedFamily: selectedFamily,
            });
            setShowDownloadModal(true);
          }
        }
      }
    } catch (error) {
      console.log("ERROR--   ", error);
      common.showAlertMsg(
        "Error",
        "Failed to update request status",
        "danger",
        3000
      );
    }
  };

  // Function to navigate to recording screen - similar to goToRelevantScreen in ReadRequest.js
  const navigateToRecordingScreen = async (
    request,
    userDetails,
    mode,
    selectedFamily,
    selectedChild
  ) => {
    console.log(
      "navigateToRecordingScreen selectedFamily------->",
      selectedFamily
    );
    try {
      console.log("navigateToRecordingScreen called with:", {
        mode,
        requestId: request.RequestId,
      });

      // Check subscription expiry before navigating to recording screen
      // if(selectedFamily.isSubscribed === true){
      //   if (checkSubscriptionExpiry(request, selectedFamily)) {
      //     console.log(
      //       "Subscription expired, cannot navigate to recording screen"
      //     );
      //     return; // Exit early, modal will be shown
      //   }
      // }

      // Check if books are loaded
      if (!books || books.length === 0) {
        console.error("Books not loaded yet, cannot proceed");
        common.showAlertMsg(
          "Error",
          "Books not loaded yet, please try again",
          "danger",
          3000
        );
        return;
      }

      const userData = await common.getAsyncVal("LoggedUser");
      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const _childData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === selectedFamily.FamilyID
      );
      const deviceResln = await common.getAsyncVal("RESOLUTION");

      const book = books.find((b) => b.BookID === request.BookID);
      if (!book) {
        console.error("Book not found for request:", request.BookID);
        // console.log("🚀 ~ Available books:", books);
        console.log("🚀 ~ Request BookID:", request.BookID);
        return;
      }
      // console.log("🚀 ~ Found book:", book);

      // Check if book pages exist locally
      let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      let bookLocalPath =
        RNBackgroundDownloader.directories.documents + bookDir + deviceResln;

      // Check if book content exists locally
      const bookExists = await RNFS.exists(bookLocalPath);
      console.log("BOOK EXISTS--  ", bookExists);

      const relatedBooks = books.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );
      // console.log("🚀 ~ relatedBooks:", relatedBooks);

      // Fix: Use books from state directly
      const filteredBooks = books.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );

      // Debug the request object
      // console.log("🚀 ~ request object:", request);
      // console.log("🚀 ~ request.REQUESTEE:", request.REQUESTEE);
      // console.log("🚀 ~ request.REQUESTOR:", request.REQUESTOR);
      // console.log("🚀 ~ _childData:", _childData);
      if (bookExists) {
        // Navigate to BookContent if many pages, otherwise BookDetail
        const bookPages = await RNFS.readDir(bookLocalPath);
        // console.log("BOOK PAGES--  ", bookPages);
        if (bookPages.length > 8) {
          console.log("CASE 1-->  ");
          navigation.navigate("BookView", {
            bookItem: book,
            bookPages: book.DemoPageID
              ? book.DemoPageID.split(",").map((element) => element.trim())
              : [],
            childItem: selectedChild,
            recordFromName: request.REQUESTEE,
            recordToName: selectedChild?.FullName?.trim(),
            recFlag: true,
            mode: "Record",
            isPurchased: true,
            familyID: userDetails.FamilyID,
            reqItem: request,
            bookshelfData: null, // You may want to fetch this if needed
            parentScreen: "Bookshelf",
            showDemoOnly: false,
            defRecAvatar: null,
            familyName: request.FamilyName,
            childList: _childData.filter(
              (child) => child.MemberUserID !== request.CreatedByID
            ),
            currFamilyId: userDetails.FamilyID,
            familyId: selectedFamily.FamilyID,
            similarBooksList: filteredBooks,
          });
        } else {
          console.log("CASE 2-->  ");
          navigation.navigate("BookDetails", {
            book: book,
            familyId: selectedFamily.FamilyID,
            currFamilyId: userDetails.FamilyID,
            familyName: request.FamilyName,
            navKey: Date.now(),
            rs_mode: "Record",
            rs_recordFromName: request.REQUESTEE,
            rs_recordToName: selectedChild?.FullName?.trim(),
            rs_reqItem: request,
            rs_childList: _childData.filter(
              (child) => child.MemberUserID !== request.CreatedByID
            ),
            rs_currFamilyId: userDetails.FamilyID,
            rs_similarBooksList: filteredBooks,
          });
        }
      } else {
        console.log("CASE 3-->  ");
        // Book doesn't exist locally - show download modal instead of navigating to BookDetails
        console.log("Book not downloaded - showing download modal");
        // Set up download parameters for the modal
        const user = await common.getAsyncVal("LoggedUser");
        const loggedUserData = await common.getAsyncVal("LoggedUserData");
        const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
        const familyIDs = connFamilyInfo.map((family) => family.FamilyID);
        const res = await coreService.getRecordedBooksForChild(
          familyIDs,
          loggedUserData.UserID,
          user.token
        );
        const filteredRecReq = res.data.filter(
          (obj) => obj.FamilyID == loggedUserData.FamilyID
        );
        request.REQUESTOR = selectedChild?.FullName?.trim();

        setDownloadParams({
          user: user,
          filteredRecReq: filteredRecReq,
          action: "Record",
          book: book,
          request: request,
          userDetails: userDetails,
          _childData: _childData.filter(
            (child) => child.MemberUserID !== request.CreatedByID
          ),
          filteredBooks: filteredBooks,
          selectedFamily: selectedFamily,
        });
        setShowDownloadModal(true);
      }
    } catch (error) {
      console.error("Error navigating to recording screen:", error);
      common.showAlertMsg(
        "Error",
        "Failed to open recording screen",
        "danger",
        3000
      );
    }
  };

  // Helper function to check if a recording file exists
  const checkRecordingFileExists = async (filePath, fileName, extension) => {
    try {
      const fullPath = filePath + fileName + "." + extension;
      const exists = await RNFS.exists(fullPath);
      console.log(`Checking recording file: ${fullPath} - EXISTS: ${exists}`);
      return exists ? "" : fileName; // Return empty string if exists, filename if missing
    } catch (error) {
      console.error("Error checking file existence:", error);
      return fileName; // Assume missing if error occurs
    }
  };

  // Helper function to get current date in YYYY-MM-DD format
  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();
    return (
      year +
      "-" +
      month.toString().padStart(2, "0") +
      "-" +
      date.toString().padStart(2, "0")
    );
  };

  // Function to check subscription expiry and show appropriate modal
  const checkSubscriptionExpiry = async (request, selectedFamily = null) => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");

    try {
      console.log(
        "🔍 Checking subscription expiry for request:",
        request.RequestId
      );
      console.log(
        "🔍 Selected family:",
        selectedFamily?.FamilyName,
        "isSubscribed:",
        selectedFamily?.isSubscribed
      );

      // First, check if the book is a free book for the user
      const book = books.find((b) => b.BookID === request.BookID);
      if (!book) {
        console.error("❌ Book not found for request:", request.BookID);
        return false; // Allow proceeding if book not found
      }

      // Check if user's FamilyID is in the book's FamilyID array (making it a free book)
      let isFreeBook = false;
      if (book.FamilyID && selectedFamily?.FamilyID) {
        // Handle both array and comma-separated string formats
        let bookFamilyIDs = [];
        if (Array.isArray(book.FamilyID)) {
          bookFamilyIDs = book.FamilyID;
        } else if (typeof book.FamilyID === "string") {
          bookFamilyIDs = book.FamilyID.split(", ").map((id) => Number(id));
        }

        isFreeBook = bookFamilyIDs.includes(Number(selectedFamily.FamilyID));
        console.log(
          "🔍 Book FamilyIDs:",
          bookFamilyIDs,
          "User FamilyID:",
          selectedFamily.FamilyID,
          "isFreeBook:",
          isFreeBook
        );
      }

      // If selectedFamily is not subscribed, check free recording limits
      if (!selectedFamily?.isSubscribed) {
        console.log("🔍 No subscription - checking free recording limits");

        const familyTokens = await coreService.getSubscribedFamilyTokens(
          userData.token,
          selectedFamily.FamilyID
        );
        const validTokens =
          familyTokens.data?.filter((token) => token.RequestID === null) || [];

        console.log("🔍 Valid tokens available:", validTokens.length);

        // For free books, check if user has exceeded free recording limit
        if (isFreeBook) {
          if (validTokens.length <= 0) {
            console.log(
              "❌ Free book - recording limit exceeded - showing free recording limit modal"
            );
            request.family = selectedFamily;
            request.FamilyID = selectedFamily.FamilyID;
            setCurrentRequest(request);
            if (userDetails.UserTypeID === "3") {
              setShowSubscriptionExpiryModal(true);
            } else {
              setShowFreeRecordingLimitModal(true);
            }
            return true; // Show modal for free recording limit
          } else {
            console.log(
              "✅ Free book - within recording limit - proceed normally"
            );
            return false; // Allow recording to proceed
          }
        } else {
          // For non-free books without subscription, show subscription expiry modal
          console.log(
            "❌ Non-free book without subscription - showing subscription expiry modal"
          );
          request.family = selectedFamily;
          request.FamilyID = selectedFamily.FamilyID;
          setCurrentRequest(request);
          setShowSubscriptionExpiryModal(true);
          return true; // Show modal for no subscription data
        }
      }

      // If selectedFamily is subscribed, check subscription expiry
      console.log("🔍 Family is subscribed - checking subscription expiry");

      const res2 = await coreService.getFamilyTokensCountOnSubs(
        userData.token,
        selectedFamily.FamilyID
      );
      const familySubscription = res2.data[0];
      // await common.setAsyncVal("FamilySubscription", res2.data[0]);
      if (!familySubscription) {
        console.log(
          "❌ No subscription data found - showing subscription expiry modal"
        );
        request.family = selectedFamily;
        request.FamilyID = selectedFamily.FamilyID;
        setCurrentRequest(request);
        setShowSubscriptionExpiryModal(true);
        return true; // Show modal for no subscription data
      }

      console.log("🔍 Subscription data:", familySubscription);

      // // Parse expiry date - handle different possible formats
      // let expiryDate;
      // const expiryDateString = familySubscription?.ExpiryDate;

      // if (!expiryDateString) {
      //   console.log(
      //     "❌ No expiry date found - showing subscription expiry modal"
      //   );
      //   request.family = selectedFamily;
      //   request.FamilyID = selectedFamily.FamilyID;
      //   setCurrentRequest(request);
      //   setShowSubscriptionExpiryModal(true);
      //   return true; // Show modal for no expiry date
      // }

      // // Parse the date string
      // if (
      //   expiryDateString.includes("-") &&
      //   expiryDateString.split("-").length === 3
      // ) {
      //   const parts = expiryDateString.split("-");
      //   if (
      //     parts[0].length === 2 &&
      //     parts[1].length === 2 &&
      //     parts[2].length === 4
      //   ) {
      //     // Format: MM-DD-YYYY
      //     expiryDate = new Date(parts[2], parts[0] - 1, parts[1]);
      //   } else if (
      //     parts[0].length === 4 &&
      //     parts[1].length === 2 &&
      //     parts[2].length === 2
      //   ) {
      //     // Format: YYYY-MM-DD
      //     expiryDate = new Date(parts[0], parts[1] - 1, parts[2]);
      //   } else {
      //     // Try standard Date parsing
      //     expiryDate = new Date(expiryDateString);
      //   }
      // } else {
      //   // Try standard Date parsing
      //   expiryDate = new Date(expiryDateString);
      // }

      // const currentDate = new Date();

      // // Reset time to compare only dates
      // expiryDate.setHours(0, 0, 0, 0);
      // currentDate.setHours(0, 0, 0, 0);

      // Validate that the dates were parsed correctly
      // if (isNaN(expiryDate.getTime())) {
      //   console.error(
      //     "❌ Invalid expiry date format:",
      //     familySubscription.ExpiryDate
      //   );
      //   request.family = selectedFamily;
      //   request.FamilyID = selectedFamily.FamilyID;
      //   setCurrentRequest(request);
      //   setShowSubscriptionExpiryModal(true);
      //   return true; // Show modal for invalid date format
      // }

      // console.log(
      //   "🔍 Expiry date:",
      //   expiryDate.toDateString(),
      //   "Current date:",
      //   currentDate.toDateString()
      // );

      // Check if subscription is expired
      // if (expiryDate < currentDate) {
      //   console.log(
      //     "❌ SUBSCRIPTION EXPIRED - Showing subscription expiry modal"
      //   );
      //   request.family = selectedFamily;
      //   request.FamilyID = selectedFamily?.FamilyID;
      //   setCurrentRequest(request);
      //   setShowSubscriptionExpiryModal(true);
      //   return true; // Subscription is expired
      // }

      console.log("✅ Subscription is valid - proceed normally");
      return false; // Subscription is not expired
    } catch (error) {
      console.error("❌ Error checking subscription expiry:", error);
      // On error, show modal to be safe
      // request.family = selectedFamily;
      // request.FamilyID = selectedFamily?.FamilyID;
      // setCurrentRequest(request);
      // setShowSubscriptionExpiryModal(true);
      common.showCustomMsg(
        "Error",
        Strings.notification_msg.global_error,
        "danger",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
      return false;
    }
  };

  // Function to handle subscription expiry modal actions
  const handleSubscriptionExpiryModalAction = (action) => {
    setShowSubscriptionExpiryModal(false);

    if (action === "subscribe" && currentRequest) {
      // Check if user's family ID matches the request family ID
      if (
        userDetails &&
        userDetails.FamilyID === currentRequest.FamilyID &&
        userDetails.UserTypeID !== "3"
      ) {
        // Show purchase modal for same family
        console.log("Showing purchase modal (same family)");
        setShowPurchaseModal(true);
      } else {
        // Show gift modal for different family
        console.log("Showing gift modal (different family)");
        setShowGiftModal(true);
      }
    }
    // If action is 'cancel', just close the modal
  };

  // Function to handle free recording limit modal actions
  const handleFreeRecordingLimitModalAction = (action) => {
    setShowFreeRecordingLimitModal(false);

    if (action === "subscribe" && currentRequest) {
      // Check if user's family ID matches the request family ID
      if (userDetails && userDetails.FamilyID === currentRequest.FamilyID) {
        // Show purchase modal for same family
        console.log("Showing purchase modal (same family)");
        setShowPurchaseModal(true);
      } else {
        // Show gift modal for different family
        console.log("Showing gift modal (different family)");
        setShowGiftModal(true);
      }
    }
    // If action is 'cancel', just close the modal
  };

  // Function to refresh subscription data after successful purchase/gift
  const refreshSubscriptionData = async () => {
    try {
      const user = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const subs = await coreService.getFamilyTokensCountOnSubs(
        user.token,
        userDetails.FamilyID
      );
      console.log("🚀 ~ refreshSubscriptionData ~ subs:", subs.data[0]);
      setFamilySubscription(subs.data[0]);
      await common.setAsyncVal("FamilySubscription", subs.data[0]);
    } catch (error) {
      console.error("Error refreshing subscription data:", error);
    }
  };

  // Download modal handlers
  const handleDownloadContinue = async () => {
    if (downloadParams) {
      try {
        // Show global loader immediately when user taps Continue
        showGlobalLoader();
        setShowDownloadModal(false);

        // Defer the heavy work to next tick so modal can render first
        setTimeout(async () => {
          try {
            // Download the book (which will also handle recording download if needed)
            await downloadBook(
              downloadParams.user,
              true,
              downloadParams.filteredRecReq,
              downloadParams.action
            );
          } catch (error) {
            console.error("Error downloading:", error);
            // Hide global loader on error
            hideGlobalLoader();
            common.showAlertMsg(
              "Error",
              "Failed to download content. Please try again.",
              "danger",
              3000
            );
          }
        }, 0);
      } catch (error) {
        console.error("Error downloading:", error);
        hideGlobalLoader();
        common.showAlertMsg(
          "Error",
          "Failed to download content",
          "danger",
          3000
        );
      }
    }
  };

  const handleDownloadCancel = () => {
    setShowDownloadModal(false);
    // Hide global loader if it was shown
    hideGlobalLoader();
  };

  const handleUploadModalClose = () => {
    setShowUploadModal(false);
    setCurrentUploadRequest(null);
  };

  const handleUploadSuccess = async () => {
    setShowUploadModal(false);
    setCurrentUploadRequest(null);
    await fetchData(); // Refresh data after successful upload
  };

  const handleMissingRecordingModalClose = () => {
    setShowMissingRecordingModal(false);
    setMissingPages([]);
  };

  const handleResumeRecording = () => {
    setShowMissingRecordingModal(false);
    setMissingPages([]);
    // Navigate to recording screen
    if (currentUploadRequest) {
      navigateToRecordingScreen(
        currentUploadRequest.request,
        currentUploadRequest.userDetails,
        "Resume",
        currentUploadRequest.selectedFamily,
        currentUploadRequest.childData
      );
    }
  };

  // Function to filter requests based on search keyword
  const filterRequestsBySearch = (requests) => {
    if (!searchKeyword.trim()) return requests;

    const filteredRequests = requests.filter((request) => {
      const book = books.find((b) => b.BookID === request.BookID);
      if (!book) return false;

      // Dynamic search: check if the search keyword is found in the book name
      const bookName = (book.BookName || book.Name || "").toLowerCase();
      const searchTerm = searchKeyword.toLowerCase().trim();

      // More dynamic search - check if any part of the search term matches
      const searchWords = searchTerm
        .split(/\s+/)
        .filter((word) => word.length > 0);

      // If no search words, return all requests
      if (searchWords.length === 0) return true;

      // Check if any search word is found in the book name
      return searchWords.some((word) => bookName.includes(word));
    });

    return filteredRequests;
  };

  // Function to generate request - same as FamilyChildrenList
  const generateRequest = async (
    requestData,
    emailPairWL,
    child,
    userData,
    book
  ) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        await coreService
          .generateRequest(reqData, emailPairWL, userData.token, false)
          .then(async (response) => {
            common.showAlertMsg(
              "Add",
              "Request Sent successfully",
              "success",
              3000
            );
            // Refresh data after successful request
            const RR_Data = {
              BookId: book.BookID,
              CreatedById: child.MemberUserID,
            };
            await coreService.getSentRR(RR_Data, userData.token);
            await fetchData();
          });
      }
    } catch (error) {
      console.log("ERROR--   ", error);
      common.callWriteLog(error, "Error in generateRequest");
    }
  };

  const handleOutgoingAction = async (request, actionType) => {
    try {
      const user = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      console.log("USER DETAILS------>", userDetails);
      let message = "";
      let status = "";
      const selectedChild = childData.find(
        (child) => child.MemberUserID === request.CreatedByID
      );
      console.log("selectedChild------>", selectedChild);
      let selectedFamily = null;
      if (selectedChild) {
        const res = await coreService.getFamily(
          user.token,
          selectedChild.FamilyID
        );
        selectedFamily = res.data[0];
        if (selectedFamily) {
          // For "hearnow" action, check free book and subscription status first
          if (actionType === "hearnow") {
            const book = books.find((b) => b.BookID === request.BookID);
            if (!book) {
              common.showAlertMsg("Error", "Book not found", "danger", 3000);
              return;
            }

            // Check if book is free for this family
            let isFreeBook = false;
            if (book.FamilyID && selectedFamily?.FamilyID) {
              let bookFamilyIDs = [];
              if (Array.isArray(book.FamilyID)) {
                bookFamilyIDs = book.FamilyID;
              } else if (typeof book.FamilyID === "string") {
                bookFamilyIDs = book.FamilyID.split(", ").map((id) =>
                  Number(id)
                );
              }
              isFreeBook = bookFamilyIDs.includes(
                Number(selectedFamily.FamilyID)
              );
            }
            console.log(
              "🔍 Hear now - isFreeBook:",
              isFreeBook,
              "isSubscribed:",
              selectedFamily.isSubscribed
            );

            // If not a free book, check subscription status
            if (!isFreeBook) {
              // Fetch subscription data
              const subs = await coreService.getFamilyTokensCountOnSubs(
                user.token,
                selectedFamily.FamilyID
              );
              const subscriptionData = subs.data?.[0];
              console.log("🔍 Hear now - subscriptionData:", subscriptionData);

              // Check if subscription exists and is valid
              if (!subscriptionData || !subscriptionData.ExpiryDate) {
                console.log(
                  "❌ No subscription data - showing subscription expiry modal"
                );
                request.family = selectedFamily;
                request.FamilyID = selectedFamily.FamilyID;
                setCurrentRequest(request);
                setShowSubscriptionExpiryModal(true);
                return;
              }
              console.log(
                "✅ Subscription is valid - proceeding with Hear now"
              );
            } else {
              console.log("✅ Free book - proceeding with Hear now");
            }
          } else if (
            actionType !== "cancel" &&
            actionType !== "requestaccepted"
          ) {
            // For other actions (except cancel and requestaccepted), check subscription expiry
            if (await checkSubscriptionExpiry(request, selectedFamily)) {
              console.log("Subscription expired, showing appropriate modal");
              return; // Exit early, modal will be shown
            }
          }
          if (actionType === "cancel") {
            // Cancel request - update status to cancelled (status 8) - exactly like ReadRequest.js
            const res = await coreService.updateRequestStatus(
              user.token,
              request.RequestId,
              "8",
              "Cancelled"
            );
            console.log("res", res.data);
            if (res.data.isSuccess === true) {
              // message = "Request cancelled successfully";
              // status = "Success";
              // Refresh data after successful cancellation - same as ReadRequest.js
              common.showAlertMsg(
                "Success",
                "Request cancelled successfully",
                "success",
                3000
              );
              message = "Request cancelled successfully";
              status = "Success";
              await fetchData();
            } else {
              message = "Failed to cancel request";
              status = "Error";
            }
          } else if (actionType === "requestaccepted") {
            // Request accepted - This should not be clickable (button is disabled)
            // This is just a fallback in case the disabled state doesn't work
            console.log(
              "Request accepted button clicked - this should not happen as button is disabled"
            );
            return; // Exit early without doing anything
          } else if (actionType === "hearnow") {
            // Hear now - exactly like ReadRequest.js logic
            console.log(
              "Hear now action triggered - navigating to listening screen"
            );
            const navigationResult = await navigateToListeningScreen(
              request,
              userDetails,
              selectedFamily,
              selectedChild
            );
            // Only set success status if navigation actually happened (not if modal was shown)
            if (navigationResult !== "modal_shown") {
              message = "Started listening";
              status = "Success";
            } else {
              // Modal was shown, don't set status to avoid triggering fetchData
              return; // Exit early to prevent fetchData call
            }
          } else if (actionType === "rerecord") {
            // Re-record - navigate to recording screen
            await navigateToRecordingScreen(
              request,
              userDetails,
              "Re-record",
              selectedFamily,
              selectedChild
            );
            message = "Re-recording started";
            status = "Success";
          }
          if (status === "Success") {
            // common.showAlertMsg("Success", message, "success", 3000);
            // Refresh data or update UI
            // if (actionType !== "cancel") {
              // Don't call fetchData for cancel as it's already called above
              await fetchData();
            // }
          } else {
            // Show error message
            // console.error("Action failed:", message);
            console.log("Action failed:", message);
            // common.showAlertMsg("Error", message, "danger", 3000);
            // common.showAlertMsg("Error", "Action failed", "danger", 3000);
          }
        } else {
          common.showAlertMsg("Error", "Family not found", "danger", 3000);
        }
      } else {
        common.showAlertMsg("Error", "Child not found", "danger", 3000);
      }
    } catch (error) {
      console.error("Error during action:", error);
      common.showAlertMsg("Error", "Action failed", "danger", 3000);
    }
  };

  // Function to navigate to listening screen for completed recordings
  const navigateToListeningScreen = async (
    request,
    userDetails,
    selectedFamily,
    selectedChild
  ) => {
    try {
      console.log(
        "navigateToListeningScreen called with request:",
        request.RequestId
      );

      const book = books.find((b) => b.BookID === request.BookID);
      if (!book) {
        console.error("Book not found for request:", request.BookID);
        common.showAlertMsg(
          "Error",
          "Book details not available. Please refresh and try again.",
          "danger",
          3000
        );
        return;
      }

      // Check if book content exists locally
      const deviceResln = await common.getAsyncVal("RESOLUTION");
      let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      let bookLocalPath =
        RNBackgroundDownloader.directories.documents + bookDir + deviceResln;
      const bookExists = await RNFS.exists(bookLocalPath);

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
        selectedChild?.FullName?.trim();
      console.log("recordingPath-- ", recordingPath);
      const recordingExists = await RNFS.exists(recordingPath);

      console.log("Download status check:", {
        bookExists,
        recordingExists,
        bookPath: bookLocalPath,
        recordingPath: recordingPath,
      });
      const downloadFileName =
        book.Name +
        "-" +
        (request.REQUESTEE?.trim() || request.CreatedForName?.trim()) +
        "-" +
        selectedChild?.FullName?.trim() +
        ".zip";
      const downloadFilePath = config.Recordings + downloadFileName;
      request.REQUESTOR = selectedChild?.FullName?.trim();
      // Case 1: Both book and recording exist locally - navigate directly
      if (bookExists && recordingExists) {
        const user = await common.getAsyncVal("LoggedUser");
        console.log("Checking if recording needs update...");
        const fileKey =
          "FileTimestamp_" + downloadFilePath.replace(/[^a-zA-Z0-9]/g, "_");

        // Check if file needs update
        const storedTimestamp = await common.getFileTimestamp(fileKey);
        let needsUpdate = true;
        let serverLastModified = null;
        if (user && user.token) {
          try {
            console.log("Checking file update status with API...");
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

                if (!needsUpdate) {
                  console.log("File is up-to-date, skipping download");
                  // Check if file exists locally before resolving
                  if (recordingExists) {
                    // needsUpdate = false;
                    // File exists and is up-to-date, continue to navigation below
                    // Don't return early - let the code continue to navigate
                  } else {
                    // Timestamp says up-to-date but file missing, force download
                    console.log(
                      "File timestamp exists but file missing, downloading..."
                    );
                    needsUpdate = true;
                  }
                } else {
                  console.log("File needs update, proceeding with download");
                  showGlobalLoader();
                  await downloadRecordingBundle(request, userDetails);
                  hideGlobalLoader();
                }
              } else {
                // No stored timestamp - first time download or folder doesn't exist
                // Always download in this case, but we now have the server timestamp
                console.log(
                  "No stored timestamp (first download or folder missing), proceeding with download"
                );
                needsUpdate = true;
              }
            }
          } catch (error) {
            console.error(
              "Error checking file update, proceeding with download:",
              error
            );
            // On error, proceed with download as safe default
            needsUpdate = true;
          }
        } else {
          console.log("No user token available, proceeding with download");
          needsUpdate = true;
        }
        if (!recordingExists) {
          console.log("Recording does not exist, downloading recording bundle");
          showGlobalLoader();
          await downloadRecordingBundle(request, userDetails);
          hideGlobalLoader();
        }

        console.log(
          "Both book and recording exist locally - navigating directly"
        );

        // Get family connections and similar books for navigation
        const userData = await common.getAsyncVal("LoggedUser");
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
        request.REQUESTOR = selectedChild?.FullName?.trim();
        navigation.navigate("BookView", {
          bookItem: book,
          bookPages: book.DemoPageID
            ? book.DemoPageID.split(",").map((element) => element.trim())
            : [],
          childItem: selectedChild,
          recordFromName: request.REQUESTEE,
          recordToName: selectedChild?.FullName?.trim(),
          recFlag: true,
          mode: "Listen",
          isPurchased: true,
          familyID: userDetails.FamilyID,
          reqItem: request,
          bookshelfData: null,
          parentScreen: "RecordingStudio",
          showDemoOnly: false,
          defRecAvatar: null,
          familyName: userDetails.FamilyName,
          childList: _childData,
          currFamilyId: request.FamilyID,
          familyId: selectedFamily.FamilyID,
          similarBooksList: filteredBooks,
          adminView: true,
          childView: false,
        });
        return "navigated";
      }

      // Case 2: Book exists but recording doesn't - download recording bundle with global loader
      if (bookExists && !recordingExists) {
        request.REQUESTOR = selectedChild?.FullName?.trim();
        console.log(
          "Book exists but recording doesn't - downloading recording bundle"
        );
        try {
          showGlobalLoader();
          await downloadRecordingBundle(request, userDetails);
          hideGlobalLoader();

          console.log("Recording bundle download completed successfully");

          // Get family connections and similar books for navigation
          const userData = await common.getAsyncVal("LoggedUser");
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

          // Navigate to listening screen after successful download
          navigation.navigate("BookView", {
            bookItem: book,
            bookPages: book.DemoPageID
              ? book.DemoPageID.split(",").map((element) => element.trim())
              : [],
            childItem: selectedChild,
            recordFromName: request.REQUESTEE,
            recordToName: selectedChild?.FullName?.trim(),
            recFlag: true,
            mode: "Listen",
            isPurchased: true,
            familyID: userDetails.FamilyID,
            reqItem: request,
            bookshelfData: null,
            parentScreen: "RecordingStudio",
            showDemoOnly: false,
            defRecAvatar: null,
            familyName: userDetails.FamilyName,
            childList: _childData,
            currFamilyId: request.FamilyID,
            familyId: userDetails.FamilyID,
            similarBooksList: filteredBooks,
            adminView: true,
            childView: false,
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
        }
        return "navigated";
      }
      request.REQUESTOR = selectedChild?.FullName?.trim();
      // Case 3: Book doesn't exist locally - show download modal
      console.log("Book doesn't exist locally - showing download modal");

      // Set up download parameters for the modal
      // The downloadBook function will automatically check and download recording if needed
      setDownloadParams({
        user: await common.getAsyncVal("LoggedUser"),
        filteredRecReq: [], // Will be fetched when needed in downloadBook
        action: "Listen",
        book: book,
        request: request,
        userDetails: userDetails,
        _childData: [], // Will be fetched when needed in downloadBook
        filteredBooks: [], // Will be fetched when needed in downloadBook
        selectedFamily: selectedFamily, // Not needed for listening
        recordingExists: recordingExists,
      });
      setShowDownloadModal(true);
      // Return indicator that modal was shown to prevent fetchData call
      return "modal_shown";
    } catch (error) {
      console.error("Error navigating to listening screen:", error);
      common.showAlertMsg(
        "Error",
        "Failed to open listening screen",
        "danger",
        3000
      );
      return "error";
    }
  };

  // Function to download book content - similar to downloadBook in BookDetails.jsx
  const downloadBook = async (
    userData,
    isPurchased,
    filteredRecReq,
    action
  ) => {
    const { book, request, userDetails } = downloadParams;

    // Fetch required data if not already available
    let actualFilteredRecReq = filteredRecReq;
    let actualChildData = downloadParams._childData;
    let actualFilteredBooks = downloadParams.filteredBooks;
    const selectedChild = childData.find(
      (child) => child.MemberUserID === request.CreatedByID
    );
    request.REQUESTOR = selectedChild?.FullName?.trim();
    if (
      action === "Listen" &&
      (!actualFilteredRecReq.length ||
        !actualChildData.length ||
        !actualFilteredBooks.length)
    ) {
      console.log("Fetching required data for Listen action...");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
      const familyIDs = connFamilyInfo.map((family) => family.FamilyID);
      const res = await coreService.getRecordedBooksForChild(
        familyIDs,
        loggedUserData.UserID,
        userData.token
      );
      actualFilteredRecReq = res.data.filter(
        (obj) => obj.FamilyID == loggedUserData.FamilyID
      );

      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      actualChildData = fCMemberItem.data.filter(
        (_child) => _child.FamilyID === request.FamilyID
      );

      const relatedBooks = books.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );
      actualFilteredBooks = books.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );
    }

    const filterItem = actualFilteredRecReq.filter(
      (o) => o.BookID === book.BookID
    );
    const deviceResln = await common.getAsyncVal("RESOLUTION");
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
    let bookLocalPath =
      RNBackgroundDownloader.directories.documents + bookDir + deviceResln;
    var bundleURL = config.rapidServerPath;
    bundleURL +=
      userData && userData.token && isPurchased
        ? config.GetAllPages
        : config.GetPreviewPages;

    bundleURL +=
      bookDir.split(" ").join("%20").split("'").join("%27") + deviceResln;
    if (userData && userData.token && isPurchased) {
      bundleURL = bundleURL.split("all//").join("all/");
    } else {
      bundleURL = bundleURL.split("preview//").join("preview/");
    }
    console.log("URL OF ZIP - " + bundleURL);
    console.log("bookLocalPath-- ", bookLocalPath);
    let task = RNBackgroundDownloader.download({
      id: "bookItem.BookID",
      url: bundleURL,
      headers: {
        Apikey: "XYZ",
        Authorization: loggedUser ? loggedUser.token : "",
      },
      destination: bookLocalPath + ".zip",
    })
      .begin((expectedBytes) => {
        console.log(`Going to download ${expectedBytes} bytes!`);
      })
      .progress((data) => {
        // Progress tracking removed - only using global loader
        // console.log("Download progress:", data);
      })
      .done(() => {
        unzip(bookLocalPath + ".zip", bookLocalPath, "UTF-8")
          .then(async (path) => {
            console.log("Book download is done!");
            RNFS.unlink(bookLocalPath + ".zip");

            // For Listen action, check if recording bundle needs to be downloaded
            if (action === "Listen" && request && userDetails) {
              try {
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
                  (request.REQUESTEE?.trim() ||
                    request.CreatedForName?.trim()) +
                  "/" +
                  (request.REQUESTOR || request.CreatedByName);

                const recordingExists = await RNFS.exists(recordingPath);

                if (!recordingExists) {
                  console.log(
                    "Recording doesn't exist, downloading recording bundle..."
                  );
                  await downloadRecordingBundle(request, userDetails);
                  console.log("Recording bundle download completed");
                } else {
                  console.log("Recording already exists locally");
                }
              } catch (error) {
                console.error("Error downloading recording bundle:", error);
                // Don't throw error here, just log it and continue with navigation
                // The user can still listen to the book even if recording download fails
              }
            }

            // Hide global loader after all downloads are complete
            hideGlobalLoader();

            // After book download (and recording if needed), navigate based on action type
            if (action === "Listen") {
              const { request, userDetails, book } = downloadParams;

              // Navigate to BookView in Listen mode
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
                bookshelfData: filterItem[0],
                parentScreen: "RecordingStudio",
                showDemoOnly: false,
                defRecAvatar: null,
                familyName: userDetails.FamilyName,
                childList: actualChildData,
                currFamilyId: request.FamilyID,
                familyId: userDetails.FamilyID,
                similarBooksList: actualFilteredBooks,
                adminView: true,
                childView: false,
              });
            } else if (action === "Record") {
              const {
                request,
                userDetails,
                book,
                _childData,
                filteredBooks,
                selectedFamily,
              } = downloadParams;

              // Navigate to BookView in Record mode
              navigation.navigate("BookView", {
                bookItem: book,
                bookPages: book.DemoPageID
                  ? book.DemoPageID.split(",").map((element) => element.trim())
                  : [],
                childItem: null,
                recordFromName: request.REQUESTEE,
                recordToName: request.REQUESTOR,
                recFlag: true,
                mode: "Record",
                isPurchased: true,
                familyID: userDetails.FamilyID,
                reqItem: request,
                bookshelfData: null,
                parentScreen: "RecordingStudio",
                showDemoOnly: false,
                defRecAvatar: null,
                familyName: request.FamilyName,
                childList: _childData,
                currFamilyId: userDetails.FamilyID,
                familyId: selectedFamily.FamilyID,
                similarBooksList: filteredBooks,
              });
            }
          })
          .catch((error) => {
            // Hide global loader on error
            hideGlobalLoader();
            console.error(error);
          });
      })
      .error((error) => {
        // Hide global loader on error
        hideGlobalLoader();
        console.log("Download canceled due to error: ", error);
      });
  };

  const fetchSimilarBooks = async (book) => {
    const res = await coreService.getAllBooks();
    // console.log("🚀 ~ fetchSimilarBooks ~ res:", res);
    const relatedBooks = res.filter(
      (obj) =>
        obj.BookID != book.BookID &&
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
    return relatedBooks;
  };

  // Function to download recording bundle - similar to downloadBundle in ReadRequest.js
  const downloadRecordingBundle = async (request, userDetails) => {
    try {
      const user = await common.getAsyncVal("LoggedUser");
      const book = books.find((b) => b.BookID === request.BookID);
      const userData = await common.getAsyncVal("LoggedUser");
      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );
      const selectedChild = childData.find(
        (child) => child.MemberUserID === request.CreatedByID
      );
      request.REQUESTOR = selectedChild?.FullName?.trim();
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

      // Use consistent naming like downloadBundle
      const fromName = request.REQUESTEE || request.CreatedForName;
      const toName = selectedChild?.FullName?.trim();

      const downloadFileName =
        book.Name +
        "-" +
        (request.REQUESTEE?.trim() || request.CreatedForName?.trim()) +
        "-" +
        selectedChild?.FullName?.trim() +
        ".zip";
      const bundleDownloadURL =
        config.rapidServerPath + config.DownloadFileFromS3;
      const downloadFilePath = config.Recordings + downloadFileName;
      const folderPath =
        Platform.select({
          ios: "file://",
          android: "file://",
        }) +
        RNBackgroundDownloader.directories.documents +
        "/Recordings/";

      const fileKey =
        "FileTimestamp_" + downloadFilePath.replace(/[^a-zA-Z0-9]/g, "_");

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

      // Check if file needs update
      const storedTimestamp = await common.getFileTimestamp(fileKey);
      let needsUpdate = true;
      let serverLastModified = null;

      // Always call API to get server timestamp (handles all scenarios)
      if (user && user.token) {
        try {
          console.log("Checking file update status with API...");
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

              if (!needsUpdate) {
                console.log("File is up-to-date, skipping download");
                // Check if file exists locally before resolving
                if (recordingExists) {
                  // File exists and is up-to-date, resolve immediately
                  // return Promise.resolve();
                } else {
                  // Timestamp says up-to-date but file missing, force download
                  console.log(
                    "File timestamp exists but file missing, downloading..."
                  );
                  needsUpdate = true;
                }
              } else {
                console.log("File needs update, proceeding with download");
              }
            } else {
              // No stored timestamp - first time download or folder doesn't exist
              // Always download in this case, but we now have the server timestamp
              // if(recordingExists){
              //   //check if the file exists and is not empty
              //   return Promise.resolve();
              // }
              console.log(
                "No stored timestamp (first download or folder missing), proceeding with download"
              );
              needsUpdate = true;
            }
          }
        } catch (error) {
          console.error(
            "Error checking file update, proceeding with download:",
            error
          );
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
            console.log(`DOWNLOADING RECORDING - ${expectedBytes} bytes!`);
          })
          .progress((percent) => {
            const processPercent = Number(percent * 100);
            console.log("DOWNLOAD PERCENT -: " + processPercent + "%");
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
                  console.log(
                    "Deleting existing recording folder before extraction"
                  );
                  return RNFS.unlink(recordingPath);
                }
              })
              .catch((error) => {
                console.error(
                  "Error deleting existing folder (may not exist):",
                  error
                );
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
                      await common.setFileTimestamp(
                        fileKey,
                        serverLastModified
                      );
                      console.log("File timestamp stored:", serverLastModified);
                    } else {
                      // Don't store timestamp if server timestamp unavailable
                      // This ensures next check will treat it as fresh download and get real server timestamp
                      console.log(
                        "Server timestamp not available, skipping storage to ensure fresh check next time"
                      );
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

  const getActionButtons = (request, family) => {
    // Determine button states based on ReqStatus
    let recordButtonStyle = {};
    let recordDisabled = false;
    let recordBtnColor = "#007bff";
    let recordBtnText = "Record";
    let uploadButtonStyle = {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: COLORS.progressBar,
    };

    if (request.ReqStatus === "1") {
      // Status 1: Record (ProgressBar color) - Same as FamilyChildrenList
      recordBtnColor = COLORS.progressBar; // ProgressBar color like FamilyChildrenList
      recordBtnText = "Record";
      recordButtonStyle = { backgroundColor: recordBtnColor };
      recordDisabled = false;
      // Upload always enabled - will show notification if not appropriate
    } else if (request.ReqStatus === "2") {
      // Status 2: Resume (Pink)
      recordBtnColor = "#FF6CB5"; // Accepted
      recordBtnText = "Resume";
      recordButtonStyle = { backgroundColor: recordBtnColor };
      recordDisabled = false;
      uploadButtonStyle = {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: COLORS.progressBar,
      };
    } else if (request.ReqStatus === "7") {
      // Status 7: Completed (Green)
      recordBtnColor = "#ff4757"; // Red
      recordBtnText = "Re-record";
      recordButtonStyle = { backgroundColor: recordBtnColor };
      recordDisabled = false;
      // Upload always enabled - will show notification if not appropriate
    } else if (request.ReqStatus === "10") {
      // Status 10: Re-record (Red)
      recordBtnColor = "#ff4757"; // Red
      recordBtnText = "Re-record";
      recordButtonStyle = { backgroundColor: recordBtnColor };
      recordDisabled = false;
      uploadButtonStyle = {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: COLORS.progressBar,
      };
    }

    return (
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, recordButtonStyle]}
          onPress={() =>
            !recordDisabled && handleAction(request, "record", family)
          }
          disabled={recordDisabled}
        >
          <Text style={[styles.actionButtonText, { color: COLORS.white }]}>
            {recordBtnText}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, uploadButtonStyle]}
          onPress={() => handleAction(request, "upload", family)}
        >
          <Text
            style={[
              styles.actionButtonText,
              {
                color: COLORS.progressBar,
              },
            ]}
          >
            Upload
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const getOutgoingActionButtons = (request) => {
    // Handle different button types for outgoing requests based on status - exactly like ReadRequest.js
    let btnColor = "#007bff";
    let btnText = "Cancel";
    let textColor = COLORS.white;
    let actionType = "cancel";
    let isDisabled = false;

    if (request.ReqStatus === "1") {
      // Status 1: Created - Cancel button
      btnColor = "#ff4757"; // Red
      btnText = "Cancel";
      actionType = "cancel";
      isDisabled = false;
    } else if (request.ReqStatus === "2") {
      // Status 2: Accepted - Request accepted (read-only)
      btnColor = "rgba(255, 216, 235, 1)";
      btnText = "Request accepted";
      textColor = "rgb(0, 0, 0)";
      actionType = "requestaccepted";
      isDisabled = true; // ✅ Disable the button
    } else if (request.ReqStatus === "7") {
      // Status 7: Completed - Hear now button
      btnColor = COLORS.progressBar; // ProgressBar color
      btnText = "Hear now";
      actionType = "hearnow";
      isDisabled = false;
    } else if (request.ReqStatus === "10") {
      // Status 10: Re-record - Re-record button
      btnColor = "#ff4757"; // Red
      btnText = "Re-record";
      actionType = "rerecord";
      isDisabled = false;
    }

    return (
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            { backgroundColor: btnColor },
            isDisabled && styles.disabledButton, // ✅ Apply disabled styling
          ]}
          onPress={() =>
            !isDisabled && handleOutgoingAction(request, actionType)
          } // ✅ Only call handler if not disabled
          disabled={isDisabled} // ✅ Disable the TouchableOpacity
        >
          <Text style={[styles.actionButtonText, { color: textColor }]}>
            {btnText}
          </Text>
        </TouchableOpacity>
      </View>
    );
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
          <View style={styles.mainContainer}>
            <KeyboardAwareScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.inner_container}
              enableOnAndroid={true}
              enableAutomaticScroll={true}
              extraScrollHeight={100}
              enableResetScrollToCoords={false}
              keyboardOpeningTime={0}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View
                style={[
                  !isLandscape
                    ? !isTablet()
                      ? styles.container
                      : styles.container_tablet
                    : !isTablet()
                    ? styles.container_landscape
                    : styles.container_landscape_tablet,
                  { flex: 1 },
                ]}
              >
                <Header
                  onBack={onBack}
                  onInfo={handleInfo}
                  isInfo={true}
                  isTitle={true}
                  isSearch={true}
                  onSearch={() => setShowSearch(!showSearch)}
                  title={Strings.recordingStudio.head}
                />

                {/* Search Input */}
                {showSearch && (
                  <View style={styles.searchContainer}>
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search books"
                      value={searchKeyword}
                      onChangeText={setSearchKeyword}
                      placeholderTextColor={COLORS.lightGray4}
                    />
                    {searchKeyword.length > 0 && (
                      <TouchableOpacity
                        style={styles.clearSearchButton}
                        onPress={() => setSearchKeyword("")}
                      >
                        <Text style={styles.clearSearchText}>✕</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Check if data is loading */}
                {isLoading ? (
                  <View style={styles.greenBirdContainer}>
                    <View style={styles.greenBirdCircle}>
                      <Image
                        source={icons.green_bird}
                        style={styles.greenBirdIcon}
                      />
                    </View>
                  </View>
                ) : (
                  <>
                    {/* Check if both incoming and outgoing requests are empty */}
                    {(() => {
                      const allIncomingRequests = familyList.flatMap((family) =>
                        filterRequestsBySearch(incomingRequests)
                      );
                      const allOutgoingRequests =
                        filterRequestsBySearch(outgoingRequests);

                      // If both are empty, show green bird and return early
                      if (
                        allIncomingRequests.length === 0 &&
                        allOutgoingRequests.length === 0
                      ) {
                        return (
                          <View style={styles.greenBirdContainer}>
                            <View style={styles.greenBirdCircle}>
                              <Image
                                source={icons.green_bird}
                                style={styles.greenBirdIcon}
                              />
                            </View>
                            {isAdmin ? (
                              <Text style={styles.greenBirdText}>
                                {Strings.recordingStudio.noRecordingMsg}
                              </Text>
                            ) : (
                              <Text style={styles.greenBirdText}>
                              {Strings.recordingStudio.noRecordingMsgReader}
                            </Text>
                            )}
                          </View>
                        );
                      }

                      // If not both empty, render the sections
                      return (
                        <>
                          {/* Incoming Requests Section */}
                          <View style={styles.mainSection}>
                            <Text style={styles.mainSectionTitle}>
                              Incoming Requests
                            </Text>

                            {/* Check if there are any incoming requests after filtering */}
                            {(() => {
                              if (allIncomingRequests.length === 0) {
                                return (
                                  <View style={styles.emptyStateContainer}>
                                    <Text style={styles.emptyStateText}>
                                      No incoming requests
                                    </Text>
                                  </View>
                                );
                              }

                              // Sort familyList so that "My Family" (user's own family) appears first
                              const sortedFamilyList = [...familyList].sort(
                                (a, b) => {
                                  // User's own family should come first
                                  if (a.FamilyID === userDetails?.FamilyID)
                                    return -1;
                                  if (b.FamilyID === userDetails?.FamilyID)
                                    return 1;
                                  return 0; // Keep original order for other families
                                }
                              );

                              return sortedFamilyList.map((family) => {
                                // Find incoming requests for this family, excluding completed ones (status 7)
                                const currFamilyId = family.FamilyID;
                                const childDatas = childData.filter(
                                  (child) => child.FamilyID === currFamilyId
                                );

                                // console.log("🚀 ~ familyList.map ~ childData:", childDatas);
                                const familyIncomingRequests =
                                  filterRequestsBySearch(
                                    incomingRequests.filter((request) => {
                                      // Only show requests where CreatedByID matches one of the child's MemberUserID
                                      return childDatas.some(
                                        (child) =>
                                          child.MemberUserID ===
                                          request.CreatedByID
                                      );
                                    })
                                  );
                                // console.log("🚀 ~ familyList.map ~ familyIncomingRequests:", familyIncomingRequests);

                                if (familyIncomingRequests.length === 0)
                                  return null;

                                return (
                                  <View
                                    key={family.FamilyID}
                                    style={styles.familyGroup}
                                  >
                                    {/* Family Name Header */}
                                    <View style={styles.familyHeader}>
                                      <Text style={styles.familyTitle}>
                                        {family.FamilyID ===
                                          userDetails.FamilyID &&
                                        userDetails.UserTypeID !== "3"
                                          ? "My Family"
                                          : family.FamilyName}
                                      </Text>
                                    </View>

                                    <View style={styles.h_line2} />

                                    {/* Horizontal scrollable requests for this family */}
                                    <FlatList
                                      data={familyIncomingRequests}
                                      keyExtractor={(item, index) =>
                                        `incoming-${family.FamilyID}-${index}`
                                      }
                                      horizontal
                                      showsHorizontalScrollIndicator={false}
                                      contentContainerStyle={
                                        styles.requestsListContainer
                                      }
                                      style={{
                                        height: "auto",
                                        minHeight: tablet ? 250 : 200,
                                      }}
                                      renderItem={({
                                        item: request,
                                        index,
                                      }) => {
                                        // Find the book for this request
                                        const book = books.find(
                                          (b) => b.BookID === request.BookID
                                        );

                                        return (
                                          <View
                                            style={[
                                              styles.requestCard,
                                              {
                                                width:
                                                  responsiveSizes.bookCard
                                                    .width,
                                              },
                                            ]}
                                          >
                                            {/* Requestor Info Row */}
                                            <View style={styles.requestorRow}>
                                              <View
                                                style={[
                                                  styles.avatarContainer,
                                                  {
                                                    width:
                                                      responsiveSizes
                                                        .childAvatar.width,
                                                    height:
                                                      responsiveSizes
                                                        .childAvatar.height,
                                                  },
                                                ]}
                                              >
                                                <Image
                                                  source={
                                                    request.REQUESTOR_AVATAR
                                                      ? {
                                                          uri:
                                                            config.rapidServerPath +
                                                            config.UserImagePath +
                                                            request.REQUESTOR_AVATAR,
                                                        }
                                                      : icons.child3_icon
                                                  }
                                                  style={[
                                                    styles.requestorAvatar,
                                                    {
                                                      width:
                                                        responsiveSizes
                                                          .childAvatar.width,
                                                      height:
                                                        responsiveSizes
                                                          .childAvatar.height,
                                                    },
                                                  ]}
                                                />
                                              </View>
                                              <Text
                                                style={styles.requestorName}
                                              >
                                                {request.REQUESTOR || "Unknown"}
                                              </Text>
                                            </View>

                                            {/* Book Image Row */}
                                            {book && (
                                              <View style={styles.bookImageRow}>
                                                <Image
                                                  source={
                                                    book.ImagePath
                                                      ? {
                                                          uri:
                                                            appBookPath +
                                                            book.ImagePath +
                                                            "/COVERFRONT.jpg",
                                                        }
                                                      : {
                                                          uri:
                                                            config.rapidServerPath +
                                                            config.BookImagePath +
                                                            "defaultBook.jpg",
                                                        }
                                                  }
                                                  style={[
                                                    styles.bookImage,
                                                    {
                                                      width:
                                                        responsiveSizes
                                                          .bookImage.width,
                                                      height:
                                                        responsiveSizes
                                                          .bookImage.height,
                                                    },
                                                  ]}
                                                />
                                              </View>
                                            )}

                                            {/* Action Buttons Row */}
                                            <View
                                              style={styles.actionButtonsRow}
                                            >
                                              {getActionButtons(
                                                request,
                                                family
                                              )}
                                            </View>
                                          </View>
                                        );
                                      }}
                                    />
                                  </View>
                                );
                              });
                            })()}

                            {/* Dotted line after incoming requests section */}
                            <View style={styles.h_line} />

                            {/* Outgoing Requests Section */}
                            {userDetails?.UserTypeID !== "3" && (
                              <View style={styles.mainSection}>
                                <Text style={styles.mainSectionTitle}>
                                  Outgoing Requests
                                </Text>

                                {/* Check if there are any outgoing requests after filtering */}
                                {(() => {
                                  if (allOutgoingRequests.length === 0) {
                                    return (
                                      <View style={styles.emptyStateContainer}>
                                        <Text style={styles.emptyStateText}>
                                          No outgoing requests
                                        </Text>
                                      </View>
                                    );
                                  }

                                  // Get unique requestors from outgoing requests
                                  const uniqueRequestors = [
                                    ...new Set(
                                      allOutgoingRequests.map(
                                        (req) => req.REQUESTOR
                                      )
                                    ),
                                  ];

                                  return uniqueRequestors.map(
                                    (requestorName) => {
                                      // Find outgoing requests for this requestor
                                      const requestorOutgoingRequests =
                                        filterRequestsBySearch(
                                          outgoingRequests.filter(
                                            (request) =>
                                              request.REQUESTOR ===
                                              requestorName
                                          )
                                        );

                                      if (
                                        requestorOutgoingRequests.length === 0
                                      )
                                        return null;

                                      return (
                                        <View
                                          key={requestorName}
                                          style={styles.familyGroup}
                                        >
                                          {/* Requestor Name Header */}
                                          <View style={styles.familyHeader}>
                                            <Text style={styles.familyTitle}>
                                              {requestorName || "Unknown"}
                                            </Text>
                                          </View>

                                          <View style={styles.h_line2} />

                                          {/* Horizontal scrollable requests for this requestor */}
                                          <FlatList
                                            data={requestorOutgoingRequests}
                                            keyExtractor={(item, index) =>
                                              `outgoing-${requestorName}-${index}`
                                            }
                                            horizontal
                                            showsHorizontalScrollIndicator={
                                              false
                                            }
                                            contentContainerStyle={
                                              styles.requestsListContainer
                                            }
                                            style={{
                                              height: "auto",
                                              minHeight: tablet ? 250 : 200,
                                            }}
                                            renderItem={({
                                              item: request,
                                              index,
                                            }) => {
                                              // Find the book for this request
                                              const book = books.find(
                                                (b) =>
                                                  b.BookID === request.BookID
                                              );

                                              return (
                                                <View
                                                  style={[
                                                    styles.requestCard,
                                                    {
                                                      width:
                                                        responsiveSizes.bookCard
                                                          .width,
                                                    },
                                                  ]}
                                                >
                                                  {/* Requestor Info Row */}
                                                  <View
                                                    style={styles.requestorRow}
                                                  >
                                                    <Text
                                                      style={
                                                        styles.requestorName
                                                      }
                                                    >
                                                      {"To " +
                                                        request.REQUESTEE ||
                                                        "Unknown"}
                                                    </Text>
                                                  </View>

                                                  {/* Book Image Row */}
                                                  {book && (
                                                    <View
                                                      style={
                                                        styles.bookImageRow
                                                      }
                                                    >
                                                      <Image
                                                        source={
                                                          book.ImagePath
                                                            ? {
                                                                uri:
                                                                  appBookPath +
                                                                  book.ImagePath +
                                                                  "/COVERFRONT.jpg",
                                                              }
                                                            : {
                                                                uri:
                                                                  config.rapidServerPath +
                                                                  config.BookImagePath +
                                                                  "defaultBook.jpg",
                                                              }
                                                        }
                                                        style={[
                                                          styles.bookImage,
                                                          {
                                                            width:
                                                              responsiveSizes
                                                                .bookImage
                                                                .width,
                                                            height:
                                                              responsiveSizes
                                                                .bookImage
                                                                .height,
                                                          },
                                                        ]}
                                                      />
                                                    </View>
                                                  )}

                                                  {/* Action Buttons Row */}
                                                  <View
                                                    style={
                                                      styles.actionButtonsRow
                                                    }
                                                  >
                                                    {getOutgoingActionButtons(
                                                      request
                                                    )}
                                                  </View>
                                                </View>
                                              );
                                            }}
                                          />
                                        </View>
                                      );
                                    }
                                  );
                                })()}

                                {/* Dotted line after outgoing requests section */}
                                <View style={styles.h_line} />
                              </View>
                            )}
                          </View>
                        </>
                      );
                    })()}
                  </>
                )}
              </View>
            </KeyboardAwareScrollView>

            {/* Bottom Section - Fixed at bottom of screen */}
            <View style={styles.bottomSection}>
              {userDetails?.UserTypeID === "3" ? (
                <>
                  <Text style={styles.bottomText}>
                    To explore all features of Storytime setup your own family
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.bookshelvesButton,
                      {
                        width: tablet ? "70%" : "80%",
                      },
                    ]}
                    onPress={() => {
                      navigation.navigate("AddFamilyProfile", {
                        userItem: userDetails,
                        flag: "ADD",
                      });
                    }}
                  >
                    <Text style={styles.bookshelvesButtonText}>
                      Setup Family
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.bottomText}>
                    Add books for recording from 'Bookshelves'
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.bookshelvesButton,
                      {
                        width: tablet ? "70%" : "80%",
                      },
                    ]}
                    onPress={() => navigation.navigate("Bookshelves")}
                  >
                    <Text style={styles.bookshelvesButtonText}>
                      Go to Bookshelves
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>

          {/* <View style={styles.container}>
        <Text>Recording Studio</Text>
       </View> */}
        </SafeAreaView>
      </ImageBackground>
      {showInfo && (
        <InfoModal setShowInfo={setShowInfo} infoPosition={infoPosition} />
      )}

      {/* Show subscription expiry modal if needed */}
      <SubscriptionExpiryModal
        visible={showSubscriptionExpiryModal}
        onCancel={() => handleSubscriptionExpiryModalAction("cancel")}
        onSubscribe={() => handleSubscriptionExpiryModalAction("subscribe")}
        request={currentRequest}
      />

      {/* Show free recording limit modal if needed */}
      <FreeRecordingLimitModal
        visible={showFreeRecordingLimitModal}
        onCancel={() => handleFreeRecordingLimitModalAction("cancel")}
        onSubscribe={() => handleFreeRecordingLimitModalAction("subscribe")}
        request={currentRequest}
      />

      {/* Show purchase modal if needed */}
      {showPurchaseModal && (
        <PurchaseSubscriptionModal
          visible={showPurchaseModal}
          onClose={() => {
            setShowPurchaseModal(false);
            refreshSubscriptionData(); // Refresh subscription data after modal closes
          }}
          book={null}
          navigationScreen={"RecordingStudio"}
          selectedSubscription={selectedSubscription}
          subscriptionData={subscriptionData}
          giftCode={giftCode}
          handleSetGiftCode={setGiftCode}
          handleSetSubscriptionData={setSubscriptionData}
          handleSetSelectedSubscription={setSelectedSubscription}
        />
      )}

      {/* Show gift modal if needed */}
      {showGiftModal && (
        <GiftSubscriptionModal
          visible={showGiftModal}
          onClose={() => {
            setShowGiftModal(false);
            refreshSubscriptionData(); // Refresh subscription data after modal closes
          }}
          selectedFamilyId={userDetails?.FamilyID}
          comingFrom={"RecordingStudio"}
        />
      )}

      {/* Show download modal if needed */}
      <DownloadModal
        visible={showDownloadModal}
        onContinue={handleDownloadContinue}
        onCancel={handleDownloadCancel}
      />

      {/* Show upload modal if needed */}
      {showUploadModal && (
        <UploadModal
          isVisible={showUploadModal}
          onClose={handleUploadModalClose}
          onResume={(missingPages) => {
            setMissingPages(missingPages);
            setShowMissingRecordingModal(true);
          }}
          request={currentUploadRequest.request}
          bookPageList={currentUploadRequest.bookPages}
          childList={childData.filter(
            (child) =>
              child.FamilyID === currentUploadRequest.request.FamilyID &&
              child.MemberUserID !== currentUploadRequest.request.CreatedByID
          )}
          userDetails={currentUploadRequest.userDetails}
          adminData={currentUploadRequest.adminData}
          userData={currentUploadRequest.userData}
          childData={currentUploadRequest.childData}
          book={currentUploadRequest.book}
          selectedFamily={currentUploadRequest.selectedFamily}
          onUploadSuccess={handleUploadSuccess}
          setShowRecordingLimitModal={setShowFreeRecordingLimitModal}
        />
      )}

      {/* Show missing recording modal if needed */}
      {showMissingRecordingModal && (
        <MissingRecordingModal
          isVisible={showMissingRecordingModal}
          onClose={handleMissingRecordingModalClose}
          onResume={handleResumeRecording}
          missingPages={missingPages}
        />
      )}
    </SafeAreaProvider>
  );
};

export default RecordingStudio;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  mainContainer: {
    flex: 1,
    position: "relative",
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
    paddingBottom: 140, // Increased padding to prevent content from being hidden behind fixed bottom section
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container_main: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "100%",
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,

    width: "100%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "70%",

    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,

    width: "70%",
    alignSelf: "center",
  },
  sectionContainer: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    marginBottom: 10,
    color: "#333",
  },
  requestsContainer: {
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    padding: 10,
  },
  requestItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  requestText: {
    fontSize: 14,
  },
  emptyStateContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#888",
  },
  h_line: {
    height: 1,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderStyle: Platform.OS === "ios" ? "solid" : "dashed",
    borderColor: COLORS.h_d_line,
    width: "100%",
    marginTop: 20,
    // Platform-specific border styles:
    // iOS: solid (dashed not supported)
    // Android: dashed
  },
  h_line2: {
    height: 1,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderStyle: Platform.OS === "ios" ? "solid" : "dashed",
    borderColor: COLORS.h_line2,
    width: "100%",
    // marginTop: 20,
    marginBottom: 10,
  },
  familySection: {
    marginTop: 20,
    paddingHorizontal: 16,
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingVertical: 15,
  },
  familyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  familyTitle: {
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.black,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.h_line2,
    paddingBottom: 8,
    width: "100%",
  },
  requestsSection: {
    marginTop: 10,
  },
  requestCard: {
    borderRadius: 12,
    width: 158, // Will be overridden dynamically
    marginRight: 8,
    // Ensure the card has a fixed height and doesn't expand
    height: "auto",
    minHeight: 200, // Set a minimum height to prevent collapse
    maxHeight: 300, // Increased max height for tablet compatibility
  },
  requestorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  avatarContainer: {
    width: 24, // Will be overridden dynamically
    height: 24, // Will be overridden dynamically
    borderRadius: 99,
    overflow: "hidden",
    marginRight: 6,
  },
  requestorAvatar: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  requestorName: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.black,
    flex: 1,
    lineHeight: 16,
  },
  bookImageRow: {
    marginBottom: 8, // Add bottom margin for better spacing
  },
  bookImage: {
    width: "100%",
    height: 126, // Will be overridden dynamically
    borderRadius: 8,
    resizeMode: "cover",
  },
  bookName: {
    fontSize: 15,
    fontFamily: typography.fontFamily.bold,
    color: "#333",
    flex: 1,
    lineHeight: 20,
  },
  actionButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
    paddingBottom: 8, // Add bottom padding for better spacing
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 4,
  },
  actionButton: {
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 32,
  },
  disabledButton: {
    opacity: 0.6, // ✅ Make disabled button semi-transparent
    elevation: 0, // ✅ Remove shadow for disabled state
    shadowOpacity: 0, // ✅ Remove shadow for disabled state
  },
  uploadButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
  },
  uploadButtonText: {
    color: COLORS.progressBar,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
    textAlign: "center",
  },
  requestsListContainer: {
    // Ensure the container only takes the height of its content
    flexGrow: 0,
    // Prevent the FlatList from expanding unnecessarily
    alignSelf: "flex-start",
  },
  mainSection: {
    marginTop: 30,
    marginBottom: 20, // Add bottom margin to ensure proper spacing
    // Ensure the section only takes the height of its content
    alignSelf: "flex-start",
    width: "100%",
  },
  mainSectionTitle: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    marginBottom: 10,
  },
  dottedLine: {
    height: 1,
    marginBottom: 16,
    borderStyle: "dotted",
    borderWidth: 1,
    borderColor: COLORS.h_line2,
  },
  familyGroup: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    // Ensure the group only takes the height of its content
    alignSelf: "flex-start",
    width: "100%",
  },
  familyAvatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
    marginRight: 10,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  familyAvatar: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  requestorGroup: {
    marginBottom: 15,
  },
  requestorGroupTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: "#333",
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  recipientRow: {
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  recipientText: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: "#333",
  },
  bottomSection: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.h_line2,
    zIndex: 10,
  },
  bottomText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.black,
    marginBottom: 10,
    textAlign: "center",
  },
  bookshelvesButton: {
    backgroundColor: COLORS.progressBar,
    height: 56,
    marginBottom: 16,
    borderRadius: 8,
    width: "80%", // Will be overridden dynamically
    alignItems: "center",
    justifyContent: "center",
  },
  bookshelvesButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  subscriptionStatusContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
  },
  subscriptionStatusText: {
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.black,
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.text2,
    paddingVertical: 8,
  },
  clearSearchButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.transparent,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  clearSearchText: {
    fontSize: 14,
    color: COLORS.gray,
    fontWeight: "bold",
  },
  searchResultsInfo: {
    backgroundColor: COLORS.lightGray,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchResultsText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.text2,
    marginBottom: 4,
  },
  searchResultsCount: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: COLORS.gray,
  },
  greenBirdIcon: {
    width: 56,
    height: 42,
    resizeMode: "contain",
  },
  greenBirdContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  greenBirdCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  greenBirdText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.black,
    textAlign: "center",
    lineHeight: 22,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.black,
  },
});
