import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";
import React, { useCallback } from "react";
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

import config from "../../../config.json";
import common from "../../../services/common";
import ParentalGatewayChildsView from "../../../components/ParentalGatewayChildsView";
import uploadService from "../../../services/uploadService";
import coreService from "../../../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../../../constants";
import { em, hm, W, H } from "../../../constants/uivar";
import { isTablet } from "../../../utils/responsive";
import { showMessage } from "react-native-flash-message";
import Share from "react-native-share";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { zip, unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import { book_end } from "../../../constants/imagesUrls";
import { BlurView } from "@react-native-community/blur";
import { typography } from "../../../constants/theme/theme";
import SuccessModal from "../../../components/Child'sView/SuccessModal";
import MissingRecordingModal from "../../../components/Child'sView/MissingRecordingModal";
import FreeRecordingLimitModal from "../../RecordingStudio/components/FreeRecordingLimitModal";
import PurchaseSubscriptionModal from "./PurchaseSubscriptionModal";
import GiftSubscriptionModal from "../../../components/GiftSubscriptionModal/GiftSubscriptionModal";
import ParentalControlMathChallengeModal from "../../ParentalControlMathChallengeModal";

export default function BookViewUploadPage({
  bookItem,
  reqItem,
  bookPageList,
  OnRestart,
  childList,
  childItem,
  currFamilyId,
  familyId,
  onNext,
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
  const [shareToAll, setShareToAll] = useState(false);
  const [selectedChildren, setSelectedChildren] = useState([]);
  const [childRequests, setChildRequests] = useState([]);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [missingRecordingModalVisible, setMissingRecordingModalVisible] =
    useState(false);
  const [missingPages, setMissingPages] = useState([]);
  const [showRecordingLimitModal, setShowRecordingLimitModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [giftCode, setGiftCode] = useState("");
  const [familyTokens, setFamilyTokens] = useState([]);
  const [familyDetails, setFamilyDetails] = useState([]);
  const [userDetails, setUserDetails] = useState(null);

  console.log("BOOK------>", bookItem);
 
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchGetAllRequestOperations();
    fetchFamilyTokens();
    fetchFamilyDetails();
  }, []);

  const fetchFamilyDetails = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const res = await coreService.getFamily(userData.token, currFamilyId);
    const selectedFamily = res.data[0];
    console.log("selectedFamily------>", selectedFamily);
    setFamilyDetails(selectedFamily);
  };

  async function fetchData() {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setUserDetails(loggedUserData);
  }

  const fetchFamilyTokens = async () => {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    const familyTokens = await coreService.getSubscribedFamilyTokens(
      loggedUser.token,
      currFamilyId
    );
    // console.log("familyTokens--------->", familyTokens.data);
    setFamilyTokens(familyTokens.data);
  };

  const fetchGetAllRequestOperations = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    const _result = await coreService.getAllReadRequest(
      userDetails.UserID,
      userDetails.FamilyID,
      userData.token
    );

    // Combine incoming and outgoing requests into a single array
    const allRequests = [
      ...(_result.data.INCOMINGREADREQUEST || []),
      ...(_result.data.OUTGOINGREADREQUEST || []),
    ];

    // Filter to keep only unique requests based on RequestId
    const uniqueRequests = allRequests.filter(
      (request, index, self) =>
        index === self.findIndex((r) => r.RequestId === request.RequestId)
    );
    const currentBookRequests = uniqueRequests.filter(
      (request) => request.BookID === bookItem.BookID
    );
    const reqChildList = childList;
    const childIds = reqChildList.map((child) => child.MemberUserID);
    const childRequests = currentBookRequests.filter(
      (request) =>
        childIds.includes(request.CreatedByID) &&
        bookItem.BookID === request.BookID
    );
    const filteredChildRequests = childRequests.filter(
      (request) => request.CreatedForID === userDetails.UserID
    );
    console.log(
      "🚀 ~ fetchGetAllRequestOperations ~ filteredChildRequests:",
      filteredChildRequests.length
    );
    setChildRequests(filteredChildRequests);
  };

  // Function to check subscription limits for unsubscribed users
  const checkSubscriptionLimits = (flowType) => {
    // If user has subscription, no limits apply
    if (familyDetails.isSubscribed) {
      return true;
    }

    // Helper function to count children that need tokens
    const countChildrenNeedingTokens = (childrenToCheck) => {
      return childrenToCheck.reduce((count, child) => {
        const existingRequest = childRequests.find(
          (request) => request.CreatedByID === child.MemberUserID
        );

        // If no existing request OR existing request has ReqStatus = "1", child needs a token
        if (!existingRequest || existingRequest.ReqStatus === "1") {
          return count + 1;
        }

        return count;
      }, 0);
    };

    // For unsubscribed users, check limits based on flow type
    let remainingLimit = 0;
    let childrenNeedingTokens = 0;

    switch (flowType) {
      case "shareToAll":
        childrenNeedingTokens = countChildrenNeedingTokens(childList);
        remainingLimit = familyTokens.length - childrenNeedingTokens;
        break;
      case "selectedChildren":
        const selectedChildrenData = childList.filter((child) =>
          selectedChildren.includes(child.MemberUserID)
        );
        childrenNeedingTokens =
          countChildrenNeedingTokens(selectedChildrenData);
        remainingLimit = familyTokens.length - childrenNeedingTokens;
        break;
      case "default":
        remainingLimit = familyTokens.length; // -1 for current user only
        break;
      default:
        remainingLimit = familyTokens.length; // -1 for current user only
    }

    console.log(
      `Subscription limit check - Flow: ${flowType}, Children needing tokens: ${childrenNeedingTokens}, Family tokens: ${familyTokens.length}, Remaining: ${remainingLimit}`
    );

    if (remainingLimit < 0) {
      setShowRecordingLimitModal(true);
      return false;
    }

    return true;
  };

  const handleUpload = async () => {
    const [userDetails, userData] = await Promise.all([
      common.getAsyncVal("LoggedUserData"),
      common.getAsyncVal("LoggedUser"),
    ]);
    const adminData = await coreService.getFamily(userData.token, currFamilyId);
    const admin = adminData.data[0];
    try {
      if (reqItem) {
        // Ensure reqItem has REQUESTEE and REQUESTOR set before any upload operations
        // REQUESTEE = the person who will receive/listen to the recording (adult reader)
        // REQUESTOR = the person who requested the reading (the child)
        if (!reqItem.REQUESTOR) {
          reqItem.REQUESTOR = childItem?.FullName?.trim();
        }

        console.log("reqItem after setting REQUESTEE/REQUESTOR:", {
          BookName: reqItem.BookName,
          REQUESTEE: reqItem.REQUESTEE,
          REQUESTOR: reqItem.REQUESTOR,
        });

        // Validate reqItem has required properties for upload
        if (!reqItem.BookName || !reqItem.REQUESTEE || !reqItem.REQUESTOR) {
          console.error("Invalid reqItem - missing required properties:", {
            BookName: reqItem.BookName,
            REQUESTEE: reqItem.REQUESTEE,
            REQUESTOR: reqItem.REQUESTOR,
          });
          common.showAlertMsg(
            "Error",
            "Invalid recording data. Please try recording again.",
            "error",
            3000
          );
          return;
        }

        if (shareToAll) {
          // Flow for sharing to all children
          console.log("Sharing to all children", childList.length);

          if (childList.length === 0) {
            common.showAlertMsg(
              "Info",
              "No children available to share with.",
              "info",
              3000
            );
            return;
          }

          // Check subscription limits for shareToAll flow
          if (!checkSubscriptionLimits("shareToAll")) {
            return;
          }

          // First, copy the bundle to all children
          const copyResult = await uploadService.copyBundleParallel(
            reqItem,
            childList,
            bookPageList
          );

          console.log("Copy result:", copyResult);

          // Only proceed with uploads if copy was successful
          if (copyResult.successful > 0) {
            // Filter children that were successfully copied
            const successfullyCopiedChildren = childList.filter((child) => {
              const childResult = copyResult.details.find(
                (detail) =>
                  detail.child.MemberUserID === child.MemberUserID &&
                  detail.failed === 0
              );
              return childResult !== undefined;
            });

            console.log(
              `Proceeding with uploads for ${successfullyCopiedChildren.length} children`
            );

            // Process uploads sequentially - STOP on first failure
            // If any child fails, break immediately and show error - don't proceed to current user
            const uploadResults = [];
            let allChildrenSucceeded = true;
            let failedChild = null;
            let failureReason = null;

            // Filter out the current child from the list (they will be uploaded separately at the end)
            const otherChildren = successfullyCopiedChildren.filter(
              (child) => child.MemberUserID !== childItem?.MemberUserID
            );

            console.log(
              `Uploading to ${otherChildren.length} other children (excluding current child)`
            );

            for (let i = 0; i < otherChildren.length; i++) {
              const child = otherChildren[i];
              try {
                console.log(
                  `Uploading ${i + 1}/${otherChildren.length} for child:`,
                  child.MemberUserID,
                  child.FullName
                );

                const request = childRequests?.find(
                  (request) => request.CreatedByID === child.MemberUserID
                );

                if (request) {
                  console.log(
                    "Uploading existing request for child:",
                    child.MemberUserID
                  );
                  request.REQUESTOR = child?.FullName?.trim();
                  console.log("REQUEST------>", request);
                  if (!familyDetails.isSubscribed) {
                    if (request.ReqStatus === "1") {
                      const tokens =
                        await coreService.getSubscribedFamilyTokens(
                          userData.token,
                          currFamilyId
                        );
                      const familyTokens = tokens.data;
                      const validTokens = familyTokens.filter(
                        (token) => token.RequestID === null
                      );
                      console.log("validTokens------>", validTokens);
                      if (validTokens.length > 0) {
                        const TokenID = validTokens[0].TokenID;
                        console.log(
                          "TokenID------>",
                          TokenID,
                          request.RequestID
                        );
                        const response = await coreService.updateTokenStatus(
                          userData.token,
                          TokenID,
                          1,
                          "Using",
                          request.RequestID
                        );
                        console.log("response------>", response);
                      } else {
                        // FAIL - No valid tokens, break immediately
                        console.error(
                          `No valid tokens for child ${child.MemberUserID}, stopping upload process`
                        );
                        allChildrenSucceeded = false;
                        failedChild = child;
                        failureReason = "No valid tokens available";
                        common.showAlertMsg(
                          "Upload Error",
                          `Upload failed for ${
                            child.FullName || child.NickName
                          }: No valid tokens available`,
                          "danger",
                          5000
                        );
                        break; // Stop processing other children
                      }
                    }
                  }

                  const uploadResult = await uploadService.uploadBundle(
                    request,
                    bookPageList,
                    userData.token
                  );

                  if (
                    !uploadResult.success &&
                    uploadResult.missingPages?.length > 0
                  ) {
                    // FAIL - Missing recordings, break immediately
                    allChildrenSucceeded = false;
                    failedChild = child;
                    failureReason = "Missing recordings";
                    setMissingPages(uploadResult.missingPages);
                    setMissingRecordingModalVisible(true);
                    console.log(
                      `Upload failed for child ${child.FullName}: Missing recordings, stopping process`
                    );
                    break; // Stop processing other children
                  }

                  if (uploadResult.success) {
                    uploadResults.push({
                      child: child,
                      status: "fulfilled",
                      result: uploadResult,
                    });
                    console.log(`Upload succeeded for child ${child.FullName}`);
                  } else {
                    // FAIL - Upload failed, break immediately
                    allChildrenSucceeded = false;
                    failedChild = child;
                    failureReason = uploadResult.error || "Upload failed";
                    common.showAlertMsg(
                      "Upload Error",
                      `Upload failed for ${
                        child.FullName || child.NickName
                      }: ${failureReason}`,
                      "danger",
                      5000
                    );
                    console.log(
                      `Upload failed for child ${child.FullName}: ${failureReason}, stopping process`
                    );
                    break; // Stop processing other children
                  }
                } else {
                  console.log(
                    "Creating new request for child:",
                    child.MemberUserID
                  );
                  try {
                    const result = await makeReadRequest(
                      userDetails,
                      bookItem,
                      child,
                      admin,
                      userData,
                      null,
                      bookPageList
                    );
                    if (result && result.success) {
                      uploadResults.push({
                        child: child,
                        status: "fulfilled",
                        result: result,
                      });
                      console.log(
                        `New request created and uploaded for child ${child.FullName}`
                      );
                    } else {
                      // FAIL - Failed to create request, break immediately
                      allChildrenSucceeded = false;
                      failedChild = child;
                      failureReason = "Failed to create request";
                      common.showAlertMsg(
                        "Upload Error",
                        `Upload failed for ${
                          child.FullName || child.NickName
                        }: Failed to create request`,
                        "danger",
                        5000
                      );
                      console.log(
                        `Failed to create request for child ${child.FullName}, stopping process`
                      );
                      break; // Stop processing other children
                    }
                  } catch (requestError) {
                    // FAIL - Exception during request creation, break immediately
                    console.error(
                      `Failed to create request for child ${child.MemberUserID}:`,
                      requestError
                    );
                    allChildrenSucceeded = false;
                    failedChild = child;
                    failureReason =
                      requestError.message || "Request creation failed";
                    common.showAlertMsg(
                      "Upload Error",
                      `Upload failed for ${
                        child.FullName || child.NickName
                      }: ${failureReason}`,
                      "danger",
                      5000
                    );
                    break; // Stop processing other children
                  }
                }
              } catch (error) {
                // FAIL - Unexpected error, break immediately
                console.error(
                  `Upload failed for child ${child.MemberUserID}:`,
                  error
                );
                allChildrenSucceeded = false;
                failedChild = child;
                failureReason = error.message || "Unknown error";
                common.showAlertMsg(
                  "Upload Error",
                  `Upload failed for ${
                    child.FullName || child.NickName
                  }: ${failureReason}`,
                  "danger",
                  5000
                );
                break; // Stop processing other children
              }
            }

            console.log(
              `Upload results: ${uploadResults.length} successful out of ${otherChildren.length} children`
            );

            // Only proceed to current user upload if ALL other children succeeded
            if (allChildrenSucceeded) {
              console.log(
                "All other children uploads succeeded, proceeding to current user upload"
              );
              console.log(
                "UPLOAD FOR CURRENT USER ONLY : REQUEST------>",
                reqItem
              );

              const currentUserUploadResult = await uploadService.uploadBundle(
                reqItem,
                bookPageList,
                userData.token
              );
              console.log(
                "Upload result for current user (shareToAll):",
                currentUserUploadResult
              );

              if (currentUserUploadResult.success) {
                console.log(
                  "Current user upload successful, showing success modal (shareToAll)"
                );
                setSuccessModalVisible(true);
              } else if (
                currentUserUploadResult.missingPages &&
                currentUserUploadResult.missingPages.length > 0
              ) {
                setMissingPages(currentUserUploadResult.missingPages);
                setMissingRecordingModalVisible(true);
              } else if (currentUserUploadResult.error) {
                console.log(
                  "Upload error for current user (shareToAll):",
                  currentUserUploadResult.error
                );
                common.showAlertMsg(
                  "Upload Error",
                  currentUserUploadResult.error ||
                    "Upload failed for current user. Please try again.",
                  "danger",
                  5000
                );
              }
            } else {
              console.log(
                `Upload process stopped due to failure for child: ${
                  failedChild?.FullName || failedChild?.NickName
                }. Reason: ${failureReason}`
              );
              // Error already shown above, don't proceed to current user
            }
          } else {
            // No children were successfully copied
            console.log(
              "No children were successfully copied, stopping uploads"
            );
            common.showAlertMsg(
              "Error",
              "Failed to copy recordings to any children. Please check file permissions and try again.",
              "error",
              3000
            );
            return;
          }
        } else if (selectedChildren.length > 0) {
          // Flow for sharing to selected children
          console.log("Sharing to selected children:", selectedChildren);
          const selectedChildrenData = childList.filter((child) =>
            selectedChildren.includes(child.MemberUserID)
          );

          if (selectedChildrenData.length === 0) {
            common.showAlertMsg(
              "Info",
              "No valid children selected.",
              "info",
              3000
            );
            return;
          }

          // Check subscription limits for selectedChildren flow
          if (!checkSubscriptionLimits("selectedChildren")) {
            return;
          }

          // First, copy the bundle to selected children
          const copyResult = await uploadService.copyBundleParallel(
            reqItem,
            selectedChildrenData,
            bookPageList
          );

          console.log("Copy result:", copyResult);

          // Only proceed with uploads if copy was successful
          if (copyResult.successful > 0) {
            // Filter children that were successfully copied
            const successfullyCopiedChildren = selectedChildrenData.filter(
              (child) => {
                const childResult = copyResult.details.find(
                  (detail) =>
                    detail.child.MemberUserID === child.MemberUserID &&
                    detail.failed === 0
                );
                return childResult !== undefined;
              }
            );

            console.log(
              `Proceeding with uploads for ${successfullyCopiedChildren.length} selected children`
            );

            // Process uploads sequentially - STOP on first failure
            // If any child fails, break immediately and show error - don't proceed to current user
            const uploadResults = [];
            let allChildrenSucceeded = true;
            let failedChild = null;
            let failureReason = null;

            // Filter out the current child from the list (they will be uploaded separately at the end)
            const otherChildren = successfullyCopiedChildren.filter(
              (child) => child.MemberUserID !== childItem?.MemberUserID
            );

            console.log(
              `Uploading to ${otherChildren.length} selected children (excluding current child)`
            );

            for (let i = 0; i < otherChildren.length; i++) {
              const child = otherChildren[i];
              try {
                console.log(
                  `Uploading ${i + 1}/${
                    otherChildren.length
                  } for selected child:`,
                  child.MemberUserID,
                  child.FullName || child.NickName
                );

                const request = childRequests.find(
                  (request) => request.CreatedByID === child.MemberUserID
                );

                if (request) {
                  request.REQUESTOR = child?.FullName?.trim();
                  console.log("REQUEST------>", request);
                  if (!familyDetails.isSubscribed) {
                    if (request.ReqStatus === "1") {
                      const tokens =
                        await coreService.getSubscribedFamilyTokens(
                          userData.token,
                          currFamilyId
                        );
                      const familyTokens = tokens.data;
                      const validTokens = familyTokens.filter(
                        (token) => token.RequestID === null
                      );
                      if (validTokens.length > 0) {
                        const TokenID = validTokens[0].TokenID;
                        console.log(
                          "TokenID------>",
                          TokenID,
                          request.RequestID
                        );
                        const response = await coreService.updateTokenStatus(
                          userData.token,
                          TokenID,
                          1,
                          "Using",
                          request.RequestID
                        );
                        console.log("response------>", response);
                      } else {
                        // FAIL - No valid tokens, break immediately
                        console.error(
                          `No valid tokens for child ${child.MemberUserID}, stopping upload process`
                        );
                        allChildrenSucceeded = false;
                        failedChild = child;
                        failureReason = "No valid tokens available";
                        common.showAlertMsg(
                          "Upload Error",
                          `Upload failed for ${
                            child.FullName || child.NickName
                          }: No valid tokens available`,
                          "danger",
                          5000
                        );
                        break; // Stop processing other children
                      }
                    }
                  }

                  console.log(
                    "Uploading existing request for child:",
                    child.MemberUserID
                  );

                  const uploadResult = await uploadService.uploadBundle(
                    request,
                    bookPageList,
                    userData.token
                  );

                  if (
                    !uploadResult.success &&
                    uploadResult.missingPages?.length > 0
                  ) {
                    // FAIL - Missing recordings, break immediately
                    allChildrenSucceeded = false;
                    failedChild = child;
                    failureReason = "Missing recordings";
                    setMissingPages(uploadResult.missingPages);
                    setMissingRecordingModalVisible(true);
                    console.log(
                      `Upload failed for child ${child.FullName}: Missing recordings, stopping process`
                    );
                    break; // Stop processing other children
                  }

                  if (uploadResult.success) {
                    uploadResults.push({
                      child: child,
                      status: "fulfilled",
                      result: uploadResult,
                    });
                    console.log(`Upload succeeded for child ${child.FullName}`);
                  } else {
                    // FAIL - Upload failed, break immediately
                    allChildrenSucceeded = false;
                    failedChild = child;
                    failureReason = uploadResult.error || "Upload failed";
                    common.showAlertMsg(
                      "Upload Error",
                      `Upload failed for ${
                        child.FullName || child.NickName
                      }: ${failureReason}`,
                      "danger",
                      5000
                    );
                    console.log(
                      `Upload failed for child ${child.FullName}: ${failureReason}, stopping process`
                    );
                    break; // Stop processing other children
                  }
                } else {
                  console.log(
                    "Creating new request for child:",
                    child.MemberUserID
                  );
                  try {
                    const result = await makeReadRequest(
                      userDetails,
                      bookItem,
                      child,
                      admin,
                      userData,
                      null,
                      bookPageList
                    );
                    if (result && result.success) {
                      uploadResults.push({
                        child: child,
                        status: "fulfilled",
                        result: result,
                      });
                      console.log(
                        `New request created and uploaded for child ${child.FullName}`
                      );
                    } else {
                      // FAIL - Failed to create request, break immediately
                      allChildrenSucceeded = false;
                      failedChild = child;
                      failureReason = "Failed to create request";
                      common.showAlertMsg(
                        "Upload Error",
                        `Upload failed for ${
                          child.FullName || child.NickName
                        }: Failed to create request`,
                        "danger",
                        5000
                      );
                      console.log(
                        `Failed to create request for child ${child.FullName}, stopping process`
                      );
                      break; // Stop processing other children
                    }
                  } catch (requestError) {
                    // FAIL - Exception during request creation, break immediately
                    console.error(
                      `Failed to create request for child ${child.MemberUserID}:`,
                      requestError
                    );
                    allChildrenSucceeded = false;
                    failedChild = child;
                    failureReason =
                      requestError.message || "Request creation failed";
                    common.showAlertMsg(
                      "Upload Error",
                      `Upload failed for ${
                        child.FullName || child.NickName
                      }: ${failureReason}`,
                      "danger",
                      5000
                    );
                    break; // Stop processing other children
                  }
                }
              } catch (error) {
                // FAIL - Unexpected error, break immediately
                console.error(
                  `Selected upload failed for child ${child.MemberUserID}:`,
                  error
                );
                allChildrenSucceeded = false;
                failedChild = child;
                failureReason = error.message || "Unknown error";
                common.showAlertMsg(
                  "Upload Error",
                  `Upload failed for ${
                    child.FullName || child.NickName
                  }: ${failureReason}`,
                  "danger",
                  5000
                );
                break; // Stop processing other children
              }
            }

            console.log(
              `Upload results: ${uploadResults.length} successful out of ${otherChildren.length} selected children`
            );

            // Only proceed to current user upload if ALL selected children succeeded
            if (allChildrenSucceeded) {
              console.log(
                "All selected children uploads succeeded, proceeding to current user upload"
              );
              console.log(
                "UPLOAD FOR CURRENT USER ONLY : REQUEST------>",
                reqItem
              );

              const currentUserUploadResult = await uploadService.uploadBundle(
                reqItem,
                bookPageList,
                userData.token
              );
              console.log(
                "Upload result for current user (selectedChildren):",
                currentUserUploadResult
              );

              if (currentUserUploadResult.success) {
                console.log(
                  "Current user upload successful, showing success modal (selectedChildren)"
                );
                setSuccessModalVisible(true);
              } else if (
                currentUserUploadResult.missingPages &&
                currentUserUploadResult.missingPages.length > 0
              ) {
                setMissingPages(currentUserUploadResult.missingPages);
                setMissingRecordingModalVisible(true);
              } else if (currentUserUploadResult.error) {
                console.log(
                  "Upload error for current user (selectedChildren):",
                  currentUserUploadResult.error
                );
                common.showAlertMsg(
                  "Upload Error",
                  currentUserUploadResult.error ||
                    "Upload failed for current user. Please try again.",
                  "danger",
                  5000
                );
              }
            } else {
              console.log(
                `Upload process stopped due to failure for child: ${
                  failedChild?.FullName || failedChild?.NickName
                }. Reason: ${failureReason}`
              );
              // Error already shown above, don't proceed to current user
            }
          } else {
            // No children were successfully copied
            console.log(
              "No selected children were successfully copied, skipping uploads"
            );
            common.showAlertMsg(
              "Error",
              "Failed to copy recordings to any selected children. Please check file permissions and try again.",
              "error",
              3000
            );
          }
        } else {
          // Default flow - no sharing (upload for current user only)
          console.log("UPLOAD FOR CURRENT USER ONLY : REQUEST------>", reqItem);

          // Check subscription limits for default flow
          if (!checkSubscriptionLimits("default")) {
            return;
          }
          // reqItem.REQUESTOR = childItem?.FullName?.trim();
          // console.log("Upload for current user only------>", reqItem);

          const uploadResult = await uploadService.uploadBundle(
            reqItem,
            bookPageList,
            userData.token
          );
          console.log("Upload result received:", uploadResult);
          if (uploadResult.success) {
            console.log("Upload successful, showing success modal");
            setSuccessModalVisible(true);
          } else if (
            uploadResult.missingPages &&
            uploadResult.missingPages.length > 0
          ) {
            console.log("Missing pages detected:", uploadResult.missingPages);
            setMissingPages(uploadResult.missingPages);
            setMissingRecordingModalVisible(true);
          } else if (uploadResult.error) {
            console.log("Upload error:", uploadResult.error);
            common.showAlertMsg(
              "Upload Error",
              uploadResult.error || "Upload failed. Please try again.",
              "danger",
              5000
            );
          }
        }
      } else {
        console.log("INVALID REQUEST ITEM", reqItem);
        common.showAlertMsg(
          "Error",
          "Invalid request item. Please try again.",
          "error",
          3000
        );
        return;
      }
    } catch (error) {
      console.error("Upload process failed with exception:", error);
      common.showAlertMsg(
        "Error",
        "Upload failed. Please try again. " + (error.message || ""),
        "error",
        5000
      );
    }
  };

  const makeReadRequest = async (
    userDetails,
    bookItem,
    childData,
    adminData,
    userData,
    request,
    bookPageList
  ) => {
    let requestData = {};
    (requestData.Subject = "Please read " + bookItem.Name + " to me!"),
      (requestData.BookID = bookItem.BookID),
      (requestData.BookName = bookItem?.Name),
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

    const response = await generateRequest(
      JSON.stringify(requestData),
      null,
      childData,
      userData,
      request,
      bookPageList
    );

    console.log("the response is generated-------", response?.data);

    // Only upload if request generation was successful and we have a valid request object
    if (response?.data?.success) {
      if (!familyDetails.isSubscribed) {
        const tokens = await coreService.getSubscribedFamilyTokens(
          userData.token,
          currFamilyId
        );
        const familyTokens = tokens.data;
        const validTokens = familyTokens.filter(
          (token) => token.RequestID === null
        );
        if (validTokens.length > 0) {
          const TokenID = validTokens[0].TokenID;
          console.log("TokenID------>", TokenID, response.data.data.RequestID);
          const tokenResponse = await coreService.updateTokenStatus(
            userData.token,
            TokenID,
            1,
            "Using",
            response.data.data.RequestID
          );
          console.log("token update response------>", tokenResponse);
        } else {
          common.showAlertMsg(
            "Error",
            "No valid tokens available. Please subscribe to a subscription plan.",
            "error",
            3000
          );
          return;
        }
      }
      // Use the newly created request from the response
      const newRequest = response.data.data;
      console.log(
        "Uploading bundle for newly created request:",
        newRequest.RequestID
      );
      newRequest.REQUESTEE = response.data.data.CreatedForName;
      // newRequest.REQUESTOR = response.data.data.CreatedByName;
      newRequest.REQUESTOR = childData?.FullName?.trim();
      newRequest.RequestId = response.data.data.RequestID;
      console.log("newRequest------>", newRequest);
      const uploadResult = await uploadService.uploadBundle(
        newRequest,
        bookPageList,
        userData.token
      );
      if (!uploadResult.success && uploadResult.missingPages.length > 0) {
        setMissingPages(uploadResult.missingPages);
        setMissingRecordingModalVisible(true);
        throw new Error("Missing recordings detected");
      }
      return uploadResult;
    } else {
      console.log("Request generation failed or no data returned");
      console.log("Response data:", response?.data);
      throw new Error("Failed to create read request");
    }
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date;
  };

  const generateRequest = async (
    requestData,
    emailPairWL,
    child,
    userData,
    request,
    bookPageList
  ) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        const response = await coreService.generateRequest(
          reqData,
          emailPairWL,
          userData.token,
          false
        );
        return response;
      }
    } catch (error) {
      console.log("ERROR in generateRequest--   ", error);
      common.callWriteLog(error, "Error in generateRequest");
      throw error; // Re-throw to be caught by calling function
    }
  };

  function OnClickShare() {
    console.log("OnClickShare");
    common.shareMessage();
    setExitModalVisible(false);
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  function onSuccessModalClose() {
    console.log("Success modal closed");
    setSuccessModalVisible(false);
  }

  function onMissingRecordingModalClose() {
    console.log("Missing recording modal closed");
    setMissingRecordingModalVisible(false);
  }

  function onResumeRecording() {
    console.log("Resume recording clicked");
    setMissingRecordingModalVisible(false);
    if (refPlayer && refPlayer.current) {
      refPlayer.current.audioRecorderPlayer.stopPlayer();
    }
    OnRestart();
  }

  function onRecordingLimitModalCancel() {
    console.log("Recording limit modal cancelled");
    setShowRecordingLimitModal(false);
  }

  function onRecordingLimitModalSubscribe() {
    console.log("Recording limit modal subscribe clicked");
    setShowRecordingLimitModal(false);

    // Check if current family ID matches the family ID to determine purchase vs gift modal
    if (currFamilyId === familyId) {
      console.log("Showing purchase modal (same family)");
      setShowPurchaseModal(true);
    } else {
      console.log("Showing gift modal (different family)");
      setShowGiftModal(true);
    }
  }

  function toggleChildSelection(childId) {
    setSelectedChildren((prev) => {
      if (prev.includes(childId)) {
        return prev.filter((id) => id !== childId);
      } else {
        // If selecting an individual child, uncheck "Share to all"
        setShareToAll(false);
        return [...prev, childId];
      }
    });
  }

  // Subscription modal handlers
  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };

  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };

  const handleSetGiftCode = (code) => {
    setGiftCode(code);
  };

  function renderTopBar() {
    return (
      <View style={styles.topBarContainer}>
        <TouchableOpacity
          onPress={() => {
            // console.log("Share HMR App");
            setExitModalVisible(true);
            // common.shareMessage();
          }}
        >
          <Image source={icons.share} style={styles.shareIcon} />
        </TouchableOpacity>
      </View>
    );
  }
  function renderBody() {
    const deviceIsTablet = isTablet();
    const containerHeight = deviceIsTablet ? 600 : "100%"; // Fixed height for mobile and tablet

    return (
      <View
        style={[styles.bodyWrapper, { height: containerHeight }]}
        pointerEvents="box-none"
      >
        <View style={styles.contentContainer}>
          <BlurView
            style={styles.blur_bg}
            blurType={Platform.OS === "ios" ? "xlight" : "light"}
            blurAmount={3}
          />
          <ScrollView
            contentContainerStyle={[styles.scrollViewContent]}
            showsVerticalScrollIndicator={false}
            bounces={true}
            alwaysBounceVertical={false}
            keyboardShouldPersistTaps="handled"
            style={{ height: containerHeight }}
          >
            <View style={styles.imgButtonsContainer}>
              <Image
                source={
                  bookItem.ImagePath
                    ? {
                        uri:
                          appBookPath + bookItem.ImagePath + "/COVERFRONT.jpg",
                      }
                    : { uri: appBookPath + "defaultBook.jpg" }
                }
                resizeMode="cover"
                style={styles.bookImage}
              />

              {/* Title and Description */}
              <View style={styles.titleDescriptionContainer}>
                <Text style={styles.titleText}>Complete your recording</Text>
                <Text style={styles.descriptionText}>
                  You can save your recording by clicking "Upload" or if you
                  want to re-record anything you can click "resume".
                </Text>
              </View>

              {childList.length > 0 && (
                <>
                  <View style={styles.shareCheckboxContainer}>
                    <TouchableOpacity
                      style={styles.checkbox}
                      onPress={() => {
                        if (!shareToAll) {
                          setSelectedChildren([]);
                        }
                        setShareToAll(!shareToAll);
                      }}
                    >
                      {shareToAll && (
                        <View style={styles.checkboxInner}>
                          <Text style={styles.checkboxTick}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                    <Text style={styles.shareCheckboxText}>
                      Share to all children
                    </Text>
                  </View>
                  <Text style={styles.childSelectionText}>
                    Or you can select a specific child from here to share {childItem.FullName}'s "{bookItem.Name}" recording with.
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.childScrollContainer}
                    style={styles.childScrollView}
                  >
                    {childList &&
                      childList.map((child, index) => {
                        // Skip the current childItem
                        if (child.MemberUserID === childItem?.MemberUserID) {
                          return null;
                        }

                        return (
                          <View
                            key={child.MemberUserID || index}
                            style={[
                              styles.childSelectionItem,
                              selectedChildren.includes(child.MemberUserID) &&
                                styles.childSelectionItemSelected,
                            ]}
                          >
                            {/* Checkbox above image */}
                            <TouchableOpacity
                              style={[
                                styles.childCheckbox,
                                selectedChildren.includes(
                                  child.MemberUserID
                                ) && {
                                  backgroundColor: COLORS.progressBar,
                                },
                              ]}
                              onPress={() =>
                                toggleChildSelection(child.MemberUserID)
                              }
                            >
                              {selectedChildren.includes(
                                child.MemberUserID
                              ) && (
                                <View style={styles.childCheckboxInner}>
                                  <Text style={styles.childCheckboxTick}>
                                    ✓
                                  </Text>
                                </View>
                              )}
                            </TouchableOpacity>

                            {/* Child image */}
                            <Image
                              source={
                                child.AvatarID
                                  ? { uri: userImagePath + child.AvatarID }
                                  : icons.child3_icon
                              }
                              style={styles.childSelectionAvatar}
                              resizeMode="cover"
                            />

                            {/* Name in dashed box */}
                            <View style={styles.childNameContainer}>
                              <Text
                                style={styles.childSelectionName}
                                numberOfLines={2}
                                ellipsizeMode="tail"
                              >
                                {child.FullName || `Child ${index + 1}`}
                              </Text>
                            </View>
                          </View>
                        );
                      })}
                  </ScrollView>
                </>
              )}
            </View>
          </ScrollView>
        </View>

        {/* Floating Action Buttons */}
        <View style={styles.floatingButtonsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.resumeButton]}
            onPress={() => {
              console.log("Resume Clicked");
              if (refPlayer && refPlayer.current) {
                refPlayer.current.audioRecorderPlayer.stopPlayer();
              }
              OnRestart();
            }}
          >
            <Text style={styles.resumeButtonText}>Resume</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.uploadButton]}
            onPress={async () => {
              handleUpload();
            }}
          >
            <Text style={styles.uploadButtonText}>Upload</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mainBackground} pointerEvents="box-none">
      {/* <ImageBackground
        style={styles.imageBackground}
        source={book_end}
        resizeMode="cover"
      > */}
      <View style={styles.mainContainer} pointerEvents="box-none">
        <View style={styles.topBarWrapper}>{renderTopBar()}</View>

        <View style={styles.bodyCenterWrapper} pointerEvents="box-none">
          {renderBody()}
        </View>
      </View>
      {/* </ImageBackground> */}
      {exitModalVisible ? (
        userDetails?.UserTypeID === "3" ? (
          <ParentalControlMathChallengeModal
            isVisible={exitModalVisible}
            ModalClosed={OnExitModalClosed}
            onCorrectAnswer={OnClickShare}
            opeStatus={1}
          />
        ) : (
          <ParentalGatewayChildsView
            onCorrectPIN={OnClickShare}
            ModalClosed={OnExitModalClosed}
            isVisible={exitModalVisible}
            childDetails={childItem}
          />
        )
      ) : null}
      <SuccessModal
        isVisible={successModalVisible}
        onClose={onSuccessModalClose}
        onDone={onNext}
      />
      <MissingRecordingModal
        isVisible={missingRecordingModalVisible}
        onClose={onMissingRecordingModalClose}
        onResume={onResumeRecording}
        missingPages={missingPages}
      />
      <FreeRecordingLimitModal
        visible={showRecordingLimitModal}
        onCancel={onRecordingLimitModalCancel}
        onSubscribe={onRecordingLimitModalSubscribe}
        request={reqItem}
      />
      <PurchaseSubscriptionModal
        visible={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        book={bookItem}
        navigationScreen={"Bookshelves"}
        selectedSubscription={selectedSubscription}
        subscriptionData={subscriptionData}
        giftCode={giftCode}
        handleSetGiftCode={handleSetGiftCode}
        handleSetSubscriptionData={handleSetSubscriptionData}
        handleSetSelectedSubscription={handleSetSelectedSubscription}
      />
      <GiftSubscriptionModal
        visible={showGiftModal}
        onClose={() => setShowGiftModal(false)}
        book={bookItem}
        familyId={currFamilyId}
        navigationScreen={"Bookshelves"}
      />
    </View>
  );
}

