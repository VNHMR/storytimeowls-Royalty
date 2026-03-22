import {
  Animated,
  DeviceEventEmitter,
  Dimensions,
  Image,
  ImageBackground,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  UIManager,
  useWindowDimensions,
  View,
} from "react-native";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { COLORS, icons } from "../../constants";
import Header from "../../components/CommonHeader";
import Booklist from "./components/Booklist";
import InfoModal from "./components/InfoModal";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import common from "../../services/common";
import coreService from "../../services/coreService";
import _ from "underscore";
import { isTablet } from "../../utils/responsive";
import Orientation from "react-native-orientation-locker";

const Bookshelves = () => {
  const [familyId, setFamilyId] = useState(null);
  const navigation = useNavigation();
  const [showInfo, setShowInfo] = useState(false);
  const [infoPosition, setInfoPosition] = useState({ top: 60 });
  const [books, setBooks] = useState([]);
  const [familyConnectionBooks, setFamilyConnectionBooks] = useState([]);
  const [connectedfamilies, setConnectedFamilies] = useState([]);
  const [myRecBooksFC, setMyRecBooksFC] = useState([]);
  const [userDetails, setUserDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { width, height } = useWindowDimensions();
  const [immediateLandscape, setImmediateLandscape] = useState(width > height);
  const isLandscape = width > height;
  const tablet = isTablet();
  // Immediate native orientation detection

  useEffect(
    () => {
      fetchData();
    }, []
  );

  useEffect(() => {
    Orientation.unlockAllOrientations();
  }, []);

  useEffect(() => {
    const subscription_success = DeviceEventEmitter.addListener(
      "PURCHASE_SUCCESS",
      async () => {
        await fetchBooks();
      }
    );
    return () => {
      subscription_success.remove();
    };
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const userData = await common.getAsyncVal("LoggedUser");
      const family = await common.getAsyncVal("FamilyAdminData");
      if(family.FamilyID){
        setFamilyId(family.FamilyID);
      }
      const userDetails = await common.getAsyncVal("LoggedUserData");
      console.log("userDetails", userDetails);
      setUserDetails(userDetails);

      const familyList = await coreService.getFamilyList(
        userData.token,
        userDetails.UserID
      );
      let filteredConnectedFamilyInfo = null;
      if (userDetails.UserTypeID === "3") {
        filteredConnectedFamilyInfo = familyList?.data;
      } else {
        filteredConnectedFamilyInfo = familyList?.data?.filter(
          (_f) => _f.FamilyID !== family.FamilyID
        );
      }
      console.log("CONNECTED FAMILIES---", filteredConnectedFamilyInfo);
      setConnectedFamilies(filteredConnectedFamilyInfo);
      if (familyList.data) {
        const familyIds = familyList.data.map((_f) => _f.FamilyID);
        const res = await coreService.getFamilyBookshelfSubs(
          familyIds,
          userData.token
        );
        const sortedBookList = _.sortBy(res.data, "Name");
        setBooks(sortedBookList);
        setFamilyConnectionBooks(sortedBookList);
        // Ensure family.FamilyID is included in allFamilyIds
        let allFamilyIds = familyIds.includes(family.FamilyID)
          ? familyIds
          : [...familyIds, family.FamilyID];

        const childrecordedBooks = await coreService.getRecordedBooksForChild(
          allFamilyIds,
          userDetails.UserID,
          userData.token
        );
        setMyRecBooksFC(childrecordedBooks.data);
      }
    } catch (err) {
      console.log("🚀 ~ fetchData ~ err:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBooks = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      const familyList = await coreService.getFamilyList(
        userData.token,
        userDetails.UserID
      );
      if (familyList.data) {
        const familyIds = familyList.data.map((_f) => _f.FamilyID);
        const res = await coreService.getFamilyBookshelfSubs(
          familyIds,
          userData.token
        );
        const sortedBookList = _.sortBy(res.data, "Name");
        setBooks(sortedBookList);
        // Also update familyConnectionBooks to maintain consistency
        setFamilyConnectionBooks(sortedBookList);
      }
    } catch (error) {
      console.log("🚀 ~ fetchBooks ~ error:", error);
    }
  };

  const onBack = () => {
    navigation.navigate("HomeScreen");
  };

  const onSearch = () => {
    navigation.navigate("BookshelvesSearch", {
      books: books,
      familyId: familyId,
    });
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
        <View style={styles.white_overlay}/>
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
            <Header
              onBack={onBack}
              onInfo={handleInfo}
              onSearch={onSearch}
              isSearch={true}
              isInfo={true}
              isTitle={true}
              title={Strings.bookShelves.head}
            />
            {isLoading ? (
              <View style={[styles.greenBirdContainer, { height: height - 150 }]}>
                <View style={styles.greenBirdCircle}>
                  <Image
                    source={icons.green_bird}
                    style={styles.greenBirdIcon}
                  />
                </View>
              </View>
            ) : (
              <>
                <View style={styles.space} />
                <View
                  style={
                    // !isLandscape
                    //   ? !isTablet()
                    //     ?
                    styles.container
                    //       : styles.container_tablet
                    //     : !isTablet()
                    //     ? styles.container_landscape
                    //     : styles.container_landscape_tablet
                  }
                >
                  {userDetails?.UserTypeID !== "3" ? (
                    <>
                      <Booklist
                        key={`main-books-${isLandscape}-${tablet}`}
                        books={books}
                        title={Strings.bookShelves.booklist.head1}
                        familyId={familyId}
                        currFamilyId={familyId}
                        myRecBooksFC={myRecBooksFC}
                      />
                      <View style={styles.h_line} />
                    </>
                  ) : null}

                  <Text style={styles.text}>{Strings.bookShelves.title1}</Text>

                  {connectedfamilies.length > 0 ? (
                    connectedfamilies.map((_f, index) => (
                      <View
                        key={_f.FamilyID + index}
                        style={styles.familyConnContainer}
                      >
                        <View style={styles.space} />
                        <Booklist
                          key={`family-${_f.FamilyID}-${isLandscape}-${tablet}`}
                          books={familyConnectionBooks}
                          title={_f?.FamilyName}
                          familyId={_f.FamilyID}
                          currFamilyId={familyId}
                          myRecBooksFC={myRecBooksFC}
                        />
                      </View>
                    ))
                  ) : (
                    <View style={styles.fallbackUI}>
                      <Text style={styles.text2}>No connected families</Text>
                    </View>
                  )}
                </View>
              </>
            )}

            <View style={styles.space} />
            {showInfo && (
              <InfoModal
                setShowInfo={setShowInfo}
                infoPosition={infoPosition}
              />
            )}
          </View>
        </KeyboardAwareScrollView>
        </SafeAreaView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default Bookshelves;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
    paddingHorizontal: 16,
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
    flex: 1,
    paddingTop: 16,
  },
  container_landscape: {
  
    flex: 1,
    paddingTop: 16,

    width: "100%",
    alignSelf: "center",
  },
  container_tablet: {
    // paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "70%",
    // alignItems: "center",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    // paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    // alignItems: "center",
    width: "70%",
    alignSelf: "center",
  },
  familyConnContainer: {
    width: "100%",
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
  fallbackUI: {
    width: "100%",
    height: 100,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.h_d_line,
    padding: 6,
    borderRadius: 16,
    marginTop: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 16,
    color: COLORS.text2,
    padding: 12,
  },
  text2: {
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 14,
    color: COLORS.text2,
    padding: 12,
  },
  greenBirdContainer: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  greenBirdCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },
  greenBirdIcon: {
    width: 56,
    height: 42,
    resizeMode: "contain",
  },
});
