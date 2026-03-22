import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import FamilyInfoModal from "./FamilyInfoModal";
import config from "../../../config.json";
import common from "../../../services/common";
import coreService from "../../../services/coreService";
import { useNavigation } from "@react-navigation/native";
import Strings from "../../../services/strings";

const FamilyChildrenListForLastScreen = ({
  familyName,
  childList,
  book,
  navShowGiftModal,
  navShowPurchaseModal,
  handleSetShowGiftModal,
  familyId,
  handleSetShowPurchaseModal,
  checkTokenStatus,
  familySubscription,
  books,
  userDetails,
  currFamilyId,
 
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [childrenReadRequest, setChildrenReadRequest] = useState([]);
  const [incomingReadRequest, setIncomingReadRequest] = useState([]);
  const [outgoingReadRequest, setOutgoingReadRequest] = useState([]);
  const [similarBooksList, setSimilarBooksList] = useState([]);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const navigation = useNavigation();

  useEffect(() => {
    fetchGetAllRequestOperations();
    fetchSimilarBooksList();
  }, [familyName]);

  const fetchSimilarBooksList = async () => {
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
    setSimilarBooksList(filteredBooks);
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

    // Fetch incoming and outgoing requests
    const _result = await coreService.getAllReadRequest(
      userDetails.UserID,
      userDetails.FamilyID,
      userData.token
    );
    setIncomingReadRequest(_result.data.INCOMINGREADREQUEST);
    setOutgoingReadRequest(_result.data.OUTGOINGREADREQUEST);

    // console.log(
    //   "🚀 ~ fetchGetAllRequestOperations ~ filteredResults:",
    //   filteredResults
    // );
  };

  const handleRequest = async (child, childRequest) => {
    console.log("CHILD------>", child);
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetailsData = await coreService.getLoggedInUserData(
      userData.token
    );
    const userDetails = userDetailsData.data[0];
    
    console.log(
      "🚀 ~ handleRequest ~ userDetails:",
      userDetails.UserTypeID.toString() === "3"
    );

    const fCMemberItem = await coreService.getFamilyConnections(
      userData.token,
      userDetails.UserID
    );
    let _childData = fCMemberItem.data.filter(
      (_child) => _child.FamilyID === currFamilyId
    );
    _childData = _childData.filter((_child) => _child?.MemberUserID != child?.MemberUserID);
    console.log("_childData------>", _childData);
    if (navShowGiftModal) {
      handleSetShowGiftModal();
      return;
    }
    if (navShowPurchaseModal) {
      handleSetShowPurchaseModal();
      return;
    }

    const res = await coreService.getFamily(userData.token, currFamilyId);
    const selectedFamily = res.data[0];

    let childReadRequest = null;
    if (incomingReadRequest.length > 0) {
      childReadRequest = incomingReadRequest.find(
        (request) => request.RequestId === childRequest?.RequestID
      );
    }
    if (outgoingReadRequest.length > 0 && !childReadRequest) {
      childReadRequest = outgoingReadRequest.find(
        (request) => request.RequestId === childRequest?.RequestID
      );
    }
    console.log("childReadRequest------>", childReadRequest);
    console.log("child------>", child);
    try {
      if (selectedFamily.isSubscribed === true) {
        console.log("Family is subscribed, proceeding with request");
      } else {
        if (childReadRequest && childReadRequest?.ReqStatus === "1") {
          if (await checkTokenStatus(selectedFamily, childReadRequest)) {
            console.log("Token status is not valid, showing appropriate modal");
            return; // Exit early, modal will be shown
          }
        }
      }

      if (!childRequest && selectedFamily !== null) {
        // No request exists, create a new one
        // const admin = await common.getAsyncVal("FamilyAdminData");
        await makeReadRequest(userDetails, book, child, selectedFamily, userData);
      } else {
        // Handle existing request based on status
        if (childRequest.ReqStatus === "1") {
          // Check if family has subscription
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
                  child,
                  _childData
                );
              }
            } else {
              // Call Purchase Subscription Modal
              return;
            }
          } else {
            await updateRequestStatus(
              userData.token,
              childRequest?.RequestID,
              "2",
              "Accepted",
              childReadRequest,
              child,
              _childData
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
          console.log("childReadRequest---2------>", childReadRequest);
          if (childReadRequest) {
            childReadRequest.REQUESTOR = child?.FullName?.trim();
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: book.DemoPageID.split(",").map((element) => {
                return element.trim();
              }),
              childItem: child,
              recordFromName: childReadRequest.REQUESTEE,
              recordToName: child?.FullName?.trim(),
              recFlag: true,
              mode: "Record",
              isPurchased: true,
              familyID: userDetails.FamilyID,
              reqItem: childReadRequest,
              bookshelfData: null,
              parentScreen: "Bookshelf",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: familyName,
              childList: _childData,
              currFamilyId: child.FamilyID,
              familyId: userDetails.FamilyID,
              similarBooksList: similarBooksList,
            });
          }
        } else if (
          childRequest.ReqStatus === "10" ||
          childRequest.ReqStatus === "7"
        ) {
          if (childReadRequest) {
            childReadRequest.REQUESTOR = child?.FullName?.trim();
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: book.DemoPageID.split(",").map((element) => {
                return element.trim();
              }),
              childItem: child,
              recordFromName: childReadRequest.REQUESTEE,
              recordToName: child?.FullName?.trim(),
              recFlag: true,
              mode: "Record",
              isPurchased: true,
              familyID: userDetails.FamilyID,
              reqItem: childReadRequest,
              bookshelfData: null,
              parentScreen: "Bookshelf",
              showDemoOnly: false,
              defRecAvatar: null,
              familyName: familyName,
              childList: _childData,
              currFamilyId: child.FamilyID,
              familyId: userDetails.FamilyID,
              similarBooksList: similarBooksList,
            });

          }
        }
        // For completed status (7), no action needed
      }
    } catch (error) {
      console.log("ERROR--   ", error);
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
      common.callWriteLog(error, "Error in generateRequest");
    }
  };

  const updateRequestStatus = async (
    token,
    requestID,
    reqStatus,
    reqStatusText,
    childReadRequest,
    child,
    _childData
  ) => {
    try {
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
          if (childReadRequest) {
            childReadRequest.REQUESTOR = child?.FullName?.trim();
            navigation.navigate("BookView", {
              bookItem: book,
              bookPages: book.DemoPageID.split(",").map((element) => {
                return element.trim();
              }),
              childItem: child,
              recordFromName: childReadRequest.REQUESTEE,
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
              childList: _childData,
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

  return (
    <>
      <FamilyInfoModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
      <View style={styles.wrapper}>
        {/* <View style={styles.header}>
          <View style={styles.headerTitleWrapper}>
            <Text style={styles.familyTitle}>{familyName}</Text>
          </View>
          <TouchableOpacity
            style={styles.iconCircle}
            onPress={() => setModalVisible(true)}
          >
            <Image source={icons.info_icon3} style={styles.icon} />
          </TouchableOpacity>
        </View> */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={
            childList.length === 0
              ? [styles.childListRow, { justifyContent: "center", flex: 1 }]
              : styles.childListRow
          }
        >
          {childList.length === 0 ? (
            <View style={styles.card2}>
              <Text style={styles.childName}>
                {familyName === "My Family"
                  ? "Please add another child"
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
                    <Text style={styles.childAge}>
                      {child.UserAge || "N/A"} years
                    </Text>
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
        </ScrollView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 12,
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
  childListRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    paddingHorizontal: 8,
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
    width: "100%", // full width when no children
  },
});

export default FamilyChildrenListForLastScreen;
