import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ImageBackground, FlatList, useWindowDimensions, Image, TouchableOpacity } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { COLORS, FONTS, SIZES, icons, images } from "../../constants";
import InfoModal from "./components/InfoModal";
import { useNavigation } from "@react-navigation/native";
import { isTablet } from "../../utils/responsive";
import { typography } from "../../constants/theme/theme";
import coreService from "../../services/coreService";
import Strings from "../../services/strings";
import common from "../../services/common";
import Headers from "../../components/Headers";
import config from "../../config.json";
import GiftSubscriptionModal from "../../components/GiftSubscriptionModal/GiftSubscriptionModal";

const FamilyList = () => {
  const navigation = useNavigation();
  const bgImage = require('../../assets/images/bg_img.jpg');
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [infoPosition, setInfoPosition] = useState({ top: 60 });
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [connFamily, setConnFamily] = useState([]);
  const [nonSubscribedFamilies, setNonSubscribedFamilies] = useState([]);
  const [newFC, setNewFC] = useState(false);
  const [showBtn, setShowBtn] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState();
  const [selectedFamily, setSelectedFamily] = useState(null);
  const [selectedFamilyId, setSelectedFamilyId] = useState(null);
  const [deviceResolution, setDeviceResolution] = useState(null);
  const screenHeading = Strings.buyGiftScreen.giftSubscription.title4;
  var [giftItem, setGiftItem] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    console.log("--------------------------FamilyList ~ GIFT-------------------------------", selectedFamilyId);
    const [
      loggedUser,
      loggedUserData,
      resolution,
      familyConnections
    ] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
      common.getAsyncVal("RESOLUTION"),
      common.getAsyncVal("FamilyConnections")
    ]);
    // console.log("🚀 loggedUser:", loggedUser);
    // console.log("🚀 loggedUserData:", loggedUserData);
    // console.log("🚀 FamilyConnections:", familyConnections);
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setDeviceResolution(resolution);
    setConnFamily(familyConnections);
    if (familyConnections && familyConnections.length > 0) {
      // Added fix for IAP
      const familyIDs = familyConnections.map(({ FamilyID }) => FamilyID);
      console.log("familyIDs- ", familyIDs);
      await getSubscribedConnFamilies(familyIDs, loggedUser.token, loggedUserData.FamilyID); // myFamily[0].FamilyID,          
    }

  }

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
  };

  const getSubscribedConnFamilies = async (familyIDs, token, AdminFamily) => {
    try {
      await coreService
        .getSubscribedConnectedFamiliesStatus(token, familyIDs)
        .then(async (res) => {
          const notSubscribed = res.data.notSubscribed;
          if (notSubscribed.length > 0) {

            const notSubscribedConnFamily = notSubscribed.filter(
              (family) => family.FamilyID !== AdminFamily
            );
            console.log("NotSubscribedFamilies - ", notSubscribedConnFamily);
            setNonSubscribedFamilies(notSubscribedConnFamily);
          }

          await common.setAsyncVal("NotSubscribedFamilies", notSubscribed);
          //  setNonSubscribedFamilies(res.data.notSubscribed);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  function FamilyData(connFamily) {
    return (
      <View style={styles.headContainer}>
        <Text style={styles.title}>Connected Families</Text>
        <FlatList
          data={connFamily}
          key={(item) => { item.FamilyDetailsID }
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={selectedFamilyId === item.FamilyID ? styles.containerViewSelected : styles.containerView}
              onPress={() => {
                console.log("SelectedFamily - ", item);
                setShowBtn(true);
                setSelectedFamily(item);
                setSelectedFamilyId(item.FamilyID);
              }}>

              <View style={styles.item}>
                <View style={styles.contentContainer} >
                  <View style={styles.iconCircle}>
                    <Image style={styles.iconCircle} resizeMode="contain"
                      source={
                        item.FamilyAvatarID && item.FamilyAvatarID != null
                          ? { uri: userImagePath + item.FamilyAvatarID }
                          : icons.family_icon
                      }
                    />
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.nameText}>{item.FamilyName}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    )
  }

  function newFamilyData() {
    return (
      <TouchableOpacity
        style={styles.headContainer}
        onPress={() => {
          console.log("Selected NEW Family - ");
          setShowBtn(true);
          setSelectedFamily(null);
          setSelectedFamilyId(null);
          setNewFC(true);
        }}>
        <Text style={styles.title}>New Family Connection</Text>
        <View style={(selectedFamilyId === null && newFC) ? styles.containerViewNewFCSelected : styles.containerViewNewFC} >

          <View style={styles.item}>
            <View style={styles.contentContainer}>
              <View style={styles.iconCircle}>
                <Image style={styles.iconCircle} resizeMode="contain"
                  source={icons.user_icon}
                />
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.nameText}>Add New Family</Text>
            </View>
          </View>
        </View>

      </TouchableOpacity>
    )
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
              <Headers heading={screenHeading} onBack={onBack} />
              <View>{FamilyData(nonSubscribedFamilies)}</View>
            </View>
            <View>{newFamilyData()}</View>
          </KeyboardAwareScrollView>
          {showBtn ?
            <View style={{
              //  alignItems: "baseline",
              //  position: 'absolute',
              margin: 20
            }}
            >
              <TouchableOpacity
                style={[!isLandscape ? styles.btn_family : styles.btn_family_landscape]}
                activeOpacity={0.8}
                onPress={() => {
                  setShowGiftModal(true);
                }
                }>
                <Text style={styles.btnText}>Purchase Gift</Text>
              </TouchableOpacity>
            </View> : <></>}
          {showGiftModal && (
            <GiftSubscriptionModal
              visible={showGiftModal}
              comingFrom={"GiftSubscription"}
              onClose={() => setShowGiftModal(false)}
              selectedFamilyId={selectedFamily ? selectedFamily.FamilyID : null}
            />
          )}
        </SafeAreaView>

      </ImageBackground>
    </SafeAreaProvider>

  );
};

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  headContainer: { flex: 1, paddingHorizontal: 16, paddingVertical: 8, },
  containerView: { padding: 8, borderRadius: SIZES.radius, backgroundColor: '#ffffff', marginBottom: 12 },
  containerViewSelected: {
    padding: 8, borderRadius: SIZES.radius, backgroundColor: '#D7EEFF',
    borderBlockColor: '#38ABFE', borderRadius: 1, marginBottom: 12
  },
  containerViewNewFC: { padding: 8, borderRadius: SIZES.radius, backgroundColor: '#ffffff', marginBottom: 12, marginHorizontal: 16 },
  containerViewNewFCSelected: {
    padding: 8, borderRadius: SIZES.radius, backgroundColor: '#D7EEFF',
    borderBlockColor: '#38ABFE', borderRadius: 1, marginBottom: 12, marginHorizontal: 16
  },
  titleCenter: { fontSize: 20, fontWeight: 'bold', marginBottom: 4, alignSelf: "center" },
  title: { fontSize: 20, fontFamily: typography.fontFamily.regular, color: COLORS.black, marginBottom: 8, alignSelf: "center" }, // fontWeight: 'bold',
  item: { padding: 12 },
  itemTitle: { fontSize: 18, fontFamily: typography.fontFamily.bold, color: COLORS.black, marginBottom: 6, }, // fontWeight: '700', letterSpacing: 1, 
  giftName: { fontSize: 16, fontFamily: typography.fontFamilySecondary.medium, color: COLORS.black, marginBottom: 6, },  // fontWeight: '500',
  giftDetails: { fontSize: 16, fontFamily: typography.fontFamilySecondary.regular, color: COLORS.black, marginBottom: 6, },  // fontWeight: '400', 
  bottomText: { fontSize: 16, fontFamily: typography.fontFamilySecondary.semibold, color: COLORS.black, marginBottom: 16, alignSelf: "center" },
  nameText: { fontSize: 16, fontFamily: typography.fontFamilySecondary.semibold, color: COLORS.black, marginTop: 16, alignSelf: "center" },

  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#A0A0A0',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    //  elevation: 5,
  },
  icon: { width: 32, height: 32 },
  //  title: { color: '#1A1A1D', fontSize: 20, fontWeight: 'bold', marginTop: 16, textAlign: 'center' },
  subtitle: { color: '#1A1A1D', fontSize: 16, fontWeight: 'bold', marginTop: 8, textAlign: 'center', paddingHorizontal: 24 },
  bottomContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#38ACFE',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: 343,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  homeIndicatorContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 8,
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 100,
    backgroundColor: '#999',
    opacity: 0.6,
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
    borderBottomWidth: 1,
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
});

export default FamilyList; 