import React, { useCallback, useEffect, useState } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import FamilyInfoModal from "./FamilyInfoModal";
import config from "../../../config.json";
import common from "../../../services/common";
import Strings from "../../../services/strings";
import coreService from "../../../services/coreService";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import SubscriptionExpiryModal from "../../RecordingStudio/components/SubscriptionExpiryModal";
import FreeRecordingLimitModal from "../../RecordingStudio/components/FreeRecordingLimitModal";
import PurchaseSubscriptionModal from "./PurchaseSubscriptionModal";
import GiftSubscriptionModal from "../../../components/GiftSubscriptionModal/GiftSubscriptionModal";
import _ from "lodash";

const FamilyChildrenList = ({
  familyName,
  childList,
  book,
  currFamilyId,
  familyId,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [childrenReadRequest, setChildrenReadRequest] = useState([]);
  const [incomingReadRequest, setIncomingReadRequest] = useState([]);
  const [outgoingReadRequest, setOutgoingReadRequest] = useState([]);
  const [similarBooksList, setSimilarBooksList] = useState([]);
  const [familySubscription, setFamilySubscription] = useState(null);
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
  const [userDetails, setUserDetails] = useState(null);
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          await Promise.all([
            fetchGetAllRequestOperations(),
            fetchSimilarBooksList(),
            fetchFamilySubscription(),
            fetchBooks(),
          ]);
        } catch (error) {
          console.log("Error fetching data:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    }, [])
  );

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
      // console.log("🚀 ~ fetchData ~ sortedBookList:", sortedBookList);
      setBooks(sortedBookList);
    }
  };

  const fetchFamilySubscription = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    setUserDetails(userDetails);
    const subs = await coreService.getFamilyTokensCountOnSubs(
      userData.token,
      userDetails.FamilyID
    );
    console.log("Subs tokens---------", subs.data[0]);
    setFamilySubscription(subs?.data[0]);
    await common.setAsyncVal(
      "FamilySubscription",
      subs?.data[0] ? subs.data[0] : "NO_SUBSCRIPTION"
    );
  };

  const fetchSimilarBooksList = async () => {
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
      const filteredBooks = res?.data?.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );
      // console.log("FILTERED BOOKS", filteredBooks);
      setSimilarBooksList(filteredBooks);
    }
    // const res = await coreService.getAllBooks();
    // const relatedBooks = res.filter(
    //   (obj) =>
    //     obj.BookID != book?.BookID &&
    //     (obj.Author == book?.Author ||
    //       obj.Category == book?.Category ||
    //       obj.Tags == book?.Tags)
    // );
    // console.log("RELATED BOOKS", relatedBooks)
    // const filteredBooks = res?.data?.filter((_b) =>
    //   relatedBooks.find((_r) => _r.BookID === _b.BookID)
    // );
    // setSimilarBooksList(filteredBooks);
    // console.log("SIMILAR BOOK LIST", filteredBooks)
  };

  const fetchGetAllRequestOperations = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const childrenMemberUserId = childList.map((_c) => _c.MemberUserID);
    const promises = childrenMemberUserId.map(async (_id) => {
      const RR_Data = {
        BookId: book.BookID,
        CreatedById: _id,
      };
      const res = await coreService.getSentRR(RR_Data, userData.token);
      // Explicitly return undefined if not found
      const found = res?.data?.find(
        (_i) => _i.CreatedForId === userDetails.UserID
      );
      return found ? found : undefined;
    });
    const results = await Promise.all(promises);
    const filteredResults = results.filter(Boolean); // Remove undefined
    setChildrenReadRequest(filteredResults);
    const _result = await coreService.getAllReadRequest(
      userDetails.UserID,
      userDetails.FamilyID,
      userData.token
    );
    setIncomingReadRequest(_result.data.INCOMINGREADREQUEST);
    setOutgoingReadRequest(_result.data.OUTGOINGREADREQUEST);
  };

  const checkTokenStatus = async (selectedFamily, request) => {
    console.log("selectedFamily------>", selectedFamily);
    // console.log("request------>", request);
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetailsData = await coreService.getLoggedInUserData(
      userData.token
    );
    const userDetails = userDetailsData.data[0];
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
    console.log("Valid tokens available, proceeding with request");
    return false; // Allow recording to proceed
  };

  const handleRequest = async (child, childRequest) => {
    console.log("child------>", child);
    console.log("childRequest------>", childRequest);
    const userData = await common.getAsyncVal("LoggedUser");
    const adminData = await coreService.getFamily(userData.token, familyId);
    const admin = adminData.data[0];
    const userDetail = await coreService.getLoggedInUserData(userData.token);
    const userDetails = userDetail.data[0];
    const res = await coreService.getFamily(userData.token, familyId);
    const selectedFamily = res.data[0];
    console.log("selectedFamily------>", selectedFamily);
    const res2 = await coreService.getSubscribedFamilyTokens(
      userData.token,
      familyId
    );
    const familyTokens = res2.data;
    const validTokens = familyTokens?.filter(
      (token) => token.RequestID === null
    );
    let childReadRequest = null;
    if (incomingReadRequest && incomingReadRequest?.length > 0) {
      childReadRequest = incomingReadRequest?.find(
        (request) => request?.RequestId === childRequest?.RequestID
      );
    }
    // console.log("incomingReadRequest------>", incomingReadRequest);
    // console.log("childReadRequest------>", childReadRequest);
    if (
      outgoingReadRequest &&
      outgoingReadRequest?.length > 0 &&
      childReadRequest === null
    ) {
      childReadRequest = outgoingReadRequest?.find(
        (request) => request?.RequestId === childRequest?.RequestID
      );
    }
    console.log("childReadRequest------>", childReadRequest);
    try {
      if (selectedFamily?.isSubscribed === true) {
        if (await checkSubscriptionExpiry(childReadRequest, selectedFamily)) {
          console.log("Subscription expired, showing appropriate modal");
          return; // Exit early, modal will be shown
        }
        console.log("Subscription is valid, proceeding with request");
      } else {
        if (childReadRequest && childReadRequest?.ReqStatus === "1") {
          if (await checkTokenStatus(selectedFamily, childReadRequest)) {
            console.log("Token status is not valid, showing appropriate modal");
            return; // Exit early, modal will be shown
          }
        }
      }

      if (!childRequest) {
        // No request exists, create a new one
        await makeReadRequest(userDetails, book, child, admin, userData);
      } else {
        // Handle existing request based on status
        if (childRequest.ReqStatus === "1") {
          if (
            selectedFamily?.SubScriptionID === null ||
            selectedFamily?.SubScriptionID === ""
          ) {
            const familyTokens = await coreService.getSubscribedFamilyTokens(
              userData.token,
              selectedFamily.FamilyID
            );
            const validTokens =
              familyTokens.data?.filter((token) => token.RequestID === null) ||
              [];
            console.log("validTokens------>", validTokens);

            if (validTokens.length > 0) {
              const TokenID = validTokens[0].TokenID;
              console.log("TokenID------>", TokenID, childRequest.RequestID);
              const response = await coreService.updateTokenStatus(
                userData.token,
                TokenID,
                1,
                "Using",
                childRequest?.RequestID
              );
              console.log("response------>", response);
              if (response.status === 200) {
                await updateRequestStatus(
                  userData.token,
                  childRequest?.RequestID,
                  "2",
                  "Accepted",
                  childReadRequest,
                  child
                );
              }
            } else {
              console.log("childReadRequest------>", childRequest);
              if (childRequest) {
                childRequest.family = selectedFamily;
                childRequest.FamilyID = selectedFamily.FamilyID;
                setCurrentRequest(childRequest);
              }
              //Call Purchase Subscription Modal
              setShowFreeRecordingLimitModal(true);
              return;
            }
          } else {
            await updateRequestStatus(
              userData.token,
              childRequest?.RequestID,
              "2",
              "Accepted",
              childReadRequest,
              child
            );
          }
        } else if (childRequest.ReqStatus === "2") {
          if (incomingReadRequest && incomingReadRequest?.length > 0) {
            childReadRequest = incomingReadRequest?.find(
              (request) => request?.RequestId === childRequest?.RequestID
            );
          }
          // console.log("incomingReadRequest------>", incomingReadRequest);
          // console.log("childReadRequest------>", childReadRequest);
          if (
            outgoingReadRequest &&
            outgoingReadRequest?.length > 0 &&
            childReadRequest === null
          ) {
            childReadRequest = outgoingReadRequest?.find(
              (request) => request?.RequestId === childRequest?.RequestID
            );
          }
          if(childReadRequest) {
            childReadRequest.REQUESTOR = child?.FullName?.trim();
          }
          console.log("childReadRequest---2------>", childReadRequest);

          if (childReadRequest && childReadRequest?.REQUESTOR) {
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: book.DemoPageID.split(",").map((element) => {
                return element.trim();
              }),
              childItem: child,
              recordFromName: childReadRequest?.REQUESTEE || "",
              recordToName: child?.FullName?.trim(),
              recFlag: true,
              mode: "Record",
              isPurchased: true,
              familyID: userDetails.FamilyID,
              reqItem: childReadRequest,
              bookshelfData: null, // You may want to fetch this if needed
              parentScreen: "Bookshelf",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: familyName,
              childList: childList.filter(
                (_c) => _c.MemberUserID !== child.MemberUserID
              ),
              currFamilyId: child.FamilyID,
              familyId: userDetails.FamilyID ,
              similarBooksList: similarBooksList,
            });
          } else {
            console.log("Request not found for child:", child.FullName);
            common.showAlertMsg(
              "Request Not Found",
              "The request for this child could not be found. Please try again or contact support if the issue persists.",
              "warning",
              4000
            );
          }
        } else if (
          childRequest.ReqStatus === "10" ||
          childRequest.ReqStatus === "7"
        ) {
          console.log("childReadRequest--7 || 10---->", childReadRequest);
          if (childReadRequest) {
            childReadRequest.REQUESTOR = child?.FullName?.trim();
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: book.DemoPageID.split(",").map((element) => {
                return element.trim();
              }),
              childItem: child,
              recordFromName: childReadRequest?.REQUESTEE || "",
              recordToName: child?.FullName?.trim(),
              recFlag: true,
              mode: "Record",
              isPurchased: true,
              familyID: userDetails.FamilyID,
              reqItem: childReadRequest,
              bookshelfData: null, // You may want to fetch this if needed
              parentScreen: "Bookshelf",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: familyName,
              childList: childList.filter(
                (_c) => _c.MemberUserID !== child.MemberUserID
              ),
              currFamilyId: child.FamilyID,
              familyId: userDetails.FamilyID,
              similarBooksList: similarBooksList,
            });
          } else {
            console.log("Request not found for child:", child.FullName);
            common.showAlertMsg(
              "Request Not Found",
              "The request for this child could not be found. Please try again or contact support if the issue persists.",
              "warning",
              4000
            );
          }
        }
        // For completed status (7), no action needed
      }
    } catch (error) {
      console.log("ERROR--   ", error);
    }
  };

  const checkSubscriptionExpiry = async (request, selectedFamily = null) => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");

    try {
      // Check if request exists
      if (!request) {
        console.log("🔍 No request provided - allowing to proceed");
        return false; // Allow proceeding if no request
      }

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
      if (book.FamilyID && userDetails?.FamilyID) {
        // Handle both array and comma-separated string formats
        let bookFamilyIDs = [];
        if (Array.isArray(book.FamilyID)) {
          bookFamilyIDs = book.FamilyID;
        } else if (typeof book.FamilyID === "string") {
          bookFamilyIDs = book.FamilyID.split(", ").map((id) => Number(id));
        }

        isFreeBook = bookFamilyIDs.includes(Number(userDetails.FamilyID));
        console.log(
          "🔍 Book FamilyIDs:",
          bookFamilyIDs,
          "User FamilyID:",
          userDetails.FamilyID,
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
            setCurrentRequest(request);
            setShowFreeRecordingLimitModal(true);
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

      if (!familySubscription) {
        console.log(
          "❌ No subscription data found - showing subscription expiry modal"
        );
        setCurrentRequest(request);
        setShowSubscriptionExpiryModal(true);
        return true; // Show modal for no subscription data
      }

      console.log("🔍 Subscription data:", familySubscription);

      // Parse expiry date - handle different possible formats
      // let expiryDate;
      // const expiryDateString = familySubscription?.ExpiryDate;

      // if (!expiryDateString) {
      //   console.log(
      //     "❌ No expiry date found - showing subscription expiry modal"
      //   );
      //   setCurrentRequest(request);
      //   setShowSubscriptionExpiryModal(true);
      //   return true; // Show modal for no expiry date
      // }

      // Parse the date string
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

      // Reset time to compare only dates
      // expiryDate.setHours(0, 0, 0, 0);
      // currentDate.setHours(0, 0, 0, 0);

      // Validate that the dates were parsed correctly
      // if (isNaN(expiryDate.getTime())) {
      //   console.error(
      //     "❌ Invalid expiry date format:",
      //     familySubscription.ExpiryDate
      //   );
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
      //   setCurrentRequest(request);
      //   setShowSubscriptionExpiryModal(true);
      //   return true; // Subscription is expired
      // }

      // console.log("✅ Subscription is valid - proceed normally");
      return false; // Subscription is not expired
    } catch (error) {
      console.error("❌ Error checking subscription expiry:", error);
      // On error, show modal to be safe
      setCurrentRequest(request);
      setShowSubscriptionExpiryModal(true);
      return true;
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
      (requestData.CreatedForID = userDetails.UserID), // requesteeId),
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
      (requestData.CreatedForEmail = userDetails.Email);
    await generateRequest(
      JSON.stringify(requestData),
      null,
      childData,
      userData
    );
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date;
  };

  const generateRequest = async (requestData, emailPairWL, child, userData) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        await coreService
          .generateRequest(reqData, emailPairWL, userData.token, false)
          .then(async (response) => {
            console.log("RESPONSE IN GENERATE REQUEST------>", response.data);
            common.showAlertMsg(
              "Add",
              Strings.bookShelves.requestMsg,
              "success",
              3000
            );
            const RR_Data = {
              BookId: book.BookID,
              CreatedById: child.MemberUserID,
            };
            await coreService.getSentRR(RR_Data, userData.token);
            await fetchGetAllRequestOperations();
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

  const updateRequestStatus = async (
    token,
    requestID,
    reqStatus,
    reqStatusText,
    childReadRequest,
    child
  ) => {
    try {
      if(childReadRequest) {
        childReadRequest.REQUESTOR = child?.FullName?.trim();
      }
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
          await fetchGetAllRequestOperations();
          if (childReadRequest && childReadRequest?.REQUESTOR) {
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: book.DemoPageID.split(",").map((element) => {
                return element.trim();
              }),
              childItem: child,
              recordFromName: childReadRequest?.REQUESTEE || "",
              recordToName: child?.FullName?.trim(),
              recFlag: true,
              mode: "Record",
              isPurchased: true,
              familyID: userDetails.FamilyID,
              reqItem: childReadRequest,
              bookshelfData: null, // You may want to fetch this if needed
              parentScreen: "Bookshelf",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: familyName,
              childList: childList.filter(
                (_c) => _c.MemberUserID !== child.MemberUserID
              ),
              currFamilyId: child.FamilyID,
              familyId: userDetails.FamilyID,
              similarBooksList: similarBooksList,
            });
          }
        }
      }
    } catch (error) {
      console.log("ERROR--   ", error);
    }
  };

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

  return (
    <>
      <FamilyInfoModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
      <View style={styles.wrapper}>
        <View style={styles.header}>
          <View style={styles.headerTitleWrapper}>
            <Text style={styles.familyTitle}>{familyName}</Text>
          </View>
          <TouchableOpacity
            style={styles.iconCircle}
            onPress={() => setModalVisible(true)}
          >
            <Image source={icons.info_icon3} style={styles.icon} />
          </TouchableOpacity>
        </View>
        {isLoading ? (
          <View style={styles.greenBirdContainer}>
            <View style={styles.greenBirdCircle}>
              <Image source={icons.green_bird} style={styles.greenBirdIcon} />
            </View>
          </View>
        ) : childList.length === 0 ? (
          <View style={styles.card2}>
            <Text style={styles.childName}>
              {familyName === "My Family"
                ? "Please add your child"
                : "There is no child added for the family"}
            </Text>
          </View>
        ) : (
          childList.map((child, idx) => {
            // Find the request for this child
            const childRequest = childrenReadRequest.find(
              (req) => req && req.CreatedById === child.MemberUserID
            );
            let btnColor = "#FF6CB5";
            let btnText = "Request";
            if (childRequest) {
              if (childRequest.ReqStatus === "1") {
                btnColor = COLORS.progressBar;
                btnText = "Record";
              } else if (childRequest.ReqStatus === "2") {
                btnColor = "#FF6CB5"; // Accepted
                btnText = "Resume";
              } else if (childRequest.ReqStatus === "10") {
                btnColor = "rgba(255, 71, 71, 1)";
                btnText = "Re-record";
              } else if (childRequest.ReqStatus === "7") {
                btnColor = "#ff4757"; // Red
                btnText = "Re-record";
              }
            }
            return (
              <View key={idx} style={styles.card}>
                <View style={styles.childImageWrapper}>
                  <Image
                    source={{ uri: userImagePath + child.AvatarID.trim() }}
                    style={styles.childImage}
                  />
                </View>
                <View style={styles.childInfoBox}>
                  <Text style={styles.childName}>{child.FullName}</Text>
                  <Text style={styles.childAge}>{child.UserAge || "N/A"} years</Text>
                </View>
                <View style={styles.requestBtnWrapper}>
                  <TouchableOpacity
                    style={[styles.requestBtn, { backgroundColor: btnColor }]}
                    onPress={() => handleRequest(child, childRequest)}
                  >
                    <Text
                      style={[
                        styles.requestBtnText,
                        (btnColor === COLORS.progressBar ||
                          btnColor === "#FF6CB5") && { color: COLORS.white },
                        btnColor === "red" && { color: COLORS.white },
                      ]}
                    >
                      {btnText}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>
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
    </>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 60,
    width: "100%",
  },
  header: {
    flexDirection: "row",
    marginBottom: 8,
    position: "relative",
  },
  headerTitleWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    width: 14,
    height: 14,
    resizeMode: "contain",
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    right: 0,
  },
  familyTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    textAlign: "center",
    marginBottom: 16,
    width: "70%",
    color: "#222",
  },
  card: {
    backgroundColor: COLORS.transparent,
    borderRadius: 16,
    marginBottom: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderStyle: "dashed",
  },
  card2: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 20,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderStyle: "dashed",
  },
  childImageWrapper: {
    width: 56,
    height: 56,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    alignSelf: "center",
    overflow: "hidden",
  },
  childImage: {
    width: 56,
    height: 56,
    resizeMode: "cover",
    overflow: "hidden",
  },
  childInfoBox: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 8,
    marginBottom: 8,
    minWidth: 180,
  },
  childName: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    textAlign: "center",
    color: COLORS.black,
  },
  childAge: {
    fontSize: 14,
    color: COLORS.modalTextDesc,
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.light,
    marginTop: 2,
  },
  requestBtnWrapper: {
    width: "100%",
  },
  requestBtn: {
    backgroundColor: "#FF6CB5",
    borderRadius: 12,
    marginTop: 8,
    justifyContent: "center",
    alignItems: "center",
    height: 56,
  },
  requestBtnText: {
    color: COLORS.white,
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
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
    minHeight: 200,
  },
  greenBirdCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default FamilyChildrenList;
