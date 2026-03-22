import React, { useState, useEffect } from "react";
import { Image } from "react-native-elements";
import { icons, COLORS } from "../constants";
import {
  StyleSheet,
  TouchableHighlight,
  Text,
  View,
  TouchableOpacity,
  Pressable,
  useWindowDimensions,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import Orientation from "react-native-orientation-locker";
import { SafeAreaView } from "react-native-safe-area-context";
import { ImageBackground } from "react-native";
import { BlurView } from "@react-native-community/blur";
import Strings from "../services/strings";
import { userTypeFamily, userTypeGuest } from "../constants/imagesUrls";
import { typography } from "../constants/theme/theme";
import { isTablet } from "../utils/responsive";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import common from "../services/common";
import coreService from "../services/coreService";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import configure from "../config.json";
import RNFS from "react-native-fs";

const UserType = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const handleCreateAccount = () => {
    const params = {
      navigateToGiftScreenPurchase: false,
      userEmail: null,
    };
    navigation.navigate("MultiStepper", params);
  };
  const handleLogin = () => {
    navigation.navigate("SignIn");
  };
  const handleContinue = async () => {
    await clearData();  // Clear data only if user is logged in ISSUE#236
    navigation.navigate("Buygift");
  };

  const clearData = async () => {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      if (loggedUser || loggedUserData) {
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
        // await cleanStorage();
      }
    } catch (error) {
      console.log("Error-", error);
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

  return (
    <ImageBackground
      source={icons.background}
      resizeMode="cover"
      style={styles.bg_img}
    >
      <SafeAreaView style={styles.safe_area}>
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
          <Text style={styles.head}>{Strings.userType.title}</Text>
          <View style={styles.img_container}>
            <BlurView style={styles.blur_bg} blurType="light" blurAmount={3} />

            <View style={styles.container_family}>
              <View style={styles.text_img_container}>
                <Text style={styles.card_text}>
                  {Strings.userType.family.title}
                </Text>
                {userTypeFamily ? (
                  <Image
                    source={userTypeFamily}
                    style={styles.image_family}
                    resizeMode="contain"
                  />
                ) : (
                  <ActivityIndicator
                    size={"small"}
                    color={COLORS.progressBar}
                  />
                )}
              </View>
              <TouchableOpacity
                style={
                  !isLandscape ? styles.btn_family : styles.btn_family_landscape
                }
                activeOpacity={0.8}
                onPress={() => handleCreateAccount()}
              >
                <Text style={styles.buttonText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View
            style={
              // !isLandscape
              // ?
              styles.img_container
              // : styles.img_container_landscape
            }
          >
            <BlurView style={styles.blur_bg} blurType="light" blurAmount={3} />

            <View style={styles.container_family}>
              <View style={styles.text_img_container}>
                <Text style={styles.card_text}>
                  {Strings.userType.guest.title}
                </Text>
                {userTypeGuest ? (
                  <Image
                    source={userTypeGuest}
                    style={styles.image_guest}
                    resizeMode="contain"
                  />
                ) : (
                  <ActivityIndicator
                    size={"small"}
                    color={COLORS.progressBar}
                  />
                )}
              </View>
              <TouchableOpacity
                style={
                  !isLandscape ? styles.btn_guest : styles.btn_guest_landscape
                }
                activeOpacity={0.8}
                onPress={() => {
                  handleContinue();
                }}
              >
                <Text style={styles.buttonText}>Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.account_exist}>Already have an account ?</Text>
          <TouchableOpacity onPress={() => handleLogin()} activeOpacity={0.75}>
            <Text style={styles.sign_in}>Sign In</Text>
          </TouchableOpacity>
          {/* </View> */}
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default UserType;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  safe_area: {
    flex: 1,
  },
  head: {
    textAlign: "center",
    fontSize: 32,
    color: COLORS.white,
    fontFamily: typography.fontFamily.bold,
    marginTop: 32,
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
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    marginTop: 38,
  },
  inner_container_landscape: {
    width: "60%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "50%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
  },
  text_img_container: {
    flexGrow: 1,
    alignItems: "center",
  },
  container_family: {
    flex: 1,
    padding: 12,
    gap: 10,
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
  },
  card_text: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
    lineHeight: 24,
  },
  image_family: {
    width: 130,
    height: 92,
    marginTop: 12,
  },
  image_guest: {
    width: 180,
    height: 92,
  },
  img_container: {
    width: "100%",
    borderRadius: 16,
    marginTop: 24,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  img_container_landscape: {
    width: "70%",

    borderRadius: 16,
    marginTop: 24,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  blur_bg: {
    backgroundColor: "rgba(11, 15, 18, 0.35)",
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  btn_family: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  btn_family_landscape: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  btn_guest: {
    backgroundColor: "rgba(221, 100, 159, 1)",
    width: "100%",
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    marginTop: 15,
    borderRadius: 12,
  },
  btn_guest_landscape: {
    backgroundColor: "rgba(221, 100, 159, 1)",
    width: "100%",
    height: 56,

    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    marginTop: 50,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  account_exist: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 12,
  },
  sign_in: {
    color: COLORS.white,
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    lineHeight: 36,
    marginTop: 8,
    textDecorationLine: "underline",
  },
});
