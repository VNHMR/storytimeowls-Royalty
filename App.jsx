import React, { useState, useEffect, useRef, useCallback } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import RNBootSplash from "react-native-bootsplash";
import {
  NavigationContainer,
  DefaultTheme,
  useRoute,
  createNavigationContainerRef,
} from "@react-navigation/native";
// import { StripeProvider, useStripe } from "@stripe/stripe-react-native";
import {
  Component,
  StyleSheet,
  View,
  Alert,
  Linking,
  Button,
  AppState,
  StatusBar,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
  LogBox,
} from "react-native";
// Force load Ionicons font
import Ionicons from "react-native-vector-icons/Ionicons";
import FlashMessage from "react-native-flash-message";
import { ThemeProvider, useTheme } from "./constants/theme/ThemeContext";
import {
  ActionBarProvider,
  useActionBar,
  HOME_SCREEN_ACTION_BAR,
  DEFAULT_ACTION_BAR,
} from "./constants/theme/ActionBarContext";
import Orientation, {
  OrientationLocker,
  LANDSCAPE,
} from "react-native-orientation-locker";
import { MediaQueryProvider } from "react-native-media-query";
// SERVICES
import common from "./services/common";
import http from "./services/httpService";
import RNIAPHelper from "./services/RNIAPHelper";
import coreService from "./services/coreService";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SafeAreaView } from "react-native-safe-area-context";
// SCREENS
import {
  BookDetail,
  EnterNewFamilyPIN,
  Home,
  SubscriptionCart,
} from "./screens";
import { Preview } from "./screens";
import { BookContent } from "./screens";
import { BookStore } from "./screens";
import { Login } from "./screens";
import { Register } from "./screens";
import { Splash } from "./screens";
import { ParentHome } from "./screens";
import {
  ChildrenHome,
  BookStoreChild,
  ModeSelectionChild,
  ModeSelectionParent,
  BookShelfChild,
  BookContentChild,
  TokenDetails,
  CartSubs,
  UpgradeProduct,
} from "./screens";
import { ReaderHome } from "./screens";
import { GuestReaderInvite } from "./screens";
// import { ReadRequest } from "./screens";
import { Wishlist } from "./screens";
import { ProfileManagement, Invitations } from "./screens";
import { FamilyDetails } from "./screens";
// import {CheckoutScreen} from "./screens";
import { ChildrenProfile } from "./screens";
import { FamilyConnectionProfile } from "./screens";
import { FamilyProfile } from "./screens";
import { ReaderProfile } from "./screens";
// import { BookShelf } from "./screens";
import { ChildrenList } from "./screens";
import { Settings } from "./screens";
import { NotificationSettings } from "./screens";
import { Search } from "./screens";
import { DownloadingAssets } from "./screens";
import { DownloadingAssetsAgain } from "./screens";
import { SimilarBooks, SimilarBooksChild } from "./screens";
import { AvatarImageUpload } from "./screens";
import { ForgotPassword } from "./screens";
import { ChangePassword } from "./screens";
import EnterPIN from "./screens/EnterPIN";
import EnterNewPassword from "./screens/EnterNewPassword";
import EnterVerificationCode from "./screens/EnterVerificationCode";
import Tabs from "./navigation/tabs";
//import bottomTabs from "./navigation/bottomTabs";
import Loader from "./screens/loader";
import FamilyListModal from "./screens/FamilyListModal";
import SelectListModal from "./screens/SelectListModal";
import SelectOptionModal from "./screens/SelectOptionModal";
import PreviewModal from "./screens/PreviewModal";
import Cart from "./screens/Cart";
import InnerBookshelf from "./screens/InnerBookshelf";
import InnerBookshelfAdult from "./screens/InnerBookshelfAdult";
import {
  BookShelfParent,
  ReadRequestParent,
  WishListParent,
  InnerBookshelfParent,
} from "./screens";
import ProductScreen from "./screens/ProductScreen";
import ComplianceAndCouponModal from "./screens/ComplianceAndCouponModal";
import WelcomePage from "./screens/WelcomePage";
import UserType from "./screens/UserType";
import SignIn from "./screens/Login/SignIn";
import SignUp from "./screens/Login/SignUp";
import MultiStepper from "./screens/MultiStepper/MultiStepper";
import SubscriptionPage from "./screens/Subscription/SubscriptionPage";
import PurchaseDetails from "./screens/Subscription/PurchaseDetails";
import ThankYou from "./screens/Response Page/ThankYou";
import Error from "./screens/Response Page/Error";
import Congratulations from "./screens/Response Page/Congratulations";
import HomeScreen from "./screens/HomeScreen/HomeScreen";
import MenuScreen from "./screens/MenuScreen/MenuScreen";
import FamilySubscritpionScreen from "./screens/MenuScreen/FamilySubscritpionScreen";
import SettingsScreen from "./screens/SettingsScreen/SettingsScreen";
import MyProfile from "./screens/MyProfile/MyProfile";
import HelpScreen from "./screens/HelpScreen/HelpScreen";
import EditMyProfile from "./screens/MyProfile/EditMyProfile";
import Buygift from "./screens/GuestReaderScreens/Buygift";
import MultiStepperGift from "./screens/GuestReaderScreens/SendGift/MultiStepperGift";
import GiftThankYou from "./screens/Response Page/GiftThankYou";
import GiftCodeSent from "./screens/Response Page/GiftCodeSent";
import VerifyEmail from "./screens/GuestReaderScreens/GuestReader/VerifyEmail";
import ForgetGuestReaderCode from "./screens/GuestReaderScreens/GuestReader/ForgetGuestReaderCode";
import ForgotCodeThankyou from "./screens/Response Page/ForgotCodeThankyou";
import ForgotPasswordScreen from "./screens/Login/ForgotPasswordScreen";
import ChangePasswordScreen from "./screens/Login/ChangePasswordScreen";
import AuthenticationCode from "./screens/Login/AuthenticationCode";
import CreateNewPassword from "./screens/Login/CreateNewPassword";
import GuestSignUp from "./screens/Login/GuestSignUp";
import PinSetup from "./screens/ParentalPinSetup/PinSetup";
import MultiStepperFamily from "./screens/FamilyDetails/MultiStepperFamily";
import AddFamilyDetails from "./screens/FamilyDetails/AddFamilyDetails";
import FamilyDetailsPage from "./screens/FamilyDetails/FamilyDetailsPage";
import Bookshelves from "./screens/Bookshelves/Bookshelves";
import BookDetails from "./screens/Bookshelves/BookDetails";
import BookshelvesSearch from "./screens/Bookshelves/Search";
import RecordingBookScreen from "./screens/Bookshelves/RecordingBookScreen";
import ListenBookScreen from "./screens/Bookshelves/ListenBookScreen";
import BookView from "./screens/Bookshelves/BookView";
import BookViewLastScreen from "./screens/Bookshelves/BookViewLastScreen";
// import PinSetup from "./screens/ParentalPinSetup";

