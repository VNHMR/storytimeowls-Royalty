import React from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ScrollView,
  useWindowDimensions,
  Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
//import Ionicons from "react-native-vector-icons/Ionicons";
import CustomIonicons from "../../components/CustomIonicons";
import common from "../../services/common";
import coreService from "../../services/coreService";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { configure } from "@react-native-community/netinfo";
import RNFS from "react-native-fs";
import { red } from "react-native-reanimated/lib/typescript/Colors";

const MenuScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const handleMenuAction = (action) => {
    switch (action) {
      case "profile":
        // Navigate to profile screen
        navigation.navigate("MyProfile");
        break;
      case "subscription":
        // Navigate to subscription screen
        navigation.navigate("FamilySubscritpionScreen");
        break;
      case "settings":
        // Navigate to settings screen
        navigation.navigate("SettingsScreen");
        break;
      case "help":
        // Navigate to help screen
        navigation.navigate("HelpScreen");
        break;
      case "logout":
        handleLogout();
        break;
      default:
        break;
    }
  };
  var cleanStorage = async () => {
    await coreService.getAllBooks().then((res) => {
      res.filter(async (obj) => {
        var pagesLocalFolder =
          "file://" +
          RNBackgroundDownloader.directories.documents +
          configure.BookPhotos +
          obj.ImagePath +
          "/" +
          obj.Name;
        // console.log(pagesLocalFolder);
        await RNFS.exists(pagesLocalFolder).then((exists) => {
          //console.log("searchin for this", exists);
          if (exists) {
            RNFS.unlink(pagesLocalFolder);
          }
        });
      });
    });
  };
  const handleLogout = () => {
    Alert.alert("Logout", "Do you really want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: async () => {
          try {
            await common.removeKey("FamilyDetails");
            await common.removeKey("FamilyAdminData");
            await common.removeKey("FamilyConnections");
            await common.removeKey("ChildrenData");
            await common.removeKey("LoggedUser");
            await common.removeKey("LoggedUserData");
            await common.removeKey("CartData", []);
            await common.removeKey("SubscriptionCartData", []);
            await common.removeKey("FamilySubscription", []);
            await common.removeKey("IncomingGifts");
            await common.removeKey("IncomingRedeemedGifts");
            await common.removeKey("UnSendGifts");
            await common.removeKey("UnredeemedPurchasedGifts");
            await common.removeKey("RedeemedPurchasedGifts");
            await common.removeKey("familySetupReminderTime");
            await common.removeKey("AllAvatars");
            await common.removeKey("AllFamilyAvatars");
            await common.removeKey("ChildAvatars");
            await common.removeKey("FamilyAvatars");
            await common.removeKey("BookCoversVersion");
            await cleanStorage();

            // Reset navigation stack to prevent back navigation
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: "UserType" }],
              })
            );
          } catch (err) {
            console.log("Error-", err);
          } finally {
          }
        },
      },
    ]);
  };

  const menuItems = [
    {
      id: "profile",
      title: "My Profile",
      icon: "person-outline",
      color: COLORS.white,
    },
    {
      id: "subscription",
      title: "My Subscription",
      icon: "card-outline",
      color: COLORS.white,
    },
    {
      id: "settings",
      title: "Settings",
      icon: "settings-outline",
      color: COLORS.white,
    },
    {
      id: "help",
      title: "Help",
      icon: "help-circle-outline",
      color: COLORS.white,
    },
    {
      id: "logout",
      title: "Log out",
      icon: "log-out-outline",
      color: "#FF4444", // Red color for logout
    },
  ];

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.home_background}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <SafeAreaView style={styles.safe_area}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <CustomIonicons name="arrow-back" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Menu</Text>
            <View style={styles.headerSpacer} />
          </View>

          {/* Menu Items */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[
              !isLandscape
                ? !isTablet()
                  ? styles.container
                  : styles.containerTablet
                : !isTablet()
                ? styles.containerLandscape
                : styles.containerLandscapeTablet,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.menuContainer}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.menuItem,
                    index === menuItems.length - 1 && styles.lastMenuItem,
                  ]}
                  onPress={() => handleMenuAction(item.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuItemContent}>
                    <View style={styles.menuItemLeft}>
                      <View style={styles.iconContainer}>
                        <CustomIonicons
                          name={item.icon}
                          size={24}
                          color={item.color}
                        />
                      </View>
                      <Text
                        style={[styles.menuItemText, { color: item.color }]}
                      >
                        {item.title}
                      </Text>
                    </View>
                    <CustomIonicons
                      name="chevron-forward"
                      size={20}
                      color={COLORS.white}
                    />
                  </View>
                </TouchableOpacity>
              ))}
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
    marginTop: -20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 10,

    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
    textAlign: "center",
  },
  headerSpacer: {
    width: 40,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 100,
  },
  containerTablet: {
    paddingHorizontal: 40,
    paddingTop: 60,
    paddingBottom: 100,
    width: "70%",
    alignSelf: "center",
  },
  containerLandscape: {
    paddingHorizontal: 40,
    paddingTop: 20,
    paddingBottom: 100,
  },
  containerLandscapeTablet: {
    paddingHorizontal: 60,
    paddingTop: 40,
    paddingBottom: 100,
    width: "60%",
    alignSelf: "center",
  },
  menuContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 16,
    paddingVertical: 8,
    marginTop: 20,
  },
  menuItem: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.1)",
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuItemContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  menuItemText: {
    fontSize: 18,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.white,
    flex: 1,
  },
  bottomMenuContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 16,
    alignItems: "center",
    zIndex: 30,
    pointerEvents: "box-none",
  },
  bottomMenuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  menuIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});

export default MenuScreen;
