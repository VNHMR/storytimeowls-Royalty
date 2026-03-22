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
import { COLORS, FONTS, SIZES, icons, images } from "../../constants";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { isTablet } from "../../utils/responsive";
import Clipboard from "@react-native-clipboard/clipboard";
import { typography } from "../../constants/theme/theme";
import coreService from "../../services/coreService";
import common from "../../services/common";
import config from "../../config.json";
import Strings from "../../services/strings";
import Heading from "../../components/Heading";
import CustomIonicons from "../../components/CustomIonicons";
import ConfirmationDialog from "../../components/ConfirmationDialog";

const FamilyTreeProfiles = ({}) => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const screenHeading = Strings.familyDetailsFlow.familyDetails.text1;
  const [loggedUser, setLoggedUser] = useState([]);
  const [token, setToken] = useState();
  var [userData, setUserData] = useState([]);
  const [deviceResolution, setDeviceResolution] = useState(null);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [familyData, setFamilyData] = useState([]);
  const [showSkipDialog, setShowSkipDialog] = useState(false);
  const [familyAdminData, setFamilyAdminData] = useState([]); // from Family API
  var [adminView, setAdminView] = useState(false);
  var [childrenList, setChildrenList] = useState([]);
  var [readerItem, setReaderItem] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [loggedUser, loggedUserData, resolution] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
      common.getAsyncVal("RESOLUTION"),
    ]);
    setLoggedUser(loggedUser);
    setUserData(loggedUserData);
    setToken(loggedUser.token);
    setDeviceResolution(resolution);

    await getLoggedInUser();
  }

  useFocusEffect(
    React.useCallback(() => {
      getLoggedInUser();
    }, [])
  );

  const getLoggedInUser = async () => {
    try {
      const [loggedUser, loggedUserData] = await Promise.all([
        common.getAsyncVal("LoggedUser"),
        common.getAsyncVal("LoggedUserData"),
      ]);

      await getLatestUserData(loggedUser.token);

      if (loggedUserData && loggedUserData.FamilyID) {
        await callFamilyData(loggedUser.token, loggedUserData.FamilyID);
      } else {
        common.showAlertMsg(
          "No Family Found",
          "Please create family or join other family by requesting invite.",
          "warning",
          2000
        );
      }
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  async function callFamilyData(token, familyID) {
    await getFamily(token, familyID);
    await getFamilyDetails(token, familyID);
  }

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      //console.log("Inside getFamilyDetails");
      await coreService
        .getFamilyDetails(Token, FamilyID)
        .then(async (apiResponse) => {
          //console.log("Whole Family Details  ---   ", apiResponse.data);
          await common.setAsyncVal("CompleteFamilyDetail", apiResponse.data);
          const familyDetails = apiResponse.data.filter(
            (obj) => obj.IsACTIVE == 1
          );
          // setFamilyData(familyDetails);
          await common.setAsyncVal("FamilyDetails", familyDetails);

          // SETTING CHILD DATA
          const childItems = familyDetails.filter(
            (familyDetails) =>
              familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
          );
          await common.setAsyncVal("ChildrenData", childItems);
          console.log("ChildrenData  ---   ", childItems[0]);
          if (childItems && childItems.length > 0) {
            childrenList = childItems;
            setChildrenList(childItems);
          } else {
            childrenList = [];
            setChildrenList([]);
          }

          // SETTING READER DATA
          const readerItems = familyDetails.filter(
            (familyDetails) =>
              familyDetails.IsReader == 1 && familyDetails.IsACTIVE == 1
          );
          setReaderItem(readerItems);
        });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  // Required for Admin-change/Authority transfer case.
  const getLatestUserData = async (Token) => {
    try {
      await coreService.getLoggedInUserData(Token).then(async (resUserData) => {
        await common.setAsyncVal("LoggedUserData", resUserData.data[0]);
        setUserData(resUserData.data[0]);
        userData = resUserData.data[0];
      });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getFamily = async (Token, FamilyID) => {
    try {
      await coreService.getFamily(Token, FamilyID).then(async (apiResponse) => {
        setFamilyAdminData(apiResponse.data[0]);
        console.log(
          "---------------------FamilyAdminData- ",
          apiResponse.data[0]
        );
        await common.setAsyncVal("FamilyAdminData", apiResponse.data[0]);
        if (userData.UserID == apiResponse.data[0].FamilyAdminID) {
          adminView = true;
          setAdminView(true);
        }
      });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const onBack = () => {
    navigation.goBack();
  };

  const confirmSkip = () => {
    setShowSkipDialog(false);
    navigation.navigate("EditFamilyProfile", {
      familyAdminData,
      AvatarID: familyAdminData.FamilyAvatarID,
      //FamilyReaders: readerItem,                      // Not in use
      flag: "EDIT",
    });
  };

  const onChildAddition = () => {
    if (familyAdminData.PIN == null || familyAdminData.PIN == "") {
      setShowSkipDialog(true);
    } else {
      setShowSkipDialog(false);
      const params = { mode: "ADD" };
      navigation.navigate("AddEditChildProfile", params);
    }
  };

  const renderFamField = (label, value) => (
    <View style={[styles.infoContainer, styles.infoContainerFam]}>
      <View style={styles.fieldHeader}>
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );

  const renderInfoField = (label, value) => (
    <View
      style={[
        styles.infoContainer,
        label == "Full name"
          ? styles.infoContainerCR
          : styles.infoContainerRight,
      ]}
    >
      <View style={styles.fieldHeader}>
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );

  const renderAgeField = (label, value) => (
    <View style={[styles.infoContainer, styles.infoContainerAge]}>
      <View style={styles.fieldHeader}>
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );

  const renderChildItem = (user) => {
    return (
      <View key={user.FamilyDetailsID} style={styles.containerView}>
        <View style={styles.userItem}>
          <View style={styles.profileIconContainer}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                const params = {
                  mode: "EDIT",
                  childItem: user,
                  AvatarID: user.AvatarID,
                };
                console.log("EDIT CHILD ");
                navigation.navigate("AddEditChildProfile", params);
              }}
            >
              <Image
                style={styles.editImg}
                source={icons.edit_icon2}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {/* User Image */}
            <View style={styles.imageContainer}>
              <Image source={suitableImage(user)} style={styles.image} />
            </View>
          </View>
          <View style={styles.infoFieldsContainer}>
            {/* First Row: FullName and NickName */}
            <View style={styles.nameRow}>
              {renderInfoField("Full name", user.FullName)}
              {renderInfoField(
                "Nick name",
                user.NickName && user.NickName != "null" ? user.NickName : ""
              )}
            </View>
            {/* Second Row: Age */}
            <View style={styles.nameRow}>
              {renderAgeField(
                "Age",
                user.UserAge ? `${user.UserAge} years` : "0 years"
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderReaderItem = (user) => {
    return (
      <View style={styles.containerView}>
        <View key={user.FamilyDetailsID} style={styles.userItem}>
          <View style={styles.profileIconContainer}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                console.log("EDIT READER ");
                navigation.navigate("EditReaderProfile", { userItem: user });
              }}
            >
              <Image
                style={styles.editImg}
                source={icons.edit_icon2}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {/* User Image */}
            <View style={styles.imageContainer}>
              <Image source={suitableImage(user)} style={styles.image} />
            </View>
          </View>
          <View style={styles.infoFieldsContainer}>
            {/* First Row: FullName and NickName */}
            <View style={styles.nameRow}>
              {renderInfoField("Full name", user.FullName)}
              {renderInfoField(
                "Nick name",
                user.NickName && user.NickName != "null" ? user.NickName : ""
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  function familyProfile() {
    return (
      <View style={styles.containerViewFam}>
        {/* Profile Icon */}
        <View style={styles.profileIconContainer}>
          <TouchableOpacity
            style={[styles.editButton, { paddingRight: 24, marginTop: 10 }]}
            onPress={() => {
              console.log("EDIT FAMILY ");
              navigation.navigate("EditFamilyProfile", {
                familyAdminData,
                AvatarID: familyAdminData.FamilyAvatarID,
                //FamilyReaders: readerItem,                      // Not in use
                flag: "EDIT",
              });
            }}
          >
            <Image
              style={styles.editImg}
              source={icons.edit_icon2}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <View style={styles.profileIcon}>
            <Image
              source={suitableFamilyImage()}
              style={styles.familyImg}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* Information Fields */}
        <View style={styles.fieldsContainer}>
          {renderFamField(
            "Full Name",
            familyAdminData.FirstName
            // "person-outline"
          )}
          {renderFamField(
            "Family Name",
            familyAdminData.FamilyName
            // "people-outline"
          )}
          {renderFamField(
            "Email Address",
            familyAdminData.Email
            // "mail-outline"
          )}
          {renderFamField(
            "Phone Number",
            familyAdminData.Mobile
            // "call-outline"
          )}
          {renderFamField(
            "Parental Code",
            familyAdminData.PIN
            // "lock-closed-outline"
          )}
          {renderFamField(
            "Family Admin Name",
            familyAdminData.FirstName
            //  + " "+ (familyAdminData.LastName || familyAdminData.LastName != null)? familyAdminData.LastName : " ",
            // "shield-checkmark-outline"
          )}
        </View>
      </View>
    );
  }

  function childrenProfiles(childrenList) {
    return (
      <View style={[styles.headContainer, { marginBottom: 40 }]}>
        <Text style={styles.title}>Children Profile</Text>
        <View>{childrenList.map(renderChildItem)}</View>
        <TouchableOpacity
          style={styles.btn_outline}
          activeOpacity={0.9}
          onPress={() => onChildAddition()}
        >
          <View style={styles.btnView}>
            <CustomIonicons
              name="add-outline"
              size={24}
              color="#666"
              style={styles.icon}
            />
            <Text style={styles.buttonText}>Add Child</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.horizontal_line} />
      </View>
    );
  }

  function readerProfiles(readerList) {
    return (
      <View
        style={[styles.headContainer, { marginTop: 80, marginBottom: 120 }]}
      >
        <Text style={styles.title}>Reader Profile</Text>
        <View>{readerList.map(renderReaderItem)}</View>
        <TouchableOpacity
          style={styles.btn_outline}
          activeOpacity={0.9}
          onPress={() => {
            navigation.navigate("InviteReader");
          }}
        >
          <View style={styles.btnView}>
            <CustomIonicons
              name="add-outline"
              size={24}
              color="#666"
              style={styles.icon}
            />
            <Text style={styles.buttonText}>Add Reader</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  function suitableImage(item) {
    var pic = null,
      userPhoto;
    if (item.AvatarID != 1 && item.AvatarID != null) {
      pic = userImagePath + item.AvatarID;
      userPhoto = { uri: pic };
    } else {
      userPhoto = icons.user_icon;
    }
    return userPhoto;
  }

  function suitableFamilyImage() {
    var pic = null,
      userPhoto;
    if (
      familyAdminData.FamilyAvatarID != 1 &&
      familyAdminData.FamilyAvatarID != null
    ) {
      pic = userImagePath + familyAdminData.FamilyAvatarID;
      userPhoto = { uri: pic };
    } else {
      userPhoto = icons.family_icon;
    }
    return userPhoto;
  }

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
              {familyProfile()}
              {childrenProfiles(childrenList)}
              {readerProfiles(readerItem)}
            </View>
          </ScrollView>
          <ConfirmationDialog
            visible={showSkipDialog}
            title={Strings.familyDetailsFlow.familyDetails.text10}
            description={Strings.familyDetailsFlow.familyDetails.text12}
            onContinue={confirmSkip}
            onCancel={() => setShowSkipDialog(false)}
          />
        </SafeAreaView>
      </ImageBackground>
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
  containerViewFam: {
    width: "100%",
    marginVertical: 8,
    paddingHorizontal: 8,
    flex: 1,
    borderRadius: 12,
    // ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.blue_background,
    zIndex: 0,
    Blur: 20,
  },
  containerView: {
    width: isTablet() ? "100%" : "140%",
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
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,

    width: "70%",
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
    width: "60%",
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
    width: isTablet() ? "100%" : "80%",
    maxWidth: isTablet() ? "100%" : "80%",
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
    alignSelf: "center",
  },
  editButton: {
    alignSelf: "flex-end",
    marginTop: 10,
    //  paddingRight: 24,
  },
  editImg: {
    width: 15,
    height: 15,
  },
  profileIconContainer: {
    alignItems: "center",
    paddingBottom: 10,
  },
  profileIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#f0f8ff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#e3f2fd",
    overflow: "hidden",
  },
  familyImg: {
    width: 66,
    height: 66,
    borderRadius: 33,
    resizeMode: "cover",
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
    resizeMode: "cover",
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
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoContainerFam: {
    width: isTablet() ? "97%" : "92%",
  },
  infoContainerCR: {
    width: isTablet() ? "48%" : "45%",
    marginLeft: 12,
    marginRight: 4,
  },
  infoContainerRight: {
    width: isTablet() ? "48%" : "45%",
    marginRight: 12,
    marginLeft: 4,
  },
  infoContainerAge: {
    width: isTablet() ? "97%" : "93%",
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
    fontSize: 14,
    color: "#666768",
    fontWeight: "400",
  },
  fieldValue: {
    fontSize: 16,
    color: "#1A1A1D",
    fontWeight: "600",
  },
  userItem: {
    borderRadius: SIZES.radius,
    paddingHorizontal: SIZES.paddingLow,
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

  infoFieldsContainer: {
    // flex: 1,
    // alignItems: "center",
    width: "100%",
  },

  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    //  marginBottom: SIZES.margin,
  },
  btn_outline: {
    marginTop: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.newUI.blueButton,

    height: 56,
    width: isTablet() ? "100%" : "140%", // ? 620 : 340,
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
    marginTop: 24,
    marginBottom: 24,
  },
});

export default FamilyTreeProfiles;
