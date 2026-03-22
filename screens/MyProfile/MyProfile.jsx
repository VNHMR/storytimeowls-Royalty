import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageBackground,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import Ionicons from "react-native-vector-icons/Ionicons";
import common from "../../services/common";
import config from "../../config.json";
import Heading from "../../components/Heading";

const MyProfile = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  
  const [userData, setUserData] = useState(null);
  const [loggedUser, setLoggedUser] = useState(null);
  const [familyDetails, setFamilyDetails] = useState([]);
  const hasLoadedData = useRef(false);

  useEffect(() => {
    fetchUserData();
    hasLoadedData.current = true;
  }, []);

  // Refresh data when screen comes into focus (after editing)
  useFocusEffect(
    React.useCallback(() => {
      // Only refresh if we've already loaded data once (prevents infinite loops)
      if (hasLoadedData.current) {
        fetchUserData();
      }
    }, [])
  );

  const fetchUserData = async () => {
    try {
      const [loggedUserData, loggedUserInfo] = await Promise.all([
        common.getAsyncVal("LoggedUserData"),
        common.getAsyncVal("LoggedUser"),
      ]);
      setUserData(loggedUserData);
      setLoggedUser(loggedUserInfo);
      console.log("loggedUserData", loggedUserData);
      console.log("loggedUserInfo", loggedUserInfo);

      var allFamilyDetailsData = await common.getAsyncVal("FamilyDetails");

      const loggedUserFamilyDetailData = allFamilyDetailsData.filter(
        (familyDetailData) => familyDetailData.MemberUserID == loggedUserData.UserID
      );
      console.log("loggedUserFamilyDetailData", loggedUserFamilyDetailData[0]);
      setFamilyDetails(loggedUserFamilyDetailData[0]);


    } catch (error) {
      console.log("Error fetching user data:", error);
    }
  };

  const getUserPhoto = () => {
    if (userData) {
      if (userData.AvatarID != 1 && userData.AvatarID != null) {
        const pic = userImagePath + userData.AvatarID;
        return { uri: pic };
      } else {
        return icons.user_icon || require("../../assets/icons/user_icon.png");
      }
    }
    return icons.user_icon || require("../../assets/icons/user_icon.png");
  };

  // const getAge = (dob) => {
  //   if (!dob) return "";
  //   const birthDate = new Date(dob);
  //   const today = new Date();
  //   let age = today.getFullYear() - birthDate.getFullYear();
  //   const monthDiff = today.getMonth() - birthDate.getMonth();
  //   if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
  //     age--;
  //   }
  //   return age.toString();
  // };
  const getNickName = () => {
    if (familyDetails?.NickName && familyDetails?.NickName != "null" && familyDetails?.NickName != null) {
      return familyDetails?.NickName;
    }
    return "";
  };

  const getAge = () => {
    if (userData?.UserAge && userData.UserAge !== null && userData.UserAge !== "null") {
      return userData.UserAge.toString();
    }
    return "";
  };

  // Phone formatting disabled
  // const getPhone = () => {
  //   if (userData?.Mobile && userData.Mobile !== null && userData.Mobile !== "null" && userData.Mobile !== "") {
  //     // Format phone number if it's 10 digits
  //     const phone = userData.Mobile.replace(/\D/g, ''); // Remove non-digits
  //     if (phone.length === 10) {
  //       return `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6)}`;
  //     }
  //     return userData.Mobile; // Return as-is if not 10 digits
  //   }
  //   return "";
  // };

  const onBack = () => {
    navigation.goBack();
  };

  const onEdit = () => {
    navigation.navigate("EditMyProfile", { userData });
  };

  const renderInfoField = (label, value, isEditable = false) => (
    <View style={[styles.infoContainer, isEditable ? styles.editableField : null]}>
      <View style={styles.fieldHeader}>
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.signup_background || require("../../assets/images/sign-up_bg.jpg")}
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{
          transform: [{ scale: 1 }],
        }}
      >
        <SafeAreaView style={styles.safe_area}>
        <View style={styles.white_overlay} />
        <View style={[
          styles.headerContainer,
          !isLandscape
            ? !isTablet()
              ? styles.headerContainerPortrait
              : styles.headerContainerTablet
            : !isTablet()
            ? styles.headerContainerLandscape
            : styles.headerContainerLandscapeTablet
        ]}>
          <Heading heading="My Profile" onBack={onBack} />
        </View>
        <ScrollView
          style={{ flex: 1 }}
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
          <View style={styles.containerView}>
            <View style={styles.profileSection}>
               {/* Profile Picture */}
               <TouchableOpacity
                 style={styles.editButton}
                 onPress={onEdit}
               >
                 <Image
                   style={styles.editImg}
                   source={icons.edit_icon2 || require("../../assets/icons/edit_icon2.png")}
                   resizeMode="contain"
                 />
               </TouchableOpacity>
               <View style={styles.profileIconContainer}>
                 <View style={styles.profileIcon}>
                   <Image
                     source={getUserPhoto()}
                     style={styles.profileImage}
                   />
                 </View>
               </View>

              {/* Information Fields */}
              <View style={styles.fieldsContainer}>
                {renderInfoField("Full name", userData?.FullName, true)}
                {renderInfoField("Email address", userData?.Email)}
                {renderInfoField("Phone number", userData?.Mobile)}
                {renderInfoField("Age", getAge())}
                {renderInfoField("Nick name", getNickName())}
              </View>
            </View>
          </View>
        </ScrollView>
        </SafeAreaView>
        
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
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.white_overlay,
    zIndex: 0,
  },
  headerContainer: {
    paddingTop: 20,
    paddingBottom: 10,
  },
  headerContainerPortrait: {
    paddingLeft: 24,
    paddingRight: 16,
  },
  headerContainerTablet: {
    paddingLeft: 24,
    paddingRight: 16,
  },
  headerContainerLandscape: {
    paddingLeft: 20,
    paddingRight: 16,
  },
  headerContainerLandscapeTablet: {
    paddingLeft: 25,
    paddingRight: 16,
  },
  inner_container: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    justifyContent: "flex-start",
    flexGrow: 1,
  },
  inner_container_tablet: {
    width: "70%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    gap: 50,
    alignSelf: "center",
    justifyContent: "center",
    flexGrow: 1,
  },
  inner_container_landscape: {
    width: "80%",
    gap: 15,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "70%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    flexGrow: 1,
    justifyContent: "space-between",
    alignSelf: "center",
  },
  containerView: {
    marginVertical: 24,
    paddingHorizontal: 8,
    flex: 1,
    backgroundColor: COLORS.newUI.blue_background,
    borderRadius: 12,
    zIndex: 0,
    Blur: 20,
  },
  profileSection: {
    padding: 20,
    position: "relative",
  },
  profileIconContainer: {
    display: "flex",
    width: 72,
    height: 72,
    padding: 16,
    paddingHorizontal: 8,
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    alignSelf: "center",
    marginBottom: 20,
  },
  editButton: {
    position: "absolute",
    top: 20,
    right: 20,
    zIndex: 10,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 12,
    padding: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  editImg: {
    width: 20,
    height: 20,
  },
  profileIcon: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  profileImage: {
    width: 72,
    height: 72,
    borderRadius: 99,
  },
  fieldsContainer: {
    padding: 12,
  },
  infoContainer: {
    backgroundColor: COLORS.newUI.white,
    padding: 16,
    marginBottom: 12,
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
  editableField: {
    borderWidth: 1,
    borderColor: COLORS.newUI.blueButton,
  },
  fieldHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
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
});

export default MyProfile;
