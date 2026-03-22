import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import config from "../../../config.json";
import common from "../../../services/common";
import coreService from "../../../services/coreService";
import RequestSentModal from "./RequestSentModal";
import { isTablet } from "../../../utils/responsive";

const SendRequestModal = ({ visible, onClose, childDetails, bookDetails }) => {
  const { width, height } = useWindowDimensions();
  const tablet = isTablet();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [requesteesData, setRequesteesData] = useState([]);
  const [showRequestSentModal, setShowRequestSentModal] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      getFamilyDetails();
    }
  }, [childDetails, bookDetails, visible]);

  const getFamilyDetails = async () => {
    try {
      setIsLoading(true);
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const RR_Data = {
        BookId: bookDetails?.BookID,
        CreatedById: childDetails?.MemberUserID,
      };
      const sentRR = await coreService.getSentRR(RR_Data, userData.token);
      const familyDetails = await coreService.getFamilyDetails(
        userData.token,
        userDetails.FamilyID
      );
      const filteredFamily = familyDetails.data.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 0 &&
          familyDetails.IsACTIVE == 1 &&
          familyDetails.IsReader == 1
      );
      const requesteesData = filteredFamily.filter((family) => {
        const isRequestee = sentRR?.data?.find(
          (rr) => rr.CreatedForId === family.MemberUserID
        );
        return isRequestee ? null : family;
      });
      setRequesteesData(requesteesData);
      console.log("requesteeData", requesteesData.length);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMemberSelect = async (member) => {
    setSelectedRecipient(member.FullName || "User");
    // Handle member selection - you can implement the logic here
    // console.log("Selected member:", member);
    // You might want to close the modal or show another UI here
    const admin = await common.getAsyncVal("FamilyAdminData");
    const userData = await common.getAsyncVal("LoggedUser");
    await makeReadRequest(member, bookDetails, childDetails, admin, userData);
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
      (requestData.CreatedForEmail = userDetails?.EMail);
    console.log("requestData", requestData);
    const res = await coreService.generateRequest(
      requestData,
      null,
      userData.token
    );
    if (res.data.success) {
      setShowRequestSentModal(true);
      // onClose();
    } else {
      common.showAlertMsg("Add", "Request failed to send", "error", 3000);
    }
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date;
  };

  return (
    <>
      <View
        style={[styles.modalOverlay, showRequestSentModal && styles.hidden]}
      >
        <TouchableOpacity
          style={styles.overlayTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <TouchableOpacity
          style={[
            styles.modalContainer,
            {
              width: tablet ? Math.min(width * 0.6, 500) : "90%",
              maxWidth: tablet ? 500 : 500,
            },
          ]}
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Send Record Request To</Text>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {isLoading ? (
              <View style={styles.loaderContainer}>
                <View style={styles.greenBirdCircle}>
                  <Image
                    source={icons.green_bird}
                    style={styles.greenBirdIcon}
                  />
                </View>
              </View>
            ) : requesteesData && requesteesData.length > 0 ? (
              <View style={styles.section}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalScrollContainer}
                >
                  {requesteesData.map((member, index) => (
                    <TouchableOpacity
                      key={member.MemberUserID || index}
                      style={styles.memberItem}
                      onPress={() => handleMemberSelect(member)}
                    >
                      <View style={styles.memberImageContainer}>
                        {member.AvatarID ? (
                          <Image
                            source={{
                              uri: userImagePath + member.AvatarID,
                            }}
                            style={styles.memberImage}
                          />
                        ) : (
                          <View style={styles.defaultMemberImage}>
                            <Text style={styles.defaultMemberInitial}>
                              {member.FullName
                                ? member.FullName.charAt(0).toUpperCase()
                                : "?"}
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.memberName} numberOfLines={1}>
                        {member.FullName || "Unknown"}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateTitle}>No Available Members</Text>
                <Text style={styles.emptyStateSubtitle}>
                  All family members have already been sent requests for this
                  book.
                </Text>
              </View>
            )}
          </ScrollView>
        </TouchableOpacity>
      </View>

      {/* Request Sent Modal - Rendered OUTSIDE the main View for proper z-index stacking */}
      <RequestSentModal
        visible={showRequestSentModal}
        onClose={() => {
          setShowRequestSentModal(false);
          onClose();
        }}
        recipientName={selectedRecipient}
      />
    </>
  );
};

export default SendRequestModal;

const styles = StyleSheet.create({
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
    elevation: 10,
  },
  hidden: {
    opacity: 0,
    pointerEvents: "none",
  },
  overlayTouchable: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: "90%",
    maxWidth: 500,
    maxHeight: "80%",
    zIndex: 1001,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  header: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
  },
  closeButton: {
    padding: 5,
  },
  closeIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 12,
  },
  horizontalScrollContainer: {
    paddingRight: 20,
  },
  memberItem: {
    alignItems: "center",
    marginRight: 16,
    width: 148,
    backgroundColor: COLORS.lightBlue4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderStyle: "dashed",
    padding: 16,
  },
  memberImageContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: "hidden",
    backgroundColor: COLORS.lightGray,
    marginBottom: 8,
  },
  memberImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  defaultMemberImage: {
    width: "100%",
    height: "100%",
    backgroundColor: COLORS.gray,
    justifyContent: "center",
    alignItems: "center",
  },
  defaultMemberInitial: {
    color: COLORS.white,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
  },
  memberName: {
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.black,
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyStateIcon: {
    width: 64,
    height: 64,
    marginBottom: 16,
    opacity: 0.5,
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
  loaderContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  greenBirdCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: COLORS.lightBlue4,
    justifyContent: "center",
    alignItems: "center",
  },
  greenBirdIcon: {
    width: 56,
    height: 42,
    resizeMode: "contain",
  },
  childInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 12,
  },
  childImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    backgroundColor: COLORS.transparent,
    justifyContent: "center",
    alignItems: "center",
  },
  childImage: {
    width: "100%",
    height: "100%",
  },
  defaultChildImage: {
    width: "100%",
    height: "100%",
    backgroundColor: COLORS.gray,
    justifyContent: "center",
    alignItems: "center",
  },
  defaultChildInitial: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "bold",
  },
  childTextInfo: {
    marginLeft: 16,
    flex: 1,
  },
  childName: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 4,
  },
  childId: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.gray,
  },
  bookInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 12,
  },
  bookImageContainer: {
    width: 80,
    height: 64,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: COLORS.transparent,
  },
  bookImage: {
    width: "100%",
    height: "100%",
  },
  bookTextInfo: {
    marginLeft: 16,
    flex: 1,
  },
  bookName: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.gray,
    marginBottom: 2,
  },
  bookCategory: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: COLORS.gray,
  },
  requestMessage: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: COLORS.text2,
    lineHeight: 20,
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.lightGray,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
  },
  sendButton: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginLeft: 12,
  },
  sendButtonIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
    resizeMode: "contain",
  },
  sendButtonText: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
  },
});
