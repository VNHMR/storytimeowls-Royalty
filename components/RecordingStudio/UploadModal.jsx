import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
} from "react-native";
import { COLORS, icons } from "../../constants";
import { em, hm } from "../../constants/uivar";
import { typography } from "../../constants/theme/theme";
import { Image as RNImage } from "react-native-elements";
import uploadService from "../../services/uploadService";
import coreService from "../../services/coreService";
import common from "../../services/common";
import config from "../../config.json";
import SuccessModal from "../Child'sView/SuccessModal";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import RNFS from "react-native-fs";
import { unzip } from "react-native-zip-archive";
import {
  showGlobalLoader,
  hideGlobalLoader,
} from "../../components/GlobalLoader";

export default function UploadModal({
  isVisible,
  onClose,
  onResume,
  request,
  bookPageList,
  childList = [],
  userDetails,
  childData,
  adminData,
  userData,
  onUploadSuccess,
  book,
  setShowRecordingLimitModal,
  selectedFamily,
}) {
  const [shareToAll, setShareToAll] = useState(false);
  const [selectedChildren, setSelectedChildren] = useState([]);
  const [childRequests, setChildRequests] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [familyTokens, setFamilyTokens] = useState([]);

  const navigation = useNavigation();

  useEffect(() => {
    if (isVisible && request) {
      fetchChildRequests();
    }
  }, [isVisible, request]);

  useFocusEffect(
    useCallback(() => {
      fetchFamilyTokens();
    }, [selectedFamily])
  );

  const fetchFamilyTokens = async () => {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    const familyTokens = await coreService.getSubscribedFamilyTokens(
      loggedUser.token,
      selectedFamily.FamilyID
    );
    // console.log("familyTokens--------->", familyTokens.data);
    setFamilyTokens(familyTokens.data);
  };

  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";

  const fetchChildRequests = async () => {
    try {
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
        (req, index, self) =>
          index === self.findIndex((r) => r.RequestId === req.RequestId)
      );

      const currentBookRequests = uniqueRequests.filter(
        (req) => req.BookID === request.BookID
      );

      const childIds = childList.map((child) => child.MemberUserID);
      const childRequests = currentBookRequests.filter(
        (req) =>
          childIds.includes(req.CreatedByID) && request.BookID === req.BookID
      );

      const filteredChildRequests = childRequests.filter(
        (req) => req.CreatedForID === userDetails.UserID
      );

      setChildRequests(filteredChildRequests);
    } catch (error) {
      console.error("Error fetching child requests:", error);
    }
  };

  const handleUpload = async () => {
    try {
      setIsUploading(true);
      const [userDetails, admin, userData] = await Promise.all([
        common.getAsyncVal("LoggedUserData"),
        common.getAsyncVal("FamilyAdminData"),
        common.getAsyncVal("LoggedUser"),
      ]);
      console.log("uploadBundle Clicked");

      if (request) {
        if (!request.REQUESTOR) {
          request.REQUESTOR = childData?.FullName?.trim();
        }

        console.log("request after setting REQUESTEE/REQUESTOR:", {
          BookName: request.BookName,
          REQUESTEE: request.REQUESTEE,
          REQUESTOR: request.REQUESTOR,
        });

        // Validate reqItem has required properties for upload
        if (!request.BookName || !request.REQUESTEE || !request.REQUESTOR) {
          console.error("Invalid reqItem - missing required properties:", {
            BookName: request.BookName,
            REQUESTEE: request.REQUESTEE,
            REQUESTOR: request.REQUESTOR,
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
            request,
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
              (child) => child.MemberUserID !== childData?.MemberUserID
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

                const childRequest = childRequests.find(
                  (req) => req.CreatedByID === child.MemberUserID
                );

                if (childRequest) {
                  console.log(
                    "Uploading existing request for child:",
                    child.MemberUserID
                  );
                  childRequest.REQUESTOR = child?.FullName?.trim();
                  console.log("REQUEST------>", childRequest);

                  if (!selectedFamily.isSubscribed) {
                    if (childRequest.ReqStatus === "1") {
                      const tokens =
                        await coreService.getSubscribedFamilyTokens(
                          userData.token,
                          selectedFamily.FamilyID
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
                          childRequest.RequestID
                        );
                        const response = await coreService.updateTokenStatus(
                          userData.token,
                          TokenID,
                          1,
                          "Using",
                          childRequest.RequestID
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
                    childRequest,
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
                    onResume && onResume(uploadResult.missingPages);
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
                      book,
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
                request
              );

              const currentUserUploadResult = await uploadService.uploadBundle(
                request,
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
                setShowSuccessModal(true);
              } else if (
                currentUserUploadResult.missingPages &&
                currentUserUploadResult.missingPages.length > 0
              ) {
                onResume && onResume(currentUserUploadResult.missingPages);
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
            request,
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
            const uploadResults = [];
            let allChildrenSucceeded = true;
            let failedChild = null;
            let failureReason = null;

            // Filter out the current child from the list (they will be uploaded separately at the end)
            const otherChildren = successfullyCopiedChildren.filter(
              (child) => child.MemberUserID !== childData?.MemberUserID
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

                const childRequest = childRequests.find(
                  (req) => req.CreatedByID === child.MemberUserID
                );

                if (childRequest) {
                  childRequest.REQUESTOR = child?.FullName?.trim();
                  console.log("REQUEST------>", childRequest);

                  if (!selectedFamily.isSubscribed) {
                    if (childRequest.ReqStatus === "1") {
                      const tokens =
                        await coreService.getSubscribedFamilyTokens(
                          userData.token,
                          selectedFamily.FamilyID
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
                          childRequest.RequestID
                        );
                        const response = await coreService.updateTokenStatus(
                          userData.token,
                          TokenID,
                          1,
                          "Using",
                          childRequest.RequestID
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
                    childRequest,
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
                    onResume && onResume(uploadResult.missingPages);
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
                      book,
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
                request
              );

              const currentUserUploadResult = await uploadService.uploadBundle(
                request,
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
                setShowSuccessModal(true);
              } else if (
                currentUserUploadResult.missingPages &&
                currentUserUploadResult.missingPages.length > 0
              ) {
                onResume && onResume(currentUserUploadResult.missingPages);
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
              "No selected children were successfully copied, stopping uploads"
            );
            common.showAlertMsg(
              "Error",
              "Failed to copy recordings to any selected children. Please check file permissions and try again.",
              "error",
              3000
            );
            return;
          }
        } else {
          // Default flow - no sharing (upload for current user only)
          console.log("Upload for current user only", request);

          // Check subscription limits for default flow
          if (!checkSubscriptionLimits("default")) {
            return;
          }

          const uploadResult = await uploadService.uploadBundle(
            request,
            bookPageList,
            userData.token
          );
          if (uploadResult.success) {
            setShowSuccessModal(true);
          } else if (
            uploadResult.missingPages &&
            uploadResult.missingPages.length > 0
          ) {
            onResume && onResume(uploadResult.missingPages);
          } else if (uploadResult.error) {
            common.showAlertMsg(
              "Upload Error",
              uploadResult.error || "Upload failed. Please try again.",
              "danger",
              5000
            );
          }
        }
      }
    } catch (error) {
      console.error("Upload process failed:", error);
      common.showAlertMsg(
        "Error",
        "Upload failed. Please try again.",
        "error",
        3000
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Function to check subscription limits for unsubscribed users
  const checkSubscriptionLimits = (flowType) => {
    // If user has subscription, no limits apply
    if (selectedFamily.isSubscribed) {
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

  const handleResume = async () => {
    try {
      if (!book || !book.BookID) {
        common.showAlertMsg(
          "Error",
          "Book information is missing. Please try again.",
          "error",
          3000
        );
        return;
      }

      // Check if book is downloaded
      const isBookDownloaded = await checkBookDownloaded();

      if (!isBookDownloaded) {
        // Book is not downloaded, download it first
        console.log("Book not downloaded, starting download...");
        showGlobalLoader({ width: 200, fps: 18 });

        try {
          await downloadBookContent();
          hideGlobalLoader();
          console.log("Book download completed successfully");
        } catch (downloadError) {
          hideGlobalLoader();
          console.error("Error downloading book:", downloadError);
          common.showAlertMsg(
            "Error",
            "Failed to download book. Please check your internet connection and try again.",
            "error",
            3000
          );
          return;
        }
      } else {
        console.log("Book already downloaded, proceeding to navigation");
      }

      // Verify book is downloaded before navigation
      const bookExists = await checkBookDownloaded();
      if (!bookExists) {
        common.showAlertMsg(
          "Error",
          "Book download verification failed. Please try again.",
          "error",
          3000
        );
        return;
      }

      // Fetch similar books for navigation
      const res = await coreService.getAllBooks();
      const relatedBooks = res.filter(
        (obj) =>
          obj.BookID != book?.BookID &&
          (obj.Author == book?.Author ||
            obj.Category == book?.Category ||
            obj.Tags == book?.Tags)
      );
      const filteredBooks = res?.data?.filter((_b) =>
        relatedBooks.find((_r) => _r.BookID === _b.BookID)
      );

      // Navigate to BookView
      navigation.navigate("BookView", {
        bookItem: book,
        bookPages: book.DemoPageID.split(",").map((element) => {
          return element.trim();
        }),
        childItem: childData,
        recordFromName: request?.REQUESTEE,
        recordToName: request?.REQUESTOR?.trim(),
        recFlag: true,
        mode: "Record",
        isPurchased: true,
        familyID: userDetails.FamilyID,
        reqItem: request,
        bookshelfData: null,
        parentScreen: "Bookshelf",
        showDemoOnly: false,
        defRecAvatar: null,
        familyName: selectedFamily.FamilyName,
        childList: childList,
        currFamilyId: selectedFamily.FamilyID,
        familyId: userDetails.FamilyID,
        similarBooksList: filteredBooks,
      });
    } catch (error) {
      console.error("Error in handleResume:", error);
      hideGlobalLoader();
      common.showAlertMsg(
        "Error",
        "An unexpected error occurred. Please try again.",
        "error",
        3000
      );
    } finally {
      onClose();
    }
  };

  // Function to check if book is downloaded
  const checkBookDownloaded = async () => {
    try {
      if (!book || !book.ImagePath || !book.Name) {
        console.log("Book information incomplete for download check");
        return false;
      }

      const deviceResln = await common.getAsyncVal("RESOLUTION");
      const bookPath =
        appBookPath + book.ImagePath + "/" + book.Name + "/" + deviceResln;

      console.log("Checking book path:", bookPath);
      const exists = await RNFS.exists(bookPath);

      if (exists) {
        // Check if directory has enough files (pages)
        const files = await RNFS.readDir(bookPath + "/");
        if (files.length > 8) {
          console.log("Book is downloaded and has sufficient pages");
          return true;
        } else {
          console.log("Book directory exists but has insufficient pages");
          return false;
        }
      }

      console.log("Book is not downloaded");
      return false;
    } catch (error) {
      console.error("Error checking book download status:", error);
      return false;
    }
  };

  // Function to download book content
  const downloadBookContent = async () => {
    try {
      if (!book || !book.ImagePath || !book.Name) {
        throw new Error("Book information is incomplete");
      }

      const deviceResln = await common.getAsyncVal("RESOLUTION");
      const loggedUser = await common.getAsyncVal("LoggedUser");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");

      let bookDir = config.BookPhotos + book.ImagePath + "/" + book.Name + "/";
      let bookLocalPath =
        RNBackgroundDownloader.directories.documents + bookDir + deviceResln;

      var bundleURL = config.rapidServerPath;
      bundleURL +=
        loggedUser && loggedUser.token
          ? config.GetAllPages
          : config.GetPreviewPages;

      bundleURL +=
        bookDir.split(" ").join("%20").split("'").join("%27") + deviceResln;

      if (loggedUser && loggedUser.token) {
        bundleURL = bundleURL.split("all//").join("all/");
      } else {
        bundleURL = bundleURL.split("preview//").join("preview/");
      }

      console.log("Book download URL:", bundleURL);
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
            // Progress tracking can be added here if needed
          })
          .done(() => {
            console.log("Book content download completed!");
            unzip(bookLocalPath + ".zip", bookLocalPath, "UTF-8")
              .then((path) => {
                console.log(`Book content unzipped at ${path}`);
                RNFS.unlink(bookLocalPath + ".zip")
                  .then(() => {
                    console.log("Zip file deleted successfully");
                    resolve();
                  })
                  .catch((error) => {
                    console.error("Error deleting zip file:", error);
                    // Still resolve as unzip was successful
                    resolve();
                  });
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

  const makeReadRequest = async (
    userDetails,
    bookItem,
    childData,
    adminData,
    userData,
    request,
    bookPageList
  ) => {
    // Validate book object
    if (!bookItem || !bookItem.BookID) {
      throw new Error("Invalid book object: BookID is missing");
    }

    if (!bookItem?.Name) {
      console.warn("BookName is missing for book:", bookItem);
    }

    let requestData = {};
    (requestData.Subject =
      "Please read " + (bookItem.Name || "this book") + " to me!"),
      (requestData.BookID = bookItem?.BookID),
      (requestData.BookName = bookItem?.Name),
      (requestData.CreatedByID = childData.MemberUserID),
      (requestData.CreatedByName = childData.FullName.trim()),
      (requestData.CreatedForID = userDetails.UserID),
      (requestData.CreatedForName = userDetails.FullName.trim()),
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
      (requestData.CreatedForEmail = userDetails.Email);

    console.log("requestData------>", requestData);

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
    if (response && response.data && response.data.success) {
      // Use the newly created request from the response
      const newRequest = response.data.data;
      console.log(
        "Uploading bundle for newly created request:",
        newRequest.RequestID
      );
      newRequest.REQUESTEE = response.data.data.CreatedForName;
      newRequest.REQUESTOR = response.data.data.CreatedByName;
      newRequest.RequestId = response.data.data.RequestID;
      const uploadResult = await uploadService.uploadBundle(
        newRequest,
        bookPageList,
        userData.token
      );
      if (!uploadResult.success && uploadResult.missingPages.length > 0) {
        throw new Error("Missing recordings detected");
      }
      return uploadResult;
    } else {
      const errorMessage =
        response?.data?.error ||
        "Request generation failed or no data returned";
      console.log("Request generation failed:", errorMessage);
      throw new Error(`Failed to create read request: ${errorMessage}`);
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
      // Return a default error response if BookID is missing
      return { data: { success: false, error: "BookID is missing" } };
    } catch (error) {
      console.log("ERROR--   ", error);
      common.callWriteLog(error, "Error in generateRequest");
      // Return a default error response instead of undefined
      return {
        data: {
          success: false,
          error: error.message || "Request generation failed",
        },
      };
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    onUploadSuccess && onUploadSuccess();
    onClose();
  };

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

  // Don't render anything if not visible
  if (!isVisible) {
    return null;
  }

  return (
    <View style={styles.customModalOverlay}>
      <TouchableOpacity
        style={styles.overlayTouchable}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.overlayContent} />
      </TouchableOpacity>

      <View style={styles.customModalContainer}>
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          {book && (
            <View style={styles.bookImageContainer}>
              <Image
                source={
                  book?.ImagePath
                    ? {
                        uri: appBookPath + book.ImagePath + "/COVERFRONT.jpg",
                      }
                    : { uri: appBookPath + "defaultBook.jpg" }
                }
                style={styles.bookImage}
                resizeMode="cover"
              />
            </View>
          )}

          <View style={styles.header}>
            <Text style={styles.titleText}>Upload your recording</Text>
          </View>

          <View>
            <Text style={styles.descriptionText}>
              You can save your recording by clicking "Upload" or if you want to
              re-record anything you can click "resume".
            </Text>
          </View>

          <View style={styles.shareCheckboxContainer}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => {
                if (!shareToAll) {
                  // If checking "Share to all", uncheck all individual children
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
            <Text style={styles.shareCheckboxText}>Share to all children</Text>
          </View>

          <Text style={styles.childSelectionText}>
            Or you can select a specific child from here.
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.childScrollContainer}
            style={styles.childScrollView}
          >
            {childList &&
              childList.map((child, index) => {
                return (
                  <View
                    key={child.MemberUserID || index}
                    style={[
                      styles.childSelectionItem,
                      selectedChildren.includes(child.MemberUserID) &&
                        styles.childSelectionItemSelected,
                    ]}
                  >
                    <TouchableOpacity
                      style={[
                        styles.childCheckbox,
                        selectedChildren.includes(child.MemberUserID) && {
                          backgroundColor: COLORS.progressBar,
                        },
                      ]}
                      onPress={() => toggleChildSelection(child.MemberUserID)}
                    >
                      {selectedChildren.includes(child.MemberUserID) && (
                        <View style={styles.childCheckboxInner}>
                          <Text style={styles.childCheckboxTick}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <Image
                      source={
                        child.AvatarID
                          ? {
                              uri: `${config.rapidServerPath}${config.UserImagePath}${child.AvatarID}`,
                            }
                          : icons.child3_icon
                      }
                      style={styles.childSelectionAvatar}
                      resizeMode="cover"
                    />

                    <View style={styles.childNameContainer}>
                      <Text style={styles.childSelectionName}>
                        {child.FullName || `Child ${index + 1}`}
                      </Text>
                    </View>
                  </View>
                );
              })}
          </ScrollView>

          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => {
                handleResume();
              }}
              disabled={isUploading}
            >
              <Text style={styles.cancelButtonText}>Resume</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.uploadButton,
                isUploading && styles.uploadButtonDisabled,
              ]}
              onPress={handleUpload}
              disabled={isUploading}
            >
              <Text style={styles.uploadButtonText}>
                {isUploading ? "Uploading..." : "Upload"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {showSuccessModal && (
        <SuccessModal
          isVisible={showSuccessModal}
          onClose={handleSuccessModalClose}
          onDone={handleSuccessModalClose}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  customModalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    elevation: 9999,
  },
  overlayTouchable: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flex: 1,
  },
  overlayContent: {
    flex: 1,
  },
  customModalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    width: "90%",
    height: "75%",
    zIndex: 10000,
  },
  scrollViewContent: {
    padding: 24,
  },
  bookImageContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  bookImage: {
    width: 64,
    height: 64,
    borderRadius: 99,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  titleText: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
  },
  descriptionText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.edit,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 10,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 16,
    color: COLORS.black,
    fontWeight: "bold",
  },
  shareCheckboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    marginTop: 5,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 5,
    borderWidth: 2 * em,
    borderColor: COLORS.progressBar,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8 * em,
  },
  checkboxInner: {
    width: 16,
    height: 16,
    backgroundColor: COLORS.progressBar,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxTick: {
    fontSize: 12,
    color: COLORS.white,
  },
  shareCheckboxText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.text,
  },
  childSelectionText: {
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
    marginBottom: 10,
    textAlign: "center",
  },
  childScrollView: {
    marginBottom: 20,
  },
  childScrollContainer: {
    paddingHorizontal: 0,
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 1,
  },
  childSelectionItem: {
    width: 100,
    height: 80,
    borderRadius: 10,
    backgroundColor: COLORS.transparent,
    marginRight: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderStyle: "dashed",
  },
  childSelectionItemSelected: {
    borderColor: COLORS.progressBar,
    borderStyle: "solid",
  },
  childCheckbox: {
    width: 16,
    height: 16,
    borderRadius: 5,
    borderWidth: 2 * em,
    borderColor: COLORS.progressBar,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 8,
  },
  childCheckboxInner: {
    width: 16 * em,
    height: 16 * em,
    backgroundColor: COLORS.progressBar,
    borderRadius: 4 * em,
    justifyContent: "center",
    alignItems: "center",
  },
  childCheckboxTick: {
    fontSize: 14,
    color: COLORS.white,
  },
  childSelectionAvatar: {
    width: 24,
    height: 24,
    borderRadius: 99,
    alignSelf: "center",
  },
  childSelectionName: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text,
    textAlign: "center",
    marginTop: 4 * hm,
  },
  childNameContainer: {},
  actionButtonsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    backgroundColor: COLORS.white,
  },
  cancelButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.progressBar,
    textAlign: "center",
  },
  uploadButton: {
    backgroundColor: COLORS.progressBar,
  },
  uploadButtonDisabled: {
    backgroundColor: COLORS.lightGray,
  },
  uploadButtonText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.white,
    textAlign: "center",
  },
});
