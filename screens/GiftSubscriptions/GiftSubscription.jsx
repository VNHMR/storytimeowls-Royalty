import React, { useEffect, useState } from 'react';
import {
  View,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { isTablet } from "../../utils/responsive";
import { typography } from "../../constants/theme/theme";
import { COLORS, FONTS, icons } from "../../constants";
import InfoModal from "./components/InfoModal";
import Strings from "../../services/strings";
import PurchasedGiftList from './components/PurchasedGiftList';
import NoGiftsScreen from './components/NoGiftsScreen';
import Headers from "../../components/Headers";
import coreService from "../../services/coreService";
import common from "../../services/common";

const GiftSubscription = () => {
  const [gifts, setGifts] = useState(null); // null = loading, [] = no gifts, [..] = gifts
  const [giftsFC, setGiftsFC] = useState(null);
  const [acceptedGifts, setAcceptedGifts] = useState(null);
  const [unSendGift, setUnSendGift] = useState(null);
  const [redeemedGifts, setRedeemedGifts] = useState(null);
  const [unRedeemedGifts, setUnredeemedGifts] = useState(null);
  // const [deviceResolution, setDeviceResolution] = useState(null);
  const [connFamiliesGift, setConnFamiliesGift] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [infoPosition, setInfoPosition] = useState({ top: 60 });
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [adminData, setAdminData] = useState([]);
  // const [isAdmin, setIsAdmin] = useState(false);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();
  const screenHeading = Strings.buyGiftScreen.giftSubscription.title;
  const [completeList, setCompleteList] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [
      loggedUser,
      loggedUserData,
      resolution,
    ] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
      //  common.getAsyncVal("RESOLUTION"),           
    ]);
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    //  setDeviceResolution(resolution);

    await getFamilyAdmin(loggedUserData, loggedUser);
    await getAllGifts(loggedUserData, loggedUser);
  }

  useFocusEffect(
    React.useCallback(() => {
      if (userData && userData.Email && logUser && logUser.token) {

        getAllGifts(userData, logUser);
      }
    }, [userData, logUser])
  );

  const getFamilyAdmin = async (loggedUserData, loggedUser) => {
    try {
      const res = await coreService.getFamily(
        loggedUser.token,
        loggedUserData.FamilyID
      );
      const familyAdmin = res.data[0];
      setAdminData(familyAdmin);
      common.setAsyncVal("FamilyAdminData", familyAdmin);
      console.log(
        "------------------------FamilyAdminData PurchasedGiftList:",
        familyAdmin
      );
      // if(loggedUserData.UserTypeID == "1" || loggedUserData.UserTypeID == "2"){
      //   setIsAdmin(true);
      // } 
    } catch (err) {
      console.log("ERROR getFamilyAdmin :" + err);
    }
  };

  const getAllGifts = async (loggedUserData, loggedUser) => {
    try {
      setIsReady(false);
      const allData = [];
      const incoming = await getAllIncomingGiftSubs(loggedUserData.Email, loggedUser.token, loggedUserData.FamilyID);
      const unsent = await getUnSendGiftSubs(loggedUserData.UserID, loggedUser.token);
      const redeemed = await getRedeemedPurchasedGifts(loggedUserData.UserID, loggedUser.token);
      const unredeemed = await getUnredeemedPurchasedGifts(loggedUserData.UserID, loggedUser.token);
      const familyConnGifts = await fetchFamilyConnSentGifts(loggedUser.token, loggedUserData.UserID, loggedUserData.FamilyID);

      allData.push(...incoming, ...unsent, ...redeemed, ...unredeemed, ...familyConnGifts);
      console.log("allData :" + allData);
      setCompleteList(allData);
      setIsReady(true);
    } catch (err) {
      console.log("ERROR getAllGifts :" + err);
      setIsReady(true); // Set ready even on error to show UI
    }
  };

  const onBack = () => {
    navigation.goBack();
  };

  // Handler to be called from Header's info icon
  const handleInfo = (event) => {
    // event.nativeEvent.layout.y + event.nativeEvent.layout.height + offset
    if (event && event.nativeEvent && event.nativeEvent.layout) {
      setInfoPosition({
        top: event.nativeEvent.layout.y + event.nativeEvent.layout.height + 5,
      });
    }
    setShowInfo(true);
  };

  const getReceivedGiftsFC = async (familyID, token) => {
    try {
      const res = await coreService.getReceivedGifts(familyID, token);
      const giftRecords = res.data;
      // console.log("++++++++++++++++++++++++++++++++++++++++++++++    getReceivedGifts:", giftRecords);
      // setGiftsFC(giftRecords);    

      return giftRecords;
    } catch (err) {
      console.log("ERROR getAllIncomingGiftSubs:", err);
      return [];
    }
  };

  const getAllIncomingGiftSubs = async (Email, token, familyID) => {
    try {
      const res = await coreService.getReceivedGiftSubs(Email, token);
      const giftRecords = res.data;

      //  const redeemedGifts = giftRecords.filter((key) => key.RedemptionStatus == "2" || key.RedemptionStatus == "3");
      const unredeemedGifts = giftRecords.filter((key) => key.RedemptionStatus == "1");
      setGifts(unredeemedGifts);
      // setAcceptedGifts(redeemedGifts);
      const resFC = await getReceivedGiftsFC(familyID, token);
      setAcceptedGifts(resFC);      // SENDING SUBSCRIPTION TABLE'S DATA RATHER THAN GIFT SUBSCRIPTION

      const allAcceptedGifts = [];
      allAcceptedGifts.push(...resFC, ...unredeemedGifts);
      return allAcceptedGifts;
    } catch (err) {
      console.log("ERROR getAllIncomingGiftSubs:", err);
      return [];
    }
  };

  const getUnSendGiftSubs = async (UserID, token) => {
    try {
      const res = await coreService.getUnSendGiftSubs(UserID, token);
      setUnSendGift(res.data);
      return res.data;
    } catch (err) {
      console.log("ERROR getUnSendGiftSubs:", err);
      return [];
    }
  };

  const getRedeemedPurchasedGifts = async (UserID, token) => {
    try {
      const res = await coreService.getRedeemedPurchasedGifts(UserID, token);
      const giftRecords = res.data.data;
      setRedeemedGifts(giftRecords);
      return giftRecords;
    } catch (err) {
      console.log("ERROR getRedeemedPurchasedGifts:", err);
      return [];
    }
  };

  const getUnredeemedPurchasedGifts = async (UserID, token) => {
    try {
      const res = await coreService.getUnredeemedPurchasedGifts(UserID, token);
      const giftRecords = res.data.data;
      setUnredeemedGifts(res.data.data);
      return giftRecords;
    } catch (err) {
      console.log("ERROR getUnredeemedPurchasedGifts:", err);
      return [];
    }
  };

  const fetchFamilyConnSentGifts = async (token, userID, familyID) => {
    var familyConnSentGifts = [];
    await coreService
      .getAllSentGiftSubs(token, userID) // .getFCTokensCountOnSubs(token, userID, familyID)
      .then((FC_subs) => {

        if (adminData) {
          var filterFC_subs = FC_subs.data.filter(
            (obj) => obj.FamilyID != familyID
          );
          setConnFamiliesGift(filterFC_subs);
          familyConnSentGifts = filterFC_subs;
        } else {
          setConnFamiliesGift(FC_subs.data);
          familyConnSentGifts = FC_subs.data;

        }
      });
    return familyConnSentGifts;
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
          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.inner_container}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={100}
            enableResetScrollToCoords={false}
            keyboardOpeningTime={0}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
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
              <Headers heading={screenHeading} onBack={onBack} onInfo={handleInfo} />

              {isReady ?
                <View style={styles.space}>
                  {(completeList.length > 0) ? (
                    <PurchasedGiftList
                      gifts={gifts}
                      acceptedGifts={acceptedGifts}
                      unSendGifts={unSendGift}
                      redeemedGifts={redeemedGifts}
                      unRedeemedGifts={unRedeemedGifts}
                      connFamiliesGift={connFamiliesGift}
                    />
                  ) : (
                    <NoGiftsScreen />
                  )}
                </View>
                : <></>}
              {showInfo && (
                <InfoModal
                  setShowInfo={setShowInfo}
                  infoPosition={infoPosition}
                />
              )}
            </View>
          </KeyboardAwareScrollView>
          <View style={{ margin: 20 }} >
            <Text style={styles.bottomText}>{Strings.buyGiftScreen.giftSubscription.buyGift}</Text>
            <TouchableOpacity
              style={[!isLandscape ? styles.btn_family : styles.btn_family_landscape]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate("FamilyList")} >
              <Text style={styles.btnText}>Buy Gifts</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>

      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default GiftSubscription;
const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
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
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container_main: {
    flex: 1,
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
    width: "60%",
    alignSelf: "center",
  },
  space: {
    marginTop: 16,
  },
  h_line: {
    height: 1,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.h_d_line,
    width: "100%",
    marginTop: 20,
  },
  text: {
    marginTop: 28,
    fontFamily: typography.fontFamily.bold,
    fontSize: 16,
    color: COLORS.text2,
  },
  btn_family: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  btn_family_landscape: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  btnText: { ...FONTS.h3_1, color: COLORS.white },
  bottomText: { fontSize: 16, fontFamily: typography.fontFamilySecondary.semibold, color: COLORS.black, marginBottom: 16, alignSelf: "center" },

});