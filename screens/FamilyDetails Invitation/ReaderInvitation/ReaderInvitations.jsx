import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageBackground,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import DatePicker from "react-native-date-picker";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, SIZES, icons, images } from "../../../constants";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { isTablet } from "../../../utils/responsive";
import Clipboard from "@react-native-clipboard/clipboard";
import { typography } from "../../../constants/theme/theme";
import coreService from "../../../services/coreService";
import common from "../../../services/common";
import config from "../../../config.json";
import Strings from "../../../services/strings";
import Heading from "../../../components/Heading";
import DeleteInvitationDialog from "../../../components/DeleteInvitationDialog";

const ReaderInvitations = ({}) => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [logUser, setLoggedUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [deviceResolution, setDeviceResolution] = useState(null);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const screenHeading =
    Strings.familyDetailsFlow.familyDetails.text2 +
    " " +
    Strings.familyDetailsFlow.familyDetails.text22;
  const [copiedInvitationID, setCopiedInvitationID] = useState(null);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [invitationToDelete, setInvitationToDelete] = useState(null);
  const [rejectDialogVisible, setRejectDialogVisible] = useState(false);
  const [invitationToReject, setInvitationToReject] = useState(null);
  var [adminView, setAdminView] = useState(false);
  var [invitationList, setInvitationList] = useState([]);
  var [inInvitationList, setINInvitationList] = useState([]);
  var [outInvitationList, setOUTInvitationList] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [
      loggedUser,
      loggedUserData,
      resolution,
      familyAdminData,
      familyDetails,
    ] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
      common.getAsyncVal("RESOLUTION"),
      common.getAsyncVal("FamilyAdminData"),
    ]);
    setLoggedUser(loggedUser);
    setUserData(loggedUserData);
    setDeviceResolution(resolution);

    if (loggedUserData.UserID == familyAdminData.FamilyAdminID) {
      setAdminView(true);
    }
  }

  useFocusEffect(
    React.useCallback(() => {
      getAllInvitations();
    }, [])
  );

  const getAllInvitations = async () => {
    try {
      const [loggedUser, loggedUserData] = await Promise.all([
        common.getAsyncVal("LoggedUser"),
        common.getAsyncVal("LoggedUserData"),
      ]);

      setLoggedUser(loggedUser);
      if (loggedUser && loggedUserData) {
        console.log("INSIDE INVITATIONS");
        getIncomingInvitations(loggedUserData.Email);
        getOutgoingInvitations(loggedUserData.Email, loggedUserData.FamilyID);
      }
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  // Function to format date from '2025-06-09' to '9th June 2025'     // Timezone issue is this method.
  // const formatDate = (dateString) => {
  //   const date = new Date(dateString);
  //   const day = date.getDate();
  //   const month = date.toLocaleString("en-US", { month: "long" });
  //   const year = date.getFullYear();

  //   // Add ordinal suffix to day
  //   const getOrdinalSuffix = (day) => {
  //     if (day > 3 && day < 21) return "th";
  //     switch (day % 10) {
  //       case 1:
  //         return "st";
  //       case 2:
  //         return "nd";
  //       case 3:
  //         return "rd";
  //       default:
  //         return "th";
  //     }
  //   };

  //   return `${day}${getOrdinalSuffix(day)} ${month} ${year}`;
  // };

const formatDate = (dateString) => {
  if (!dateString) return "";

  // Detect separator
  const separator = dateString.includes("/") ? "/" : "-";

  // Expected format: DD-MM-YYYY or DD/MM/YYYY
  const [year, month, day] = dateString.split(separator);

  const dayNum = parseInt(day, 10);
  const monthIndex = parseInt(month, 10) - 1;
  const yearNum = parseInt(year, 10);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const monthName = monthNames[monthIndex] || "";

  // Ordinal suffix
  const getOrdinalSuffix = (d) => {
    if (d > 3 && d < 21) return "th";
    switch (d % 10) {
      case 1: return "st";
      case 2: return "nd";
      case 3: return "rd";
      default: return "th";
    }
  };

  return `${dayNum}${getOrdinalSuffix(dayNum)} ${monthName} ${yearNum}`;
};

  // Function to get suitable image for avatar
  const suitableImage = (avatarID) => {
    if (avatarID && avatarID != "") {
      var pic = userImagePath + avatarID;
      return { uri: pic };
    } else return icons.user_icon;
  };

  // Handle accept invitation
  const handleAccept = (invitation) => {
    console.log("Accepting invitation:", invitation);
    takeReqAction(invitation);
  };

  // Handle reject invitation
  const handleReject = (invitation) => {
    setInvitationToReject(invitation);
    setRejectDialogVisible(true);
  };

  // Handle delete invitation dialog
  const handleDeleteFamily = (invitation) => {
    setInvitationToDelete(invitation);
    setDeleteDialogVisible(true);
  };

  // Handle delete dialog close
  const handleDeleteDialogClose = () => {
    setDeleteDialogVisible(false);
    setInvitationToDelete(null);
  };

  // Handle reject dialog close
  const handleRejectDialogClose = () => {
    setRejectDialogVisible(false);
    setInvitationToReject(null);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    if (invitationToDelete) {
      console.log("Deleting invitation:", invitationToDelete.InvitationID);
      updateInviteStatus(invitationToDelete.InvitationID, "8", "Cancelled");
      setOUTInvitationList((prev) =>
        prev.filter(
          (inv) => inv.InvitationID !== invitationToDelete.InvitationID
        )
      );
      getOutgoingInvitations(userData.Email);
    }
    setDeleteDialogVisible(false);
    setInvitationToDelete(null);
  };

  // Handle reject confirmation
  const handleRejectConfirm = () => {
    if (invitationToReject) {
      console.log("Rejecting invitation:", invitationToReject);
      updateInviteStatus(invitationToReject.InvitationID, "11", "Reject");
      setINInvitationList((prev) =>
        prev.filter(
          (inv) => inv.InvitationID !== invitationToReject.InvitationID
        )
      );
      getIncomingInvitations(userData.Email);
    }
    setRejectDialogVisible(false);
    setInvitationToReject(null);
  };

  const getIncomingInvitations = async (email) => {
    try {
      console.log("GET ALL INCOMING INVITATIONS FOR ", email);
      await coreService
        .getIncomingInvitations(email)
        .then((res) => {
          const filteredIncInvite = res.data.filter(
            (obj) => obj.InviteStatus == "1"
          );
          setINInvitationList(filteredIncInvite);
          // console.log(
          //   "INVITATIONS IN LIST---   ", filteredIncInvite);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getOutgoingInvitations = async (email, familyID) => {
    try {
      console.log("GET ALL OUTGOING INVITATIONS FOR ", email);
      await coreService
        .getOutgoingInvitations(email, familyID)
        .then((res) => {
          const filteredOutInvite = res.data.filter(
            (obj) => obj.InviteStatus == "1"
          );
          setOUTInvitationList(filteredOutInvite);
          // console.log(
          //   "INVITATIONS OUT LIST---   ", filteredOutInvite);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  var addReader = async (familyID) => {
    try {
      console.log("SAVING FAMILY DETAILS : ");
      var readerFamilyData = {
        FamilyDetailsID: "",
        MemberUserID: userData.UserID,
        FullName: userData.FullName,
        NickName: userData.FullName,
        FamilyID: familyID,
        IsACTIVE: 1,
        isAdmin: 0,
        isReader: 1,
        isChildren: 0,
        AvatarID: userData.AvatarID,
        EMail: userData.Email,
      };
      console.log("Reader Family Data   ---", readerFamilyData);

      var responseAddFamily = await coreService.createFamilyDetails(
        logUser.token,
        readerFamilyData
      );
      if (responseAddFamily.data.success === true) {
        if (responseAddFamily.data.isNew === false) {
          readerFamilyData.FamilyDetailsID =
            responseAddFamily.data.HM_FamDet.FamilyDetailsID;

          updateFamilyData(readerFamilyData);
        } else {
          console.log(
            "Saved Family Data   ---",
            responseAddFamily.data.HM_FamDet
          );
          common.showAlertMsg(
            "Success",
            "You are added successfully.",
            "success",
            3000
          );
        }
      }
    } catch (error) {
      if (error.response.status !== 200) {
        // console.log(error.response.data.error);
        common.showAlertMsg(
          "Error",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const updateFamilyData = async (familyData) => {
    try {
      var response = await coreService.updateFamilyDetails(
        logUser.token,
        familyData
      );
      if (response.data.success === true) {
        console.log("UPDATED FAMILY DATA--  ", response.data);
        common.showAlertMsg("Added", "Reader Added Again", "success", 3000);
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  var updateInviteStatus = async (invitationID, status, statusText) => {
    try {
      console.log(
        "INSIDE UPDATE STATUS  -- ",
        invitationID,
        status,
        statusText
      );
      if (invitationID) {
        var apiResponse = await coreService.updateInviteStatus(
          logUser.token,
          invitationID,
          status,
          statusText
        );

        if (apiResponse.data.isSuccess === true) {
          getIncomingInvitations(userData.Email);
          getOutgoingInvitations(userData.Email);
        }
      }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const takeReqAction = async (item) => {
    console.log("Accepted");
    addReader(item.FamilyID);
    updateInviteStatus(item.InvitationID, "2", "Accepted");
    getIncomingInvitations(userData.Email);
    await getFamiliesList(logUser.token, userData.UserID); // Added for HMR-535 fix
  };

  const getFamiliesList = async (Token, UserID) => {
    try {
      await coreService.getFamilyList(Token, UserID).then((apiResponse) => {
        common.setAsyncVal("FamilyConnections", apiResponse.data);
      });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  // Render individual invitation item
  const renderInvitationItem = ({ item }) => (
    <View style={styles.invitationCard}>
      {/* Sender's Avatar */}
      <View style={styles.avatarContainer}>
        <Image
          source={suitableImage(item.SenderAvatarID)}
          style={styles.avatarImage}
        />
      </View>

      {/* Information Fields */}
      <View style={styles.infoFieldsContainer}>
        {/* Full Name and Request Date Row */}
        <View style={styles.nameDateRow}>
          <View style={styles.infoField}>
            <Text style={styles.fieldLabel}>Full name</Text>
            <Text style={styles.fieldValue}>{item.SenderName}</Text>
          </View>
          <View style={styles.infoField}>
            <Text style={styles.fieldLabel}>Request date</Text>
            <Text style={styles.fieldValue}>{formatDate(item.CreateDate)}</Text>
          </View>
        </View>

        {/* Sender's Email Address */}
        <View style={styles.emailField}>
          <Text style={styles.fieldLabel}>Sender's email address</Text>
          <Text style={styles.fieldValue}>{item.SenderEmail}</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.rejectButton}
            onPress={() => handleReject(item)}
          >
            <Text style={styles.rejectButtonText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={() => handleAccept(item)}
          >
            <Text style={styles.acceptButtonText}>Accept</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const incomingSection = () => (
    <View style={styles.invitationsSection}>
      <Text style={styles.sectionHeading}>Incoming invitations</Text>
      {inInvitationList && inInvitationList.length > 0 ? (
        <FlatList
          data={inInvitationList}
          renderItem={renderInvitationItem}
          keyExtractor={(item) => item.InvitationID} //.toString()}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.noInvitationsContainer}>
          <Text style={styles.noInvitationsText}>No incoming invitations</Text>
        </View>
      )}
      {/* Dotted Line at the end of invitation section */}
      <View style={styles.horizontal_line} />
    </View>
  );

  // Render individual invitation item
  const renderOutgoingItem = ({ item }) => (
    <View style={styles.invitationCard}>
      {/* Sender's Avatar */}
      <View style={styles.avatarContainer}>
        <Image
          source={suitableImage(item.ReceiverAvatarID)}
          style={styles.avatarImage}
        />
      </View>

      {/* Information Fields */}
      <View style={styles.infoFieldsContainer}>
        {/* Full Name and Request Date Row */}
        <View style={styles.nameDateRow}>
          <View style={styles.infoField}>
            <Text style={styles.fieldLabel}>Full name</Text>
            <Text style={styles.fieldValue}>{item.ReceiverName}</Text>
          </View>
          <View style={styles.infoField}>
            <Text style={styles.fieldLabel}>Request date</Text>
            <Text style={styles.fieldValue}>{formatDate(item.CreateDate)}</Text>
          </View>
        </View>

        {/* Recipient's Email Address */}
        <View style={styles.emailField}>
          <Text style={styles.fieldLabel}>Recipient's email address</Text>
          <Text style={styles.fieldValue}>{item.ReceiverEmail}</Text>
        </View>

        {/* Invitation code */}
        <View style={[styles.emailField, { flexDirection: "row" }]}>
          <View style={styles.codeField}>
            <Text style={styles.fieldLabel}>Invitation code</Text>
            <Text style={styles.fieldValue}>{item.InviteCode}</Text>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              if (item?.InviteCode) {
                Clipboard.setString(item.InviteCode);
                setCopiedInvitationID(item.InvitationID);
                setTimeout(() => setCopiedInvitationID(null), 1500);
              }
            }}
          >
            <Image
              style={styles.copyImg}
              source={icons.copy_icon}
              resizeMode="contain"
            />
            {copiedInvitationID == item.InvitationID && (
              <Text style={styles.copied}>Copied!</Text>
            )}
          </TouchableOpacity>
        </View>
        {/* Delete  Button */}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteFamily(item)}
        >
          <Text style={styles.deleteButtonText}>Delete invitation</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const outgoingSection = () => (
    <View style={styles.invitationsSection}>
      <Text style={styles.sectionHeading}>Outgoing invitations</Text>

      {outInvitationList && outInvitationList.length > 0 ? (
        <FlatList
          data={outInvitationList}
          renderItem={renderOutgoingItem}
          keyExtractor={(item) => item.InvitationID}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.noInvitationsContainer}>
          <Text style={styles.noInvitationsText}>No outgoing invitations</Text>
        </View>
      )}
      {/* Dotted Line at the end of invitation section */}
      <View style={styles.horizontal_line} />
    </View>
  );

  const onBack = () => {
    navigation.goBack();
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
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.inner_container}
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
            <Heading heading={screenHeading} onBack={onBack} />

            {/* Incoming Invitations Section */}
            {incomingSection()}
            {/* Outgoing Invitations Section */}
            {adminView ? outgoingSection() : null}
          </View>
        </ScrollView>
        {adminView ? (
          <View
            style={[
              !isLandscape
                ? !isTablet()
                  ? styles.bottomContainer
                  : styles.bottomContainer_tablet
                : !isTablet()
                ? styles.bottomContainer_landscape
                : styles.bottomContainer_landscape_tablet,
            ]}
          >
            <Text style={styles.bottomText}>
              {Strings.familyDetailsFlow.readerInvitation.bottomMsg}
            </Text>
            <Text style={[styles.bottomText, { marginBottom: 16 }]}>
              {Strings.familyDetailsFlow.readerInvitation.bottomMsg2}
            </Text>
            <TouchableOpacity
              style={[
                !isLandscape ? styles.btn_family : styles.btn_family_landscape,
              ]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate("InviteReader")}
            >
              <Text style={styles.btnText}>Invite Reader</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <></>
        )}
        </SafeAreaView>
       
 
      </ImageBackground>
      <DeleteInvitationDialog
        visible={deleteDialogVisible}
        onClose={handleDeleteDialogClose}
        onConfirm={handleDeleteConfirm}
        fullName={invitationToDelete?.ReceiverName || "this"}
        actionType="delete"
      />
      <DeleteInvitationDialog
        visible={rejectDialogVisible}
        onClose={handleRejectDialogClose}
        onConfirm={handleRejectConfirm}
        fullName={invitationToReject?.SenderName || "this"}
        actionType="reject"
      />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    marginBottom: 8,
    alignSelf: "center",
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
    backgroundColor: COLORS.newUI.white_overlay,
    zIndex: 0,
  },
  containerView: {
    marginVertical: 8,
    paddingHorizontal: 8,
    flex: 1,
    borderRadius: 12,
    // ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.blue_background,
    zIndex: 0,
    Blur: 20,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "100%",
    alignSelf: "center",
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
  space: {
    marginTop: 16,
  },
  header: {
    backgroundColor: COLORS.newUI.white,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.newUI.border,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  headContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
  },
  editButton: {
    alignItems: "flex-end",
    alignSelf: "flex-end",
    //marginBottom: 10,
  },
  copyImg: {
    width: 20,
    height: 20,
  },
  copied: {
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.black,
    fontSize: 14,
    marginLeft: 16,
  },
  profileIconContainer: {
    alignItems: "center",
    paddingBottom: 10,
  },
  profileIcon: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: "#f0f8ff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#e3f2fd",
  },
  familyImg: {
    width: 60,
    height: 60,
    borderRadius: 99,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 99,
  },
  fieldsContainer: {
    padding: 12,
  },
  infoContainer: {
    //  width: isTablet() ? 250 : 120,
    backgroundColor: COLORS.newUI.white,
    padding: 12,
    marginBottom: 8,
    marginHorizontal: 12,
    borderRadius: 12,
    shadowColor: COLORS.newUI.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoContainerFam: {
    width: isTablet() ? 550 : 250,
  },
  infoContainerCR: {
    width: isTablet() ? 260 : 125,
    marginHorizontal: 12,
  },
  infoContainerAge: {
    width: isTablet() ? 545 : 275,
    //marginHorizontal: 12,
  },
  fieldHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    //  marginBottom: 8,
  },
  fieldIcon: {
    marginRight: 10,
  },
  fieldLabel: {
    fontSize: isTablet() ? 16 : 14,
    color: COLORS.newUI.grey,
    fontWeight: "400",
  },
  fieldValue: {
    fontSize: isTablet() ? 18 : 16,
    color: "#1A1A1D",
    fontWeight: "600",
  },
  userItem: {
    borderRadius: SIZES.radius,
    padding: SIZES.paddingLow,
    //  marginBottom: SIZES.margin,
  },
  imageInfoContainer: {
    alignItems: "center",
  },
  imageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    marginRight: SIZES.margin,
  },

  userImage: {
    width: "100%",
    height: "100%",
  },

  // infoFieldsContainer: {
  //   flex: 1,
  //   alignItems: "center",
  // },

  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    //  marginBottom: SIZES.margin,
  },
  ageRow: {
    flexDirection: "row",
  },
  btn_outline: {
    marginTop: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.newUI.blueButton,

    height: 56,
    width: isTablet() ? 620 : 340,
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  buttonText: {
    color: COLORS.newUI.blueButton,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  icon: {
    color: COLORS.newUI.blueButton,
    marginRight: 8,
  },
  btnView: {
    flexDirection: "row",
    alignItems: "center",
  },
  horizontal_line: {
    borderBottomWidth: 1,
    borderColor: COLORS.placeholderText,
    borderStyle: "dashed",
    //marginTop: 24,
    marginBottom: 24,
  },
  btn_family: {
    backgroundColor: COLORS.newUI.blueButton,
    width: "100%",
    height: isTablet() ? 64 : 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  btn_family_landscape: {
    backgroundColor: COLORS.newUI.blueButton,
    width: "100%",
    height: isTablet() ? 64 : 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  btnText: {
    ...FONTS.h3_1,
    color: COLORS.white,
    fontSize: isTablet() ? 18 : FONTS.h3_1.fontSize,
  },
  bottomText: {
    fontSize: isTablet() ? 18 : 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.black,
    alignSelf: "center",
    textAlign: "center",
    paddingHorizontal: isTablet() ? 40 : 20,
  },

  // Bottom container styles for responsive layout
  bottomContainer: {
    margin: 20,
    width: "100%",
    alignSelf: "center",
  },
  bottomContainer_tablet: {
    margin: 20,
    width: "70%",
    alignSelf: "center",
  },
  bottomContainer_landscape: {
    margin: 20,
    width: "60%",
    alignSelf: "center",
  },
  bottomContainer_landscape_tablet: {
    margin: 20,
    width: "70%",
    alignSelf: "center",
  },

  // New styles for invitations section
  invitationsSection: {
    marginTop: 24,
    marginBottom: 24,
    width: "100%",
    alignSelf: "center",
  },
  sectionHeading: {
    fontSize: isTablet() ? 24 : 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    marginBottom: 20,
    textAlign: "left",
  },
  invitationCard: {
    backgroundColor: COLORS.newUI.blue_background,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: COLORS.newUI.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    width: "100%",
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  avatarImage: {
    width: isTablet() ? 80 : 72,
    height: isTablet() ? 80 : 72,
    borderRadius: isTablet() ? 40 : 36,
    backgroundColor: "#f0f8ff",
    borderWidth: 3,
    borderColor: "#e3f2fd",
  },
  infoFieldsContainer: {
    width: "100%",
  },
  nameDateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: isTablet() ? 16 : 12,
  },
  codeField: {
    flex: 1,
  },
  infoField: {
    flex: 1,
    backgroundColor: COLORS.newUI.white,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 0,
    shadowColor: COLORS.newUI.black,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    minWidth: isTablet() ? 120 : 80,
  },
  emailField: {
    backgroundColor: COLORS.newUI.white,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: COLORS.newUI.black,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  actionButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: isTablet() ? 16 : 12,
  },
  rejectButton: {
    flex: 1,
    backgroundColor: COLORS.newUI.white,
    borderWidth: 1,
    borderColor: COLORS.newUI.redButton,
    borderRadius: 8,
    paddingVertical: isTablet() ? 16 : 12,
    paddingHorizontal: isTablet() ? 20 : 16,
    marginRight: 0,
    alignItems: "center",
    justifyContent: "center",
    minHeight: isTablet() ? 56 : 48,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: COLORS.newUI.blueButton,
    borderRadius: 8,
    paddingVertical: isTablet() ? 16 : 12,
    paddingHorizontal: isTablet() ? 20 : 16,
    marginLeft: 0,
    alignItems: "center",
    justifyContent: "center",
    minHeight: isTablet() ? 56 : 48,
  },
  rejectButtonText: {
    color: COLORS.newUI.redButton,
    fontSize: isTablet() ? 18 : 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  acceptButtonText: {
    color: COLORS.newUI.white,
    fontSize: isTablet() ? 18 : 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  deleteButton: {
    marginTop: 20,
    backgroundColor: COLORS.newUI.redButton,
    paddingVertical: isTablet() ? 16 : 12,
    paddingHorizontal: isTablet() ? 32 : 24,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    minHeight: isTablet() ? 56 : 48,
  },
  deleteButtonText: {
    color: COLORS.white,
    fontSize: isTablet() ? 16 : 14,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  noInvitationsContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  noInvitationsText: {
    fontSize: isTablet() ? 18 : 16,
    color: COLORS.placeholderText,
    fontFamily: typography.fontFamilySecondary.regular,
  },
});
export default ReaderInvitations;
