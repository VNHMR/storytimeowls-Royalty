import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  ScrollView,
  Image,
  BackHandler,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import Orientation from "react-native-orientation-locker";
import config from "../../config.json";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import SelectChildModal from "../HomeScreen/components/SelectChildModal";
import ParentalGateway from "../../components/ParentalGateway";
import ParentalControlMathChallengeModal from "../ParentalControlMathChallengeModal";
import common from "../../services/common";
import coreService from "../../services/coreService";
import ParentalGatewayChildsView from "../../components/ParentalGatewayChildsView";
import { Platform } from "react-native";

const ChildsView = ({ route }) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const { childDetails } = route.params || {};
  const navigation = useNavigation();
  const [showSelectChildModal, setShowSelectChildModal] = useState(false);
  const [showParentalGateway, setShowParentalGateway] = useState(false);
  const [familyAdmin, setFamilyAdmin] = useState(null);

  const userImagePath = config.rapidServerPath + config.UserImagePath;

  const fetchData = async () => {
    try {
      console.log("🔄 Starting to fetch family admin data...");

      const user = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      if (!user || !userDetails) {
        console.log("User data not available");
        setFamilyAdmin(null);
        return;
      }

      const familyAdminResponse = await coreService.getFamily(
        user.token,
        userDetails.FamilyID
      );

      if (
        familyAdminResponse &&
        familyAdminResponse.data &&
        familyAdminResponse.data.length > 0
      ) {
        console.log("familyAdmin------>", familyAdminResponse.data[0]);
        setFamilyAdmin(familyAdminResponse.data[0]);
      } else {
        console.log("No family admin data found");
        setFamilyAdmin(null);
      }
    } catch (error) {
      console.error("Error fetching family admin data:", error);
      setFamilyAdmin(null);
    } finally {
      console.log("✅ Finished fetching family admin data");
    }
  }; // ✅ Proper useCallback with empty dependencies

  useEffect(() => {
    Orientation.lockToLandscape();
  }, []);
  // ✅ Initial data loading - run once on mount
  useEffect(() => {
    fetchData();
  }, []); // ✅ Include fetchData in dependencies

  // ✅ Screen focus effect - refresh data when screen comes into focus
  // useFocusEffect(
  //   useCallback(() => {
  //     fetchData();
  //   }, []) // ✅ Include fetchData in dependencies
  // );

  // Handle mobile back button press - only when this screen is focused
  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        console.log("🚀 Mobile back button pressed on ChildsView!");
        handleBackButtonPress();
        return true; // Prevent default back action
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction
      );

      return () => {
        console.log("🚀 Removing back handler from ChildsView");
        backHandler.remove();
      };
    }, []) // ✅ Include dependencies
  );

  const handleOpenSelectChildModal = () => {
    setShowSelectChildModal(true);
  };

  const handleCloseSelectChildModal = () => {
    setShowSelectChildModal(false);
  };

  const handleSelectChild = (selectedChild) => {
    // Navigate to ChildsView with the new child details
    // Orientation.lockToLandscape();
    handleCloseSelectChildModal();
    navigation.replace("ChildsView", { childDetails: selectedChild });
  };

  const handleBackButtonPress = () => {
    console.log("🚀 Back button pressed!");
    // console.log("🚀 Current showParentalGateway state:", showParentalGateway);
    console.log("🚀 Family Admin PIN:", familyAdmin?.PIN);
    // console.log("🚀 PIN Length:", familyAdmin?.PIN?.length);
    // console.log(
    //   "🚀 Will show PIN modal:",
    //   familyAdmin && familyAdmin.PIN && familyAdmin.PIN.length > 0
    // );
    setShowParentalGateway(true);
    console.log("🚀 Setting showParentalGateway to true");
  };

  const handleParentalGatewayClosed = () => {
    console.log("🚀 Parental gateway closed");
    setShowParentalGateway(false);
  };

  const handleCorrectPIN = () => {
    // console.log("🚀 Correct PIN entered, going back");
    setShowParentalGateway(false);
    Orientation.unlockAllOrientations();
    navigation.reset({
      index: 0,
      routes: [{ name: "HomeScreen" }],
    });
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.home_background}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <SafeAreaView style={styles.safe_area}>
          <View style={styles.overlay} pointerEvents="none" />
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              // console.log("🚀 Back button onPress triggered");
              handleBackButtonPress();
            }}
          >
            <Image source={icons.back_icon1} style={styles.backIcon} />
          </TouchableOpacity>

          {/* Back Button - Positioned at top left */}

          {/* Switch Profile Button - Positioned at bottom right */}
          <TouchableOpacity
            style={styles.switchProfileButton}
            onPress={handleOpenSelectChildModal}
          >
            <Image
              source={icons.switch_profile}
              style={styles.switchProfileIcon}
            />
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
              {childDetails ? (
                <>
                  <View style={styles.childImageContainer}>
                    {childDetails.AvatarID ? (
                      <Image
                        source={{
                          uri: userImagePath + childDetails.AvatarID.trim(),
                        }}
                        style={styles.childImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.defaultChildImage}>
                        <Text style={styles.defaultChildInitial}>
                          {childDetails.FullName &&
                            childDetails.FullName.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.title}>
                    {childDetails.NickName
                      ? childDetails.NickName
                      : childDetails.FullName.split(" ")[0]}
                  </Text>

                  {/* Icons Row */}
                  <View style={styles.iconsRow}>
                    <TouchableOpacity
                      style={styles.iconContainer}
                      onPress={() => {
                        // Orientation is already locked, no need to lock again
                        navigation.navigate("ChildsViewBookshelf", {
                          childDetails: childDetails,
                        });
                      }}
                    >
                      <View style={styles.iconBackground}>
                        <Image
                          source={icons.bookshelves}
                          style={styles.iconImage2}
                        />
                      </View>
                      <Text style={styles.iconLabel}>Bookshelf</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.iconContainer}
                      onPress={() => {
                        // Orientation is already locked, no need to lock again
                        navigation.navigate("ChildsViewFavourites", {
                          childDetails: childDetails,
                        });
                      }}
                    >
                      <View style={styles.iconBackground}>
                        <Image
                          source={icons.favorite}
                          style={styles.iconImage}
                        />
                      </View>
                      <Text style={styles.iconLabel}>Favorites</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.title}>Child's View</Text>
                  <Text style={styles.subtitle}>No child selected</Text>
                </>
              )}
            </View>
          </ScrollView>

          {/* Select Child Modal */}
          <SelectChildModal
            visible={showSelectChildModal}
            onClose={handleCloseSelectChildModal}
            onSelectChild={handleSelectChild}
            excludeChildId={childDetails?.MemberUserID}
            childsView={true}
          />

          {/* Conditional Parental Control Modal */}
          {familyAdmin && familyAdmin.PIN && familyAdmin.PIN.length > 0 ? (
            /* Show PIN-based parental gateway */
            <ParentalGatewayChildsView
              isVisible={showParentalGateway}
              ModalClosed={handleParentalGatewayClosed}
              onCorrectPIN={() => handleCorrectPIN()}
              excludeChildId={childDetails?.MemberUserID}
              Purchase={false}
              childDetails={childDetails}
            />
          ) : (
            /* Show math challenge modal */
            <ParentalControlMathChallengeModal
              isVisible={showParentalGateway}
              ModalClosed={handleParentalGatewayClosed}
              onCorrectAnswer={() => handleCorrectPIN()}
              opeStatus={1}
            />
          )}
        </SafeAreaView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ChildsView;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
    marginTop: -20,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.2)",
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
    zIndex: 100,
    elevation: 10, // For Android
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  switchProfileButton: {
    position: "absolute",
    bottom: Platform.OS === "android" ? isTablet() ? 60 : 20 : 20,
    right: Platform.OS === "android" ? 50 : 20,
    width: 80,
    height: 80,
    borderRadius: 99,
    backgroundColor: COLORS.lightBlue4,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
    elevation: 10, // For Android
  },
  switchProfileIcon: {
    width: 56,
    height: 44,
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
    color: COLORS.white,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    marginBottom: 16,
    textAlign: "center",
  },
  subtitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: typography.fontFamily.medium,
    textAlign: "center",
    opacity: 0.9,
  },
  childImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 99,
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
    backgroundColor: COLORS.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  defaultChildInitial: {
    color: COLORS.gray,
    fontSize: 30,
    fontWeight: "bold",
  },
  childInfoContainer: {
    marginTop: 20,
    width: "100%",
    paddingHorizontal: 20,
  },
  infoText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamily.medium,
    marginBottom: 8,
  },
  iconsRow: {
    flexDirection: "row",
    gap: -100,
    width: "100%",
    marginTop: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    alignItems: "center",
    width: "45%", // Adjust as needed for spacing
    zIndex: 1,
    elevation: 1, // For Android
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 28,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },
  iconImage: {
    width: 140,
    height: 70,
    resizeMode: "contain",
  },
  iconImage2: {
    width: 140,
    height: 90,
    resizeMode: "contain",
  },
  iconLabel: {
    color: COLORS.white,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    marginTop: 10,
  },
});