const IS_TABLET = isTablet();

const styles = StyleSheet.create({
  // Main container styles
  mainBackground: {
    flex: 1,
    backgroundColor: "transparent",
  },
  imageBackground: {
    flex: 1,
    width: "100%",
  },
  mainContainer: {
    flex: 1,
    width: "100%",
    paddingTop: SIZES.radius,
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  topBarWrapper: {
    height: 60,
    paddingHorizontal: SIZES.padding,
    alignItems: "flex-end",
    justifyContent: "center",
    zIndex: 10,
  },
  bodyCenterWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // Body wrapper styles
  bodyWrapper: {
    width: "60%",
    alignSelf: "center",
    borderRadius: 12,
    overflow: "visible",
    position: "relative",
  },
  contentContainer: {
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
    // minHeight: 200, // Minimum height to ensure blur covers content
  },
  // Scrollable container styles
  scrollContainer: {
    flex: 1,
    width: "90%",
    alignSelf: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 20,
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  scrollViewContent: {
    flexGrow: 1,
    padding: 15,
    paddingBottom: 100, // Extra padding to prevent content being hidden behind floating buttons
  },

  // Top bar styles
  topBarContainer: {
    flex: 1,
    paddingHorizontal: SIZES.padding,
    alignItems: "flex-end",
  },
  shareIcon: {
    width: isTablet() ? 60 : 45,
    height: isTablet() ? 60 : 45,
    borderRadius: 99,
    marginRight: 10
  },

  // Image buttons container styles
  imgButtonsContainer: {
    alignItems: "center",
    alignSelf: "center",
    width: "100%",
    overflow: "hidden",
  },
  bookImage: {
    width: 80,
    height: 80,
    borderRadius: 99,
  },
  titleDescriptionContainer: {
    alignItems: "center",
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  actionButtonsContainer: {
    flexDirection: "row",
    marginTop: SIZES.padding,
    gap: 10,
  },

  // Floating buttons container
  floatingButtonsContainer: {
    position: "absolute",
    bottom: 26,
    left: 26,
    right: 26,
    flexDirection: "row",
    gap: 12,
    ...Platform.select({
      ios: { zIndex: 100 },
      android: { elevation: 100 },
    }),
  },

  // Action button styles
  actionButton: {
    flex: 1,
    height: 50,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        zIndex: 450,
      },
    }),
  },
  resumeButton: {
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    backgroundColor: COLORS.white,
  },
  uploadButton: {
    backgroundColor: COLORS.progressBar,
  },
  // Remove old circular button styles
  // actionButtonContent: {
  //   width: 120 * em,
  //   height: 120 * em,
  //   alignItems: "center",
  // },
  // actionButtonIcon: {
  //   marginTop: 12 * hm,
  //   marginBottom: 4 * hm,
  //   width: 80 * em,
  //   height: 80 * em,
  //   borderRadius: (80 * em) / 2,
  //   ...Platform.select({
  //     ios: { zIndex: 450 },
  //   }),
  // },
  // actionButtonText: {
  //   textAlign: "center",
  //   width: 120 * em,
  //   height: "auto",
  //   marginRight: 2 * em,
  //   fontWeight: "bold",
  //   ...Platform.select({
  //     ios: { zIndex: 450 },
  //   }),
  // },

  // Dummy content styles
  dummyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.black,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  dummyText: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: "left",
    lineHeight: 24,
    marginBottom: 15,
    paddingHorizontal: 10,
  },

  // Blur background
  blur_bg: {
    backgroundColor:
      Platform.OS === "ios"
        ? "rgba(8, 115, 151, 0.4)"
        : "rgba(215, 238, 255, 0.2)",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    pointerEvents: "none", // Allow touches to pass through
    overflow: "hidden",
  },

  // Title and description text styles
  titleText: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    textAlign: "center",
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 20,
  },

  // Share to all children checkbox styles
  shareCheckboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 0,
  },
  checkbox: {
    width: IS_TABLET ? 28 : 22,
    height: IS_TABLET ? 28 : 22,
    borderRadius: 5,
    borderWidth: 3,
    borderColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8 * em,
  },
  checkboxInner: {
    width: IS_TABLET ? 28 : 22,
    height: IS_TABLET ? 28 : 22,
    backgroundColor: COLORS.progressBar,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxTick: {
    fontSize: 14,
    color: COLORS.white,
  },
  shareCheckboxText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.text,
    textAlign: "left",
  },

  // Child selection text styles
  childSelectionText: {
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
    textAlign: "left",
    marginBottom: 10,
    paddingHorizontal: 0,
  },

  // Child selection item styles - responsive for mobile/tablet
  childSelectionItem: {
    width: IS_TABLET ? 140 : 100,
    minHeight: IS_TABLET ? 140 : 110, // Use minHeight to accommodate 2-line names
    borderRadius: IS_TABLET ? 12 : 10,
    backgroundColor: COLORS.transparent,
    justifyContent: "flex-start",
    alignItems: "center",
    marginRight: IS_TABLET ? 14 : 10,
    padding: IS_TABLET ? 12 : 8,
    paddingTop: IS_TABLET ? 10 : 8,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderStyle: "dashed",
  },
  childSelectionItemSelected: {
    borderColor: COLORS.progressBar,
    borderStyle: "solid",
  },
  childSelectionAvatar: {
    width: IS_TABLET ? 36 : 24,
    height: IS_TABLET ? 36 : 24,
    borderRadius: 99,
    alignSelf: "center",
  },
  childSelectionName: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
    textAlign: "center",
    marginTop: IS_TABLET ? 6 : 4,
    lineHeight: IS_TABLET ? 18 : 16, // Proper line height for 2-line text
    width: "100%", // Ensure text wraps within container
  },

  // Child scroll styles - responsive
  childScrollView: {
    marginTop: IS_TABLET ? 14 : 10,
    marginBottom: IS_TABLET ? 14 : 10,
    maxHeight: IS_TABLET ? 160 : 130, // Constrain height for proper scrolling
  },
  childScrollContainer: {
    paddingHorizontal: 0,
    alignItems: "flex-start", // Align to top for consistent layout with varying heights
  },

  // Child checkbox styles - responsive
  childCheckbox: {
    width: IS_TABLET ? 28 : 22,
    height: IS_TABLET ? 28 : 22,
    borderRadius: IS_TABLET ? 6 : 5,
    borderWidth: IS_TABLET ? 3 : 3,
    borderColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: IS_TABLET ? 10 : 8,
    zIndex: 1,
  },
  childCheckboxInner: {
    width: IS_TABLET ? 28 : 22,
    height: IS_TABLET ? 28 : 22,
    backgroundColor: COLORS.progressBar,
    borderRadius: IS_TABLET ? 5 : 4,
    justifyContent: "center",
    alignItems: "center",
  },
  childCheckboxTick: {
    fontSize: IS_TABLET ? 18 : 14,
    color: COLORS.white,
  },

  // Child name container styles - allow text to wrap
  childNameContainer: {
    flex: 1,
    justifyContent: "flex-start",
    width: "100%",
  },

  // Resume/Upload button text styles
  resumeButtonText: {
    textAlign: "center",
    fontWeight: "bold",
    color: COLORS.progressBar,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    ...Platform.select({
      ios: { zIndex: 450 },
    }),
  },
  uploadButtonText: {
    textAlign: "center",
    fontWeight: "bold",
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    ...Platform.select({
      ios: { zIndex: 450 },
    }),
  },
});