import GiftSubscription from "./screens/GiftSubscriptions/GiftSubscription";
import FamilyList from "./screens/GiftSubscriptions/FamilyList";
import SendGiftSubs from "./screens/GiftSubscriptions/SendGiftSubs";
import SentGiftCode from "./screens/GiftSubscriptions/SentGiftCode";
import Strings from "./services/strings";
import RecordingStudio from "./screens/RecordingStudio/RecordingStudio";
import ChildsView from "./screens/Child'sView/ChildsView";
import ChildsViewBookshelf from "./screens/Child'sView/ChildsViewBookshelf";
import ChildsViewFavourites from "./screens/Child'sView/ChildsViewFavourites";
import ChildBookDetails from "./screens/Child'sView/ChildBookDetails";
import ChildListenScreen from "./screens/Child'sView/ChildListenScreen";
import ChildBookViewLastScreen from "./screens/Child'sView/ChildBookViewLastScreen";
import Families from "./screens/FamilyDetails Invitation/Families";
import FamilyTreeProfiles from "./screens/FamilyDetails Invitation/FamilyTreeProfiles";
import EditFamilyProfile from "./screens/FamilyDetails Invitation/EditFamilyProfile";
import AddFamilyProfile from "./screens/FamilyDetails Invitation/AddFamilyProfile";
import AddEditChildProfile from "./screens/FamilyDetails Invitation/AddEditChildProfile";
import EditReaderProfile from "./screens/FamilyDetails Invitation/EditReaderProfile";
import ConnectedFamilies from "./screens/FamilyDetails Invitation/ConnectedFamilies";
import ReaderInvitations from "./screens/FamilyDetails Invitation/ReaderInvitation/ReaderInvitations";
import InviteReader from "./screens/FamilyDetails Invitation/ReaderInvitation/InviteReader";
import GlobalLoaderPortal from "./components/GlobalLoader";
import WiFiStatusModal from "./components/WiFiStatusModal";
import ForgotParentalPin from "./components/ParentalPin/ForgotParentalPin";
import CreateNewFamilyPin from "./components/ParentalPin/CreateNewFamilyPin";
import CongratsParentalPin from "./components/ParentalPin/CongratsParentalPin";

