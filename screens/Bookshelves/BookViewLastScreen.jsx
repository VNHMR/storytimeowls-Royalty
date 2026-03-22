import {
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  TouchableOpacity,
  BackHandler,
} from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { COLORS, icons } from "../../constants";
import { isTablet } from "../../utils/responsive";
import Orientation from "react-native-orientation-locker";
import { CommonActions } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { typography } from "../../constants/theme/theme";
import { Image } from "react-native-elements";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import FamilyChildrenListForLastScreen from "./components/FamilyChildrenListForLastScreen";
import SimilarBooklist from "./components/SimilarBooklist";
import PurchaseSubscription from "./components/PurchaseSubscriptionModal";
import GiftSubscriptionModal from "../../components/GiftSubscriptionModal/GiftSubscriptionModal";
import FreeRecordingLimitModal from "../RecordingStudio/components/FreeRecordingLimitModal";
import common from "../../services/common";
import coreService from "../../services/coreService";
import _ from "lodash";

const BookViewLastScreen = () => {
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  // New: subscription state for purchase modal
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [giftCode, setGiftCode] = useState("");
  const [userDetails, setUserDetails] = useState(null);
  const [showFreeRecordingLimitModal, setShowFreeRecordingLimitModal] =
    useState(false);
  const [currentRequest, setCurrentRequest] = useState(null);
  const [familySubscription, setFamilySubscription] = useState(null);
  const [books, setBooks] = useState([]);
  const [familyDetails, setFamilyDetails] = useState(null);

  const route = useRoute();
  const {
    book: navBookItem,
    childItem: navChildItem,
    familyName: navFamilyName,
    familyId: familyId,
    currFamilyId: currFamilyId,
    childList: childList,
    similarBooksList: navSimilarBooksList,
    showPurchaseModal: navShowPurchaseModal,
    showGiftModal: navShowGiftModal,
    mode: navMode,
    request: navRequest,
  } = route.params;

  const navigation = useNavigation();

  useEffect(() => {
    Orientation.lockToLandscape();
  }, []);

  // Handle hardware back button press
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        Orientation.lockToLandscapeLeft();
        navigation.goBack();
        return true; // Prevent default behavior
      }
    );

    return () => backHandler.remove();
  }, [navigation]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const userData = await common.getAsyncVal("LoggedUser");
    const userDetailsData = await coreService.getLoggedInUserData(
      userData.token
    );
    const userDetails = userDetailsData.data[0];
    // console.log("🚀 ~ fetchData ~ userDetails:", userDetails);
    const res = await coreService.getFamily(userData.token, familyId);
    console.log("🚀 ~ FAMILY DETAILS:", res.data[0]);
    console.log(
      "🚀 ~ FAMILY NAME:",
      navFamilyName ? navFamilyName : res.data[0].FamilyName
    );
    setFamilyDetails(res.data[0]);
    setUserDetails(userDetails);
    await fetchFamilySubscription();
    await fetchBooks();
  };

  const fetchFamilySubscription = async () => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const subs = await coreService.getFamilyTokensCountOnSubs(
        userData.token,
        userDetails.FamilyID
      );
      // console.log("Subs tokens---------", subs.data[0]);
      setFamilySubscription(subs.data[0]);
      if (subs.data[0]) {
        await common.setAsyncVal("FamilySubscription", subs.data[0]);
      }
    } catch (error) {
      console.error("Error fetching family subscription:", error);
    }
  };

  const fetchBooks = async () => {
    try {
      const user = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const familyList = await coreService.getFamilyList(
        user.token,
        userDetails.UserID
      );
      if (familyList.data) {
        const familyIds = familyList.data.map((_f) => _f.FamilyID);
        const res = await coreService.getFamilyBookshelfSubs(
          familyIds,
          user.token
        );
        const sortedBookList = _.sortBy(res.data, "Name");
        setBooks(sortedBookList);
      }
    } catch (error) {
      console.error("Error fetching books:", error);
    }
  };

  // Handlers for purchase modal
  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };
  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };
  const handleSetGiftCode = (code) => {
    setGiftCode(code);
  };
  const handleSetShowPurchaseModal = () => {
    setShowPurchaseModal(true);
  };
  const handleSetShowGiftModal = () => {
    setShowGiftModal(true);
  };

  // Token checking logic from FamilyChildrenList
  const checkTokenStatus = async (selectedFamily, request) => {
    console.log("selectedFamily------>", selectedFamily);
    const userData = await common.getAsyncVal("LoggedUser");
    const familyTokens = await coreService.getSubscribedFamilyTokens(
      userData.token,
      selectedFamily.FamilyID
    );
    const validTokens =
      familyTokens.data?.filter((token) => token.RequestID === null) || [];

    console.log("validTokens.length------>", validTokens.length);

    if (validTokens.length <= 0) {
      console.log(
        "Free book - recording limit exceeded - showing free recording limit modal"
      );
      request.FamilyID = selectedFamily.FamilyID;
      request.family = selectedFamily;
      setCurrentRequest(request);
      setShowFreeRecordingLimitModal(true);
      return true; // Show modal for free recording limit
    }
    console.log("Valid tokens available, proceeding with request");
    return false; // Allow recording to proceed
  };

  // Function to handle free recording limit modal actions
  const handleFreeRecordingLimitModalAction = (action) => {
    setShowFreeRecordingLimitModal(false);

    if (action === "subscribe" && currentRequest) {
      // Check if user's family ID matches the request family ID
      if (
        userDetails &&
        userDetails.FamilyID === currentRequest.FamilyID &&
        userDetails.UserTypeID.toString() !== "3"
      ) {
        // Show purchase modal for same family
        console.log("Showing purchase modal (same family)");
        setShowPurchaseModal(true);
      } else {
        // Show gift modal for different family
        console.log("Showing gift modal (different family)");
        setShowGiftModal(true);
      }
    }
    // If action is 'cancel', just close the modal
  };

  const refreshSubscriptionData = async () => {
    try {
      const user = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const subs = await coreService.getFamilyTokensCountOnSubs(
        user.token,
        userDetails.FamilyID
      );
      console.log("🚀 ~ refreshSubscriptionData ~ subs:", subs.data[0]);
      setFamilySubscription(subs.data[0]);
      await common.setAsyncVal("FamilySubscription", subs.data[0]);
    } catch (error) {
      console.error("Error refreshing subscription data:", error);
    }
  };

  const handleBookshelvesNavigation = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Bookshelves" }],
      })
    );
  };

  const handleRecordingStudioNavigation = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "RecordingStudio" }],
      })
    );
  };

  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";

  // console.log("🚀 ~ BookViewLastScreen ~ navFamilyName:", navFamilyName);
  // console.log("🚀 ~ BookViewLastScreen ~ currFamilyId:", currFamilyId);
  // console.log("🚀 ~ BookViewLastScreen ~ familyId:", familyId);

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
            enableResetScrollToCoords={true}
            keyboardOpeningTime={0}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={
                !isTablet()
                  ? styles.container_landscape
                  : styles.container_landscape_tablet
              }
            >
              <Text style={styles.title}>
                {currFamilyId === familyId &&
                userDetails?.UserTypeID.toString() !== "3"
                  ? "My Family"
                  : navFamilyName || familyDetails?.FamilyName
                  ? (navFamilyName || familyDetails?.FamilyName || "") +
                    "'s family"
                  : ""}
              </Text>
              <View style={styles.space_12} />
              <View style={styles.bookImageContainer}>
                <Image
                  source={
                    navBookItem?.ImagePath
                      ? {
                          uri:
                            appBookPath +
                            navBookItem.ImagePath +
                            "/COVERFRONT.jpg",
                        }
                      : { uri: appBookPath + "defaultBook.jpg" }
                  }
                  style={styles.bookImageCropped}
                />
              </View>
              <View style={styles.space_20} />
              <Text style={styles.title}>
                {navMode == "Record"
                  ? "Record again for another child."
                  : "Record this book for " +
                    (navFamilyName || familyDetails?.FamilyName || "")}
              </Text>
              <FamilyChildrenListForLastScreen
                familyName={
                  currFamilyId === familyId &&
                  userDetails?.UserTypeID.toString() !== "3"
                    ? "My Family"
                    : navFamilyName + "'s family"
                }
                familyId={familyId}
                // childList={childList.filter((child) => child?.MemberUserID != navChildItem?.MemberUserID)}
                childList={childList}
                book={navBookItem}
                navShowPurchaseModal={navShowPurchaseModal}
                navShowGiftModal={navShowGiftModal}
                handleSetShowGiftModal={handleSetShowGiftModal}
                handleSetShowPurchaseModal={handleSetShowPurchaseModal}
                checkTokenStatus={checkTokenStatus}
                familySubscription={familySubscription}
                books={books}
                userDetails={userDetails}
                currFamilyId={currFamilyId}
              />
              <View style={styles.space_20} />
              <Text style={styles.title}>{"Similar Books"}</Text>
              <SimilarBooklist
                books={navSimilarBooksList}
                familyId={familyId}
                currFamilyId={currFamilyId}
                familyName={navFamilyName}
              />
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.outlineButton}
                  onPress={() => handleBookshelvesNavigation()}
                >
                  <Text style={styles.outlineButtonText}>Bookshelves</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.filledButton}
                  onPress={() => {
                    handleRecordingStudioNavigation();
                  }}
                >
                  <Text style={styles.filledButtonText}>Recording Studio</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAwareScrollView>
          {/* Show free recording limit modal if needed */}
          {showFreeRecordingLimitModal && currentRequest?.family && (
            <FreeRecordingLimitModal
              visible={showFreeRecordingLimitModal}
              onCancel={() => handleFreeRecordingLimitModalAction("cancel")}
              onSubscribe={() =>
                handleFreeRecordingLimitModalAction("subscribe")
              }
              request={currentRequest}
            />
          )}

          {/* Show purchase modal if needed */}
          {showPurchaseModal && (
            <PurchaseSubscription
              visible={showPurchaseModal}
              onClose={() => {
                setShowPurchaseModal(false);
                refreshSubscriptionData(); // Refresh subscription data after modal closes
              }}
              book={navBookItem}
              navigationScreen={"Bookshelves"}
              selectedSubscription={selectedSubscription}
              subscriptionData={subscriptionData}
              giftCode={giftCode}
              handleSetGiftCode={handleSetGiftCode}
              handleSetSubscriptionData={handleSetSubscriptionData}
              handleSetSelectedSubscription={handleSetSelectedSubscription}
            />
          )}
          {/* Show gift modal if needed */}
          {showGiftModal && (
            <GiftSubscriptionModal
              visible={showGiftModal}
              onClose={() => {
                setShowGiftModal(false);
                refreshSubscriptionData(); // Refresh subscription data after modal closes
              }}
              selectedFamilyId={familyId}
              comingFrom={"Bookshelves"}
            />
          )}
        </SafeAreaView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default BookViewLastScreen;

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
    backgroundColor: COLORS.lightBlue4,
    borderRadius: 8,
    marginTop: 24,
    marginBottom: 24,
  },

  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "70%",
    // alignItems: "center",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    // alignItems: "center",
    width: "70%",
    alignSelf: "center",
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 16,
    color: COLORS.text2,
  },
  space_12: {
    marginTop: 12,
  },
  space_20: {
    marginTop: 20,
  },
  bookImage: {
    height: 120,
    width: "100%",
    resizeMode: "stretch",
    borderRadius: 8,
  },
  bookImageContainer: {
    height: 120,
    width: "100%",
    overflow: "hidden",
    borderRadius: 8,
  },
  bookImageCropped: {
    height: 320,
    width: "100%",
    resizeMode: "cover",
    borderRadius: 8,
    transform: [{ translateY: 0 }, { scaleY: 1 }],
  },
  buttonRow: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    gap: 16,
  },
  outlineButton: {
    width: "100%",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    backgroundColor: COLORS.white,
    paddingVertical: 7,
    paddingHorizontal: 24,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  outlineButtonText: {
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
  },
  filledButton: {
    width: "100%",
    backgroundColor: COLORS.progressBar,
    paddingVertical: 7,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  filledButtonText: {
    color: "#fff",
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
  },
});