const Stack = createStackNavigator();

const AppContent = () => {
  const [initialRoute, setInitialRoute] = useState("");
  const [orientation, setOrientation] = useState("PORTRAIT");
  const [safeAreaEdges, setSafeAreaEdges] = useState(Platform.OS === "android" ? ["top", "bottom", "left", "right"] : ["top"]);
  const { actionBarColor, setActionBarColor, resetActionBarColor } =
    useActionBar();
  //const insets = useSafeAreaInsets();
  // const { width, height } = useWindowDimensions();
  // const isLandscape = width > height;
  // console.log("H * W - ", height +"   "+ width);

  const screensWithoutSafeAreaEdges = ["BookView"];

  // Handle navigation state changes to update action bar color
  const onNavigationStateChange = useCallback(
    (state) => {
      if (!state) return;

      // Get the current route name
      const getActiveRouteName = (state) => {
        const route = state.routes[state.index];
        if (route.state) {
          return getActiveRouteName(route.state);
        }
        return route.name;
      };

      const currentRouteName = getActiveRouteName(state);

      // Set action bar color based on current screen
      if (
        currentRouteName === "HomeScreen" ||
        currentRouteName === "ChildsView" ||
        currentRouteName === "MenuScreen"
      ) {
        setActionBarColor(HOME_SCREEN_ACTION_BAR);
      } else {
        resetActionBarColor();
      }
      if (screensWithoutSafeAreaEdges.includes(currentRouteName)) {
        if(Platform.OS === "android"){
          setSafeAreaEdges(["left", "right"]);
        }else{
          setSafeAreaEdges([]);
        }
      } else {
        if(Platform.OS === "android"){
          setSafeAreaEdges(["top", "bottom", "left", "right"]);
        }else{
          setSafeAreaEdges(["top", "left", "right"]);
        }
      }
    },
    [setActionBarColor, resetActionBarColor]
  );

  useEffect(() => {
    const initApp = async () => {
      try {
        const hasLaunched = await common.getAsyncVal("hasLaunched");
        const loggedUser = await common.getAsyncVal("LoggedUser");
        console.log("initApp" + hasLaunched + " " + loggedUser);
        // if(loggedUser)
        // {
        //  Orientation.lockToLandscape();
        // }
        // else{
        //  if (!isLandscape){
        // Orientation.unlockAllOrientations();
        //    Orientation.lockToPortrait();
        //  }
        //  }

        // const handleOrientationChange = (newOrientation) => {
        //   console.log("---------------------------------------------APP's newOrientation-  ", newOrientation);
        //    Orientation.unlockAllOrientations();
        //    setOrientation(newOrientation);
        // };
        // Orientation.addDeviceOrientationListener(handleOrientationChange);

        if (!hasLaunched) {
          await common.setAsyncVal("hasLaunched", "true");
          setInitialRoute(Strings.WelcomePageScreenName);
        } else if (loggedUser) {
          // setInitialRoute("UserType");
          // setInitialRoute("ParentHome");

          //setInitialRoute("HomeScreen");
          setInitialRoute(Strings.HomePageScreenName);
        } else {
          // setInitialRoute("UserType");
          setInitialRoute(Strings.WelcomePageScreenName);
        }
      } catch (e) {
        console.error("Init error", e);
        setInitialRoute("UserType");
      }
    };
    initApp();
  }, []);

  const { theme } = useTheme();
  const navigationTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
    },
  };

  const appState = useRef(AppState.currentState);
  let lastChecked = 0;
  StatusBar.setHidden(true);
  const [displayLoader, setDisplayLoader] = useState(false);
  //const [showErrorMessage, setErrorMessage] = useState("");

  // const handleDeepLink = useCallback(async (url) => {
  //     if (url) {
  //       const stripeHandled = await handleURLCallback(url);
  //       if (stripeHandled) {
  //         // This was a Stripe URL - you can return or add extra handling here as you see fit
  //       } else {
  //         // This was NOT a Stripe URL – handle as you normally would
  //       }
  //     }
  //   },
  //   [handleURLCallback]
  // );

  // useEffect(() => {
  //   const getUrlAsync = async () => {
  //     const initialUrl = await Linking.getInitialURL();
  //     handleDeepLink(initialUrl);
  //   };

  //   getUrlAsync();

  //   const deepLinkListener = Linking.addEventListener(
  //     'url',
  //     (event: { url: string }) => {
  //       handleDeepLink(event.url);
  //     }
  //  );

  //  return () => deepLinkListener.remove();
  //}, [handleDeepLink]);
  const shouldCheckForUpdates = () => {
    const now = Date.now();
    if (now - lastChecked > 10 * 60 * 1000) {
      // 10 minutes
      lastChecked = now;
      return true;
    }
    return false;
  };
  const handleAppStateChange = (nextAppState) => {
    if (
      appState.current.match(/inactive|background/) &&
      nextAppState === "active"
    ) {
      // App has come to the foreground
      //clearCache();
      console.log("App activated");
      //if (shouldCheckForUpdates())
      {
        console.log("Time for updates Check");
        common.IsBookConfigUpdated();
      }
    }
    appState.current = nextAppState;
    console.log("appState: ", appState.current);
  };

  // useEffect(() => {
  //   let subscription;
  //   const initializeIAP = async () => {
  //     await RNIAPHelper.initIAPConnection();
  //   };
  //   console.log("THIS IS PAYMENT INITIALISATION")

  //   initializeIAP();
  //   //if (Platform.OS === 'android') {

  //     // subscription = AppState.addEventListener(
  //     //   "change",
  //     //   handleAppStateChange
  //     // );

  //   //}

  //   return () => {
  //     //if (Platform.OS === 'android') {

  //      // subscription.remove();// Clean up on unmount
  //     //}
  //     RNIAPHelper.endIAPConnection();
  //   };
  // }, []);
  function setErrorMessage(errorMessage) {
    //ToDo: use custom modal box for error
    // common.showAlertMsg("ERROR: ", errorMessage, "danger", 3000);
    // common.showCustomMsg(
    //         "Warning!",
    //         `${Strings.notification_msg.wrong_credentials}`,
    //         "danger",
    //         3000,
    //         (ScreenWidth * 9) / 10,
    //         12,
    //         "center"
    //       );
    // Alert.alert("Server Error", errorMessage, [{ text: "Ok" }], {
    //   cancelable: true,
    // });
  }

  if (!initialRoute) {
    console.log("initialRoute ", initialRoute);
    // Show splash or loader while deciding
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    // <StripeProvider
    //   publishableKey="pk_test_51Ljr3TL55HTXAMGMgb6TX2LxPpuLIRxLyEXDTWsKGix7DuT0K0TToEdadLCLXIvJBJSNFMVaZOaKoRmI94wzkYEv00sXVOPde9"
    //   merchantIdentifier="hearmeread.com.StoryTimeOwl"
    //   urlScheme="your-url-scheme"
    // >

    // <SafeAreaView
    //   style={{
    //     flex: 1,
    //     backgroundColor: actionBarColor,
    //     /*paddingBottom: insets.bottom Add bottom padding for navigation bar*/
    //   }}
    //   // edges={["top", "bottom"]}
    //   // edges={Platform.OS === "ios" ? safeAreaEdges : ["top", "bottom"]}
    //   edges={safeAreaEdges}
    // >
    <View        style={{
          flex: 1,
          backgroundColor: actionBarColor,
          /*paddingBottom: insets.bottom Add bottom padding for navigation bar*/
        }}>
      <GlobalLoaderPortal />
      <WiFiStatusModal />
      <StatusBar hidden={true} />
      <NavigationContainer
        theme={navigationTheme}
        ref={navigationRef}
        onStateChange={onNavigationStateChange}
      >
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
          initialRouteName={initialRoute}
          // initialRouteName={"Welcome"}
          // initialRouteName={"Splash"}
        >
          {/* Tabs */}
          <Stack.Screen name="Home" component={Home} />

          {/* WelcomePage */}
          <Stack.Screen
            name="Welcome"
            component={WelcomePage}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="UserType"
            component={UserType}
            options={{ headerShown: false }}
          />

          {/* MultiStepper for unsigned user */}
          <Stack.Screen
            name="MultiStepper"
            component={MultiStepper}
            options={{ headerShown: false }}
          />

          {/* Login Screens */}
          <Stack.Screen
            name="SignIn"
            component={SignIn}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SignUp"
            component={SignUp}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="GuestSignUp"
            component={GuestSignUp}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ForgotPasswordScreen"
            component={ForgotPasswordScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChangePasswordScreen"
            component={ChangePasswordScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AuthenticationCode"
            component={AuthenticationCode}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CreateNewPassword"
            component={CreateNewPassword}
            options={{ headerShown: false }}
          />
          {/* Subscription */}
          <Stack.Screen
            name="Subscription"
            component={SubscriptionPage}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="PurchaseDetails"
            component={PurchaseDetails}
            options={{ headerShown: false }}
          />
          {/* Gift Page */}
          <Stack.Screen
            name="Buygift"
            component={Buygift}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="MultiStepperGift"
            component={MultiStepperGift}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="VerifyEmail"
            component={VerifyEmail}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ForgetGuestReaderCode"
            component={ForgetGuestReaderCode}
            options={{ headerShown: false }}
          />
          {/* Response Page */}
          <Stack.Screen
            name="ThankYou"
            component={ThankYou}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="GiftThankYou"
            component={GiftThankYou}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ForgotCodeThankyou"
            component={ForgotCodeThankyou}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="GiftCodeSent"
            component={GiftCodeSent}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Congratulations"
            component={Congratulations}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Error"
            component={Error}
            options={{ headerShown: false }}
          />

          {/* Pin setup */}
          <Stack.Screen
            name="PinSetup"
            component={PinSetup}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ForgotParentalPin"
            component={ForgotParentalPin}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="CreateNewFamilyPIN"
            component={CreateNewFamilyPin}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="CongratsParentalPin"
            component={CongratsParentalPin}
            options={{ headerShown: false }}
          />

          {/* Family Details */}
          <Stack.Screen
            name="MultiStepperFamily"
            component={MultiStepperFamily}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="AddFamilyDetails"
            component={AddFamilyDetails}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="FamilyDetailsPage"
            component={FamilyDetailsPage}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="HomeScreen"
            component={HomeScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="MenuScreen"
            component={MenuScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="FamilySubscritpionScreen"
            component={FamilySubscritpionScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="SettingsScreen"
            component={SettingsScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="MyProfile"
            component={MyProfile}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="HelpScreen"
            component={HelpScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="EditMyProfile"
            component={EditMyProfile}
            options={{ headerShown: false }}
          />

          {/* BookShelves flow screen*/}
          <Stack.Screen
            name="Bookshelves"
            component={Bookshelves}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookDetails"
            component={BookDetails}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookshelvesSearch"
            component={BookshelvesSearch}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="RecordingBookScreen"
            component={RecordingBookScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ListenBookScreen"
            component={ListenBookScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="BookView"
            component={BookView}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="BookViewLastScreen"
            component={BookViewLastScreen}
            options={{ headerShown: false }}
          />

          {/* Recording Studio */}
          <Stack.Screen
            name="RecordingStudio"
            component={RecordingStudio}
            options={{ headerShown: false }}
          />

          {/* ChildsView */}
          <Stack.Screen
            name="ChildsView"
            component={ChildsView}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ChildsViewBookshelf"
            component={ChildsViewBookshelf}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ChildsViewFavourites"
            component={ChildsViewFavourites}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ChildBookDetails"
            component={ChildBookDetails}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ChildListenScreen"
            component={ChildListenScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ChildBookViewLastScreen"
            component={ChildBookViewLastScreen}
            options={{ headerShown: false }}
          />

          {/* Screens */}
          <Stack.Screen
            name="Splash"
            component={Splash}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ComplianceAndCouponModal"
            component={ComplianceAndCouponModal}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPassword}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EnterPIN"
            component={EnterPIN}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EnterNewPassword"
            component={EnterNewPassword}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EnterVerificationCode"
            component={EnterVerificationCode}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookDetail"
            component={BookDetail}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ProductScreen"
            component={ProductScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Preview"
            component={Preview}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookContent"
            component={BookContent}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChangePassword"
            component={ChangePassword}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SubscriptionCart"
            component={SubscriptionCart}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DownloadingAssets"
            component={DownloadingAssets}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DownloadingAssetsAgain"
            component={DownloadingAssetsAgain}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            component={Login}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={Register}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ParentHome"
            component={ParentHome}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChildrenHome"
            component={ChildrenHome}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChildrenList"
            component={ChildrenList}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Settings"
            component={Settings}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="NotificationSettings"
            component={NotificationSettings}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Search"
            component={Search}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="ReaderHome"
            component={ReaderHome}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="GuestReaderInvite"
            component={GuestReaderInvite}
            options={{ headerShown: false }}
          />
          {/* <Stack.Screen
            name="ReadRequest"
            component={ReadRequest}
            options={{ headerShown: false }}
          /> */}
          <Stack.Screen
            name="Wishlist"
            component={Wishlist}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ReaderProfile"
            component={ReaderProfile}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Invitations"
            component={Invitations}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ProfileManagement"
            component={ProfileManagement}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FamilyProfile"
            component={FamilyProfile}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SimilarBooks"
            component={SimilarBooks}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SimilarBooksChild"
            component={SimilarBooksChild}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChildrenProfile"
            component={ChildrenProfile}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FamilyConnectionProfile"
            component={FamilyConnectionProfile}
            options={{ headerShown: false }}
          />
          {/*  <Stack.Screen
            name="BookShelf"
            component={BookShelf}
            options={{ headerShown: false }}
          /> */}
          <Stack.Screen
            name="Loader"
            component={Loader}
            options={{ headerShown: false }}
          />
          {/*  <Stack.Screen
            name="FamilyListModal"
            component={FamilyListModal}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SelectListModal"
            component={SelectListModal}
            options={{ headerShown: false }}
          />
          <Stack.Screen
          name="SelectOptionModal"
          component={SelectOptionModal}
          options={{ headerShown: false }}
        /> */}
          <Stack.Screen
            name="AvatarImageUpload"
            component={AvatarImageUpload}
            options={{ headerShown: false }}
          />
          {/*  <Stack.Screen
           name="UserProfile"
           component={UserProfile}
           options={{ headerShown: false }}
        /> */}
          <Stack.Screen
            name="Cart"
            component={Cart}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CartSubs"
            component={CartSubs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FamilyDetails"
            component={FamilyDetails}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EnterNewFamilyPIN"
            component={EnterNewFamilyPIN}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookShelfChild"
            component={BookShelfChild}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="InnerBookshelf"
            component={InnerBookshelf}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="InnerBookshelfAdult"
            component={InnerBookshelfAdult}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="InnerBookshelfParent"
            component={InnerBookshelfParent}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookContentChild"
            component={BookContentChild}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookStoreChild"
            component={BookStoreChild}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ModeSelectionChild"
            component={ModeSelectionChild}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ModeSelectionParent"
            component={ModeSelectionParent}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookStore"
            component={BookStore}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookShelfParent"
            component={BookShelfParent}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ReadRequestParent"
            component={ReadRequestParent}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="WishListParent"
            component={WishListParent}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TokenDetails"
            component={TokenDetails}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UpgradeProduct"
            component={UpgradeProduct}
            options={{ headerShown: false }}
          />

          {/* GiftSubscription Screens */}
          <Stack.Screen
            name="GiftSubscription"
            component={GiftSubscription}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FamilyList"
            component={FamilyList}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SendGiftSubs"
            component={SendGiftSubs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SentGiftCode"
            component={SentGiftCode}
            options={{ headerShown: false }}
          />

          {/* FamilyDetails-Invitation Screens */}
          <Stack.Screen
            name="Families"
            component={Families}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FamilyTreeProfiles"
            component={FamilyTreeProfiles}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EditFamilyProfile"
            component={EditFamilyProfile}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddFamilyProfile"
            component={AddFamilyProfile}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddEditChildProfile"
            component={AddEditChildProfile}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EditReaderProfile"
            component={EditReaderProfile}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ReaderInvitations"
            component={ReaderInvitations}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="InviteReader"
            component={InviteReader}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ConnectedFamilies"
            component={ConnectedFamilies}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
      {/* <Loader visible={displayLoader} /> */}
      <http.AppAxios
        // showLoader={setDisplayLoader}
        showErrorMessage={setErrorMessage}
      />
      <FlashMessage position="top" />
      {/* <StripeProvider
          publishableKey="pk_test_51Ljr3TL55HTXAMGMgb6TX2LxPpuLIRxLyEXDTWsKGix7DuT0K0TToEdadLCLXIvJBJSNFMVaZOaKoRmI94wzkYEv00sXVOPde9"
          merchantIdentifier="hearmeread.com.StoryTimeOwl" // required for Apple Pay
          urlScheme="your-url-scheme" // required for 3D Secure and bank redirects
        >
      </StripeProvider> */}
      </View>
   // </SafeAreaView>
    // </StripeProvider>
  );
};
// ✅ Navigation reference
export const navigationRef = createNavigationContainerRef();

// ✅ Helper to get current route
export function getCurrentRoute() {
  return navigationRef.isReady() ? navigationRef.getCurrentRoute() : null;
}
const App = () => {
  const appState = useRef(AppState.currentState);

  let lastChecked = 0;

  // Force load Ionicons font on app start
  useEffect(() => {
    if (Platform.OS === "ios") {
      // Force load the font by creating a hidden icon
      const testIcon = <Ionicons name="home" size={1} color="transparent" />;
      console.log("Ionicons font loaded for iOS");
    }
  }, []);

  // Suppress useNativeDriver warnings globally
  LogBox.ignoreLogs([
    "Animated: `useNativeDriver` was not specified. This is a required option and must be explicitly set to `true` or `false`.",
    "Animated: `useNativeDriver` was not specified",
    "useNativeDriver was not specified",
    "useNativeDriver` was not specified",
    /useNativeDriver.*not specified/i,
    /Animated.*useNativeDriver/i,
  ]);

  // // Keep routeRef updated when route changes
  // useEffect(() => {
  //   routeRef.current = route;
  // }, [route]);

  useEffect(() => {
    if (Platform.OS === "android") {
      StatusBar.setBackgroundColor("transparent");
      StatusBar.setTranslucent(true);
    }
    setTimeout(() => {
      RNBootSplash.hide({ fade: true });
    });
  }, []);

  const handleAppStateChange = async (nextAppState) => {
    if (
      appState.current.match(/inactive|background/) &&
      nextAppState === "active"
    ) {
      const route = getCurrentRoute();
      console.log("handle App State Change", route ? route.name : "Unknown");
      // App has come to the foreground
      //clearCache();
      console.log("App activated");
      // Check if user is logged in before checking for book updates
      // This is better than maintaining a list of excluded screens because:
      // 1. It's based on actual app state (authentication)
      // 2. More maintainable - no need to update when new screens are added
      // 3. More robust - works regardless of screen names
      const loggedUser = await common.getAsyncVal("LoggedUser");

      // Also exclude download screens to avoid conflicts during active downloads
      const excludedScreens = [
        "ForgetGuestReaderCode",
        "VerifyEmail",
        "ForgotCodeThankyou",
        "MultiStepperGift",
        "MultiStepper",
        "Buygift",
        "Welcome",
        "UserType",
        "SignIn",
        "SignUp",
        "Splash",
        "DownloadingAssets",
        "DownloadingAssetsAgain",
        "Congratulations",
        "Error",
        "GiftCodeSent",
        "GiftThankYou",
        "ThankYou",
      ];
      // Check for updates if user is logged in and not on a download screen
      if (route && loggedUser && !excludedScreens.includes(route.name)) {
        console.log("Time for updates Check");
        common.IsBookConfigUpdated();
      } else {
        console.log("User is not logged in or on a download screen");
      }
    }
    appState.current = nextAppState;
    console.log("appState: ", appState.current);
  };

  useEffect(() => {
    let subscription;
    const initializeIAP = async () => {
      await RNIAPHelper.initIAPConnection();
    };
    console.log("THIS IS PAYMENT INITIALISATION");

    initializeIAP();
    //if (Platform.OS === 'android') {

    subscription = AppState.addEventListener("change", handleAppStateChange);

    //}

    return () => {
      //if (Platform.OS === 'android') {

      subscription.remove(); // Clean up on unmount
      //}
      RNIAPHelper.endIAPConnection();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ActionBarProvider>
          <AppContent />
        </ActionBarProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

export default App;
