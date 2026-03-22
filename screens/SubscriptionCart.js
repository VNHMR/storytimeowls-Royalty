import React from "react";
import { useEffect, useState } from "react";
// import { PaymentIntent, useStripe } from "@stripe/stripe-react-native";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  Keyboard,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import Modal from "react-native-modal";
//import { MaterialIcons, AntDesign, Ionicons, MaterialCommunityIcons } from 'react-native-vector-icons';
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import Library from "./Library";
import _ from "underscore";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import RNFS, { exists } from "react-native-fs";
import config from "../config.json";
import coreService from "../services/coreService";
import common from "../services/common";
import BGImg from "../assets/images/bg_img.jpg";
import { sub_icon } from "../constants/icons";
// import Stripe from "@stripe/stripe-react-native";
// import { PaymentSheet } from "@stripe/stripe-react-native";
import ComplianceAndCouponModal from "./ComplianceAndCouponModal";
import ComplianceAndCouponModalGoogle from "./ComplianceAndCouponModalGoogle";
import FamilyPINModal from "./FamilyPINModal";
import { NativeModules } from "react-native";
const { InAppUtils } = NativeModules;

import RNIAPHelper from "../services/RNIAPHelper";

const SubscriptionCart = ({ route, navigation }) => {
  const [products, setProducts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  // const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [readCaptcha, setReadCaptcha] = useState(0);
  const [newPlan, setNewPlan] = useState(false);
  const [adminData, setAdminData] = useState([]);
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [showComplianceModal, setShowComplianceModal] = useState(false);
  var [cartItems, setCartItems] = useState([]);
  var [selectAll, setSelectAll] = useState(true); // For Repainting UI
  var [selectedCartItems, setSelectedCartItems] = useState([]);
  var [subscriptionEntryData, setSubscriptionEntryData] = useState([]);
  const [connFamily, setConnFamily] = useState([]);
  var [familyData, setFamilyData] = useState("");
  var [finalAmount, setFinalAmount] = useState(0);
  var [familyIDs, setFamilyIDs] = useState([]);
  var [cartItemsIsLoading, setCartItemsIsLoading] = useState(false);
  var [validationText, setValidationText] = useState("Enter Family PIN");
  var [purchased, setPurchased] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    async function fetchData() {
      const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
      setConnFamily(connFamilyInfo);
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      const cartData = await common.getAsyncVal("SubscriptionCartData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);
      await getDBSubscriptions();
      if (cartData) {
        // cartData.forEach(item => (item.checked = 1));
        var newCartData = cartData.map((item, index) => ({
          ...item,
          id: index + 1,
          checked: 0,
        }));
        // console.log('### All Cart items', newCartData);
        setCartItems(newCartData);
      }
    }
    fetchData();

    // Clean up on unmount
    return () => {
      //RNIAPHelper.endIAPConnection();
    };
  }, []);

  async function getDBSubscriptions() {
    try {
      await coreService.GetSubscriptions().then(async (resp) => {
        const subscriptions = resp.filter(
          (plan) => plan.ProductType == "Subscription"
        );
        await common.setAsyncVal("SubscriptionDB", subscriptions);
        const products = resp.filter(
          (plan) => plan.ProductType == "GiftSubscription"
        );
        await common.setAsyncVal("ProductDB", products);

        const subsList = subscriptions.map((plan) => plan.AndroidProductID);
        const productsList = products.map((plan) => plan.AndroidProductID);

        const availableProducts = await RNIAPHelper.getProducts(productsList);
        const availableSubscriptions = await RNIAPHelper.getSubscriptions(
          subsList
        );
        setProducts(availableProducts);
        setSubscriptions(availableSubscriptions);
        await common.setAsyncVal("SubscriptionList", availableSubscriptions);
        await common.setAsyncVal("GiftSubscriptionList", availableProducts);
      });
    } catch (err) {
      console.log(err);
    }
  }

  const calculateSubtotal = () => {
    let sum = 0;
    if (selectedCartItems) {
      selectedCartItems.forEach((item) => {
        if (item.checked === 1) {
          sum += item.Cost;
        }
      });
    }
    return sum;
  };
  const subtotal = calculateSubtotal();

  useEffect(() => {
    setFinalAmount(subtotal);
  }, [subtotal]);

  const selectHandler = async (index, value) => {
    const newItems = cartItems.map((item, i) => {
      if (i === index) {
        return { ...item, checked: value === 1 ? 0 : 1 };
      } else {
        return { ...item, checked: 0 };
      }
    });

    setCartItems(newItems);
    const filterArray = newItems.filter((obj) => obj.checked === 1);
    console.log("--------------------checked Item- ", filterArray);
    selectedCartItems = filterArray;
    setSelectedCartItems(filterArray);
    if (filterArray && filterArray.length > 0) {
      await getFamilyData(logUser.token, filterArray[0].FamilyID, true); // true for new purchase only
    }
  };

  const handleSubscriptionPurchase = async (
    subscriptionEntryData,
    selectedOfferToken
  ) => {
    try {
      console.log("Selected Cart Item ", JSON.stringify(selectedCartItems));
      let selectedSubscription = null;
      if (selectedCartItems[0].ProductID === 1) {
        console.log(
          "selectedCartItems.ProductID === 1 ",
          selectedCartItems[0].ProductID
        );
        selectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.monthly"
        );
      } else if (selectedCartItems[0].ProductID === 2) {
        console.log(
          "selectedCartItems.ProductID === 2 ",
          selectedCartItems[0].ProductID
        );
        selectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.annual"
        );
      } else {
        console.log(
          "selectedCartItems.ProductID else block -",
          selectedCartItems[0].ProductID
        );
        selectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.annual"
        );
      }
      // console.log(
      //   "Selected Subscription ",
      //   JSON.stringify(selectedSubscription)
      // );
      if (!selectedOfferToken) {
        // const offerToken =
        // Platform.OS === "android"
        //   ? selectedSubscription.subscriptionOfferDetails[0]?.offerToken || null
        //   : null;
        if (Platform.OS === "android") {
          const selectedOffer =
            selectedSubscription.subscriptionOfferDetails.find(
              (offer) => offer.offerId === null
            );
          selectedOfferToken = selectedOffer.offerToken;
        }
      }
      //  console.log("Offer Token ", selectedOfferToken);
      const sku = selectedSubscription.productId;
      // const offers = await RNIAPHelper.getSubscriptionsOffer(sku);
      const purchase = await RNIAPHelper.requestSubscription(
        sku,
        selectedOfferToken,
        subscriptionEntryData
      );
      setIsLoading(false);
      if (purchase) {
        Alert.alert("Subscription Purchased Successfully......!!!");
        //  await savePurchasedSubscription(purchase, Platform.OS);
        const oldCartData = await common.getAsyncVal("SubscriptionCartData");
        const updatedCartData = oldCartData.filter(
          (item) => item.FamilyID !== subscriptionEntryData.data.FamilyID
        );
        console.log("updatedCartData-  ", updatedCartData);
        await common.setAsyncVal("SubscriptionCartData", updatedCartData);
        await getFamilyData(logUser.token, userData.FamilyID);
        await navigation.navigate("ParentHome");
      }
    } catch (error) {
      setIsLoading(false);
      console.error("Error during purchase", error);
    }
  };

  const handleGiftPurchase = async (subscriptionEntryData) => {
    try {
      let selectedSubscription = null;
      if (selectedCartItems[0].ProductID === 6) {
        console.log(
          "selectedCartItems.ProductID === 6",
          selectedCartItems[0].ProductID
        );
        selectedSubscription = products.find(
          (x) => x.productId === "sto.products.giftsubs1year"
        );
      } else if (selectedCartItems[0].ProductID === 7) {
        console.log(
          "selectedCartItems.ProductID === 7",
          selectedCartItems[0].ProductID
        );
        selectedSubscription = products.find(
          (x) => x.productId === "sto.products.giftsubs2year"
        );
      }

      const sku = selectedSubscription.productId;
      const purchase = await RNIAPHelper.handlePurchase(
        sku,
        subscriptionEntryData
      );
      setIsLoading(false);
      if (purchase) {
        console.log(
          "---------------------------Subscription Purchased- ",
          purchase
        );
        Alert.alert("Subscription Purchased Successfully......!!!");
        const oldCartData = await common.getAsyncVal("SubscriptionCartData");
        const updatedCartData = oldCartData.filter(
          (item) => item.FamilyID !== subscriptionEntryData.data.FamilyID
        );
        await common.setAsyncVal("SubscriptionCartData", updatedCartData);
        //  await getFamilyData(logUser.token, subscriptionEntryData.data.FamilyID);
        await navigation.navigate("ParentHome");
      }
    } catch (error) {
      setIsLoading(false);
      console.error("Error during purchase", error);
    }
  };

  async function buy() {
    try {
      let selectedFamily = { familyData };
      let subscriptions = { selectedCartItems };
      let isAdmin = userData.UserID == selectedFamily.FamilyAdminID;
      let body = JSON.stringify({
        isAdmin: isAdmin,
        subject: isAdmin
          ? "Storytime Owls subscription confirmation"
          : "Congratulations on your Storytime Owlâ€™s gift subscription",
        userID: userData.UserID,
        email: userData.Email,
        sendEmailTo: isAdmin ? userData.Email : selectedFamily.Email,
        senderName: isAdmin ? userData.FullName : selectedFamily.FirstName,
        name: userData.FullName, // For gift subscription, reader only
        familyName: selectedFamily.FamilyName, // For confirmation subscription, admin
        subscriptions: subscriptions,
      });
      console.log("Body ", body);
      const subResponse = await fetch(
        `${config.rapidServerPath}/stripe/createSubscriptionForStores`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isAdmin: isAdmin,
            subject: isAdmin
              ? "Storytime Owls subscription confirmation"
              : "Congratulations on your Storytime Owlâ€™s gift subscription",
            userID: userData.UserID,
            email: userData.Email,
            sendEmailTo: isAdmin ? userData.Email : selectedFamily.Email,
            senderName: isAdmin ? userData.FullName : selectedFamily.FirstName,
            name: userData.FullName, // For gift subscription, reader only
            familyName: selectedFamily.FamilyName, // For confirmation subscription, admin
            subscriptions: subscriptions,
          }),
        }
      );

      const stripeSubdata = await subResponse.json();
      console.log("Stripe subscription Response: ", stripeSubdata);

      const oldCartData = await common.getAsyncVal("SubscriptionCartData");
      const updatedCartData = oldCartData.filter(
        (item) => item.FamilyID !== subscriptions[0].FamilyID
      );
      console.log(updatedCartData, "UPDATED CART DATA");
      await common.setAsyncVal("SubscriptionCartData", updatedCartData);
      navigation.navigate("ParentHome");
      // const { error } = await initPaymentSheet({
      //   customerId: stripeSubdata.customer,
      //   customerEphemeralKeySecret: stripeSubdata.ephemeralKey,
      //   paymentIntentClientSecret: stripeSubdata.clientSecret,
      //   merchantDisplayName: "Story Time Owls Inc.",
      //   defaultBillingDetails: {
      //     name: userData.FullName,
      //     address: {
      //       country: "US",
      //     },
      //   },
      // });
      // if (error) {
      //   setIsLoading(false);
      //   Alert.alert(`Error code: ${error.code}`, error.message);
      // } else {
      //   const { error } = await presentPaymentSheet();
      //   setIsLoading(false);
      //   if (error) {
      //     common.showAlertMsg("ERROR: ", error.message, "danger", 3000);
      //     setIsLoading(false);
      //     if (error.code === "Canceled") {
      //       common.showAlertMsg(
      //         "ERROR: ",
      //         "The Payment Has Been Cancelled",
      //         "danger",
      //         3000
      //       );
      //     }
      //   } else {
      //     console.log("Payment Succeeded");
      //     common.showAlertMsg(
      //       "Success",
      //       "Subscribed Successfully, The Family can now enjoy the benefits of Subscriptions",
      //       "success",
      //       3000
      //     );
      //     const oldCartData = await common.getAsyncVal("SubscriptionCartData");
      //     const updatedCartData = oldCartData.filter(
      //       (item) => item.FamilyID !== props.subscriptions[0].FamilyID
      //     );
      //     console.log(updatedCartData, "UPDATED CART DATA");
      //     await common.setAsyncVal("SubscriptionCartData", updatedCartData);
      //     navigation.navigate("ParentHome");
      //   }
      // }
    } catch (err) {
      setIsLoading(false);
      console.log("CATCH BLOCK-  ", err);
    }
  }
  const savePurchasedSubscription = async (selectedData, offerToken) =>
    await coreService
      .createSubscriptionRecord(
        logUser.token,
        userData,
        selectedData,
        Platform.OS // subscriptionSource
      )
      .then(async (confirmResp) => {
        //  console.log("confirmResp- ", confirmResp.data);
        if (
          confirmResp &&
          confirmResp.status === 200 &&
          confirmResp.data.message == "AlreadySubscribed"
        ) {
          console.log(
            "------------------------------- Family is already subscribed"
          );
          await updateCart(selectedData); // TODO: use this on more places for code clean
        } else if (
          confirmResp.status === 200
          // && isAcknowledgedAndroid == true && purchaseStateAndroid === 0
        ) {
          var savedData = confirmResp.data.data;

          if (savedData.FamilyID == userData.FamilyID) {
            handleSubscriptionPurchase(confirmResp.data, offerToken);
          } else {
            handleGiftPurchase(confirmResp.data);
          }
        } /// if (confirmResp.status != 200)
        else {
          common.showAlertMsg(
            "ERROR: ",
            `Subscription Purchase Failed`,
            "danger",
            3000
          );
        }
        // else {
        //   common.showAlertMsg(
        //     "ERROR: ",
        //     "Subscription Purchase Failed, Please Contact Support",
        //     "danger",
        //     3000
        //   );
        // }
      });

  const savePurchasedSubscriptionCopy = async (purchase, source) =>
    await coreService
      .saveGoogleSubscription(
        logUser.token,
        purchase,
        source // subscriptionSource
      )
      .then(async (confirmResp) => {
        console.log(
          "-----------------------------Purchase log-   ",
          confirmResp.data
        );
        if (
          confirmResp.status === 200
          // && isAcknowledgedAndroid == true && purchaseStateAndroid === 0
        ) {
          common.showAlertMsg(
            "Success",
            "**************Subscription purchased successfully**************",
            "success",
            3000
          );
          // navigation.goBack();
        } else if (confirmResp.status != 200) {
          common.showAlertMsg(
            "ERROR: ",
            `Subscription Purchase Failed`,
            "danger",
            3000
          );
        } else {
          common.showAlertMsg(
            "ERROR: ",
            "Subscription Purchase Failed, Please Contact Support",
            "danger",
            3000
          );
        }
      });
  // const requestPurchase = async (sku, offerToken) => {
  //   try {
  //     console.error('INSIDE request Purchase');
  //     const purchase  = await RNIap.requestSubscription(sku,
  //       ...(offerToken && {subscriptionOffers: [{sku, offerToken}]}),
  //     );
  //     console.error('-------------------Purchase succcessful -  ', purchase);
  //     // Validate the purchase on the backend
  //    //await validatePurchase(purchase);
  //   } catch (err) {
  //     console.error('IAP requestPurchase error:  ', err);
  //   }
  // };

  //   const sku = product.productId
  // const offerToken = Platform.OS === 'android'
  //     ? product.subscriptionOfferDetails[0]?.offerToken || null
  //     : null
  // await requestSubscription({
  //     sku,
  //     ...(offerToken && {
  //         subscriptionOffers: [{sku, offerToken}],
  //     }),
  // })

  // const getSubscriptions = async () => {
  //   try {
  //     //const productIds = ['com.example.product1', 'com.example.product2']; // Replace these with your actual product IDs
  //     const subsList = ["sto.subs.monthly", "sto.subs.annual"];
  //     await RNIap.getSubscriptions({ skus: subsList })
  //       .then(async (res) => {
  //         // RNIap.getSubscriptions
  //         console.log("products res- ", JSON.stringify(res));
  //         //setProductSubs(res);
  //         const offerToken =
  //           Platform.OS === "android"
  //             ? res[1].subscriptionOfferDetails[0]?.offerToken || null
  //             : null;
  //         console.log("Offer Token ", offerToken);
  //         const sku = res[1].productId;
  //         //await requestPurchase({sku:subsList[0]}, offerToken);
  //         const purchase = RNIap.requestSubscription({
  //           //await requestPurchase({
  //           sku,
  //           ...(offerToken
  //             ? { subscriptionOffers: [{ sku, offerToken }] }
  //             : {}),
  //         });
  //         console.log("Purchase succcessful---------------", purchase);
  //       })
  //       .catch((err) => {
  //         console.log("Subs list aray", subsList);
  //         console.error("error finding items:", err);
  //       });
  //   } catch (err) {
  //     console.error("IAP getSubscriptions error:", err);
  //   }
  // };

  // const requestPurchase = async (sku, offerToken) => {
  //   try {
  //     console.log("INSIDE request Purchase");
  //     await RNIap.getSubscriptions({
  //       skus: [sku], //['sto.subs.monthly']
  //     })
  //       .then((value) => {
  //         console.log("------------value- ", value);
  //         // const sku = value[0].productId;
  //         // const offerToken = Platform.OS === 'android'
  //         //   ? value[0].subscriptionOfferDetails[0].offerToken || null : null
  //         console.log("offerToken- ", offerToken);
  //         console.log(
  //           "subscriptionOfferDetails- ",
  //           value[0].subscriptionOfferDetails[0]
  //         );
  //         RNIap.requestSubscription({
  //           subscriptionOffers: [
  //             {
  //               sku: sku, // 'sto.subs.monthly',
  //               offerToken: offerToken,
  //             },
  //           ],
  //         })
  //           //   RNIap.requestSubscription({
  //           //     sku,
  //           //     ...(offerToken && {
  //           //         subscriptionOffers: [{sku, offerToken}],
  //           //     }),
  //           // })
  //           .then((val) => {
  //             console.log("value------------- - ", val);
  //           })
  //           .catch((error) =>
  //             console.error(
  //               "-----------------------IAP requestPurchase error:  ",
  //               error
  //             )
  //           );
  //       })
  //       .catch((err) => console.error("error finding items:", err));
  //     console.log("------------------- Purchase UNsucccessful  ");
  //     // Validate the purchase on the backend
  //     //await validatePurchase(purchase);
  //   } catch (err) {
  //     console.error("---------------------- Request Purchase error:  ", err);
  //   }
  // };

  const getFamilyData = async (Token, FamilyID, newPurchase) => {
    try {
      await coreService.getFamily(Token, FamilyID).then(async (res) => {
        const selectedFamilyData = res.data[0];
        console.log("Family Data :" + JSON.stringify(selectedFamilyData));
        if (userData.FamilyID == FamilyID) {
          await common.setAsyncVal("FamilyAdminData", selectedFamilyData);
        }
        if (newPurchase) {
          await filterSubscribedFamily(selectedFamilyData);
        }
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "LOGIN - getFamilyData");
    }
  };

  const filterSubscribedFamily = async (selectedFamilyData) => {
    try {
      console.log("Family Data :" + JSON.stringify(selectedFamilyData));
      if (selectedFamilyData.isSubscribed == true) {
        await updateCart(selectedFamilyData);
      } else {
        familyData = selectedFamilyData;
        setFamilyData(selectedFamilyData);
      }
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "filterSubscribedFamily");
    }
  };

  const updateCart = async (selectedFamilyData) => {
    try {
      common.showAlertMsg(
        "Warning",
        "This family is already subscribed, removing this item from cart. Navigating to Home screen",
        "warning",
        3000
      );
      const oldCartData = await common.getAsyncVal("SubscriptionCartData");
      const updatedCartData = oldCartData.filter(
        (i) => i.FamilyID !== selectedFamilyData.FamilyID
      );
      console.log("updatedCartData-  ", updatedCartData);
      await common.setAsyncVal("SubscriptionCartData", updatedCartData);
      // Navigation to ParentHome reqired to load the updated cart in this screen
      await navigation.navigate("ParentHome");
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "updateCart");
    }
  };

  const deleteHandler = (item) => {
    Alert.alert(
      "Are you sure you want to delete this item from your cart?",
      "",
      [
        {
          text: "Cancel",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel",
        },
        { text: "Delete", onPress: async () => await deleteItem(item) },
      ],
      { cancelable: false }
    );
  };

  const deleteItem = async (item) => {
    // updatedCart.splice(index, 1); /* Remove item from the cloned cart state */
    var updatedCart = cartItems.filter((o) => o.id != item.id); // o.LatestReqId != item.LatestReqId);
    // (o.BookID != item.BookID && o.FamilyID != item.FamilyID));

    setCartItems(updatedCart);
    setSelectedCartItems(updatedCart);
    await common.setAsyncVal("SubscriptionCartData", updatedCart);
  };

  const getFamilyName = (FamilyID) => {
    const foundFamily = connFamily.find((item) => item.FamilyID === FamilyID);

    if (foundFamily) {
      return foundFamily.FamilyName;
    }
  };

  function OnlistModalClosed() {
    console.log("OnModalClosed");
    setShowComplianceModal(false);
  }

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  function OnShowComplianceModal() {
    if (Platform.OS === "android") {
      OnExitModalClosed();
      console.log("OnShowComplianceModal");
      setShowComplianceModal(true);
    } else savePurchasedSubscription(selectedCartItems[0]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: COLORS.black,
          marginBottom: 10,
        }}
      >
        <View style={[styles.centerElement, { width: 50, height: 50 }]}>
          {/* <Ionicons name="ios-cart" size={25} color="#000" /> */}
          <TouchableOpacity
            style={{ marginLeft: SIZES.padding }}
            onPress={() => navigation.goBack()}
          >
            <Image
              source={icons.back_arrow_icon}
              resizeMode="contain"
              style={{
                width: 37 * em,
                height: 37 * em,
                // tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
        </View>
        <View
          style={[
            styles.centerElement,
            { height: 50, marginLeft: SIZES.padding },
          ]}
        >
          <Text style={{ fontSize: 18, color: COLORS.white }}>
            Shopping Cart
          </Text>
        </View>
      </View>
      <View
        style={{
          height: 30,
          marginLeft: SIZES.padding,
          justifyContent: "center",
        }}
      >
        {cartItems && cartItems.length > 0 ? (
          cartItems.length == 1 ? (
            <Text style={{ fontSize: 12, color: COLORS.white }}>
              * Please select the subscription and click ‘Pay Now’
            </Text>
          ) : (
            <Text style={{ fontSize: 12, color: COLORS.white }}>
              * Only one subscription can be purchased per transaction. Please
              select a subscription and click 'Pay Now'.
              {/* Please return to the cart to complete other subscription . */}
            </Text>
          )
        ) : (
          <></>
        )}
      </View>
      <ScrollView>
        {cartItems && cartItems.length > 0 ? (
          cartItems.map((item, i) => {
            return (
              <View
                key={i}
                style={{
                  flexDirection: "row",
                  backgroundColor: COLORS.black,
                  marginBottom: 2,
                  marginLeft: 28 * em,
                  height: 120,
                }}
              >
                <View style={[styles.centerElement, { width: 60 }]}>
                  <TouchableOpacity
                    style={[styles.centerElement, { width: 32, height: 32 }]}
                    onPress={async () => await selectHandler(i, item.checked)}
                  >
                    <Image
                      source={
                        item.checked == 1
                          ? icons.checkmark_icon
                          : icons.circle_icon
                      }
                      resizeMode="contain"
                      style={{
                        width: 28 * em,
                        height: 28 * em,
                        tintColor: item.checked == 1 ? null : "#FFFFFF", //COLORS.white,
                      }}
                    />
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    flexGrow: 1,
                    flexShrink: 1,
                    alignSelf: "center",
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      /*navigation.navigate('ProductDetails', {productDetails: item})*/
                    }}
                    style={{ paddingRight: 10 }}
                  >
                    <Image
                      source={sub_icon}
                      resizeMode="cover"
                      style={[
                        styles.centerElement,
                        { height: 60, width: 60, backgroundColor: "#00FFFFFF" },
                      ]}
                    />
                  </TouchableOpacity>
                  <View
                    style={{ flexGrow: 1, flexShrink: 1, alignSelf: "center" }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{ fontSize: 15, color: COLORS.white }}
                    >
                      {item.ProductName}
                    </Text>
                    <Text numberOfLines={1} style={{ color: "#3933ff" }}>
                      For {getFamilyName(item.FamilyID)}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ color: COLORS.white, marginBottom: 10 }}
                    >
                      {" "}
                      1 * $ {item.Cost.toFixed(2)}
                    </Text>
                  </View>
                </View>
                <View style={[styles.centerElement, { width: 60 }]}>
                  <TouchableOpacity
                    style={[styles.centerElement, { width: 32, height: 32 }]}
                    onPress={async () => deleteHandler(item)}
                  >
                    <Image
                      source={icons.delete_icon}
                      resizeMode="contain"
                      style={{
                        width: 30 * em,
                        height: 30 * em,
                        tintColor: COLORS.white,
                      }}
                    />
                    {/* <Ionicons name="trash-outline" size={30} color="#ee4d2d" /> */}
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        ) : (
          <View style={[styles.centerElement]}>
            <Text
              style={{
                fontSize: 18,
                color: COLORS.white,
                paddingVertical: 70 * em,
              }}
            >
              Your Shopping Cart is Empty
            </Text>
          </View>
        )}
      </ScrollView>
      {!cartItemsIsLoading && (
        <View
          style={{
            backgroundColor: COLORS.black,
            borderTopWidth: 2,
            borderColor: "#f6f6f6",
            paddingVertical: 5,
          }}
        >
          <View style={{ flexDirection: "row" }}></View>
          <View style={{ flexDirection: "row" }}>
            <View
              style={{
                flexDirection: "row",
                flexGrow: 1,
                flexShrink: 1,
                justifyContent: "flex-end",
                marginRight: 25 * em,
                marginVertical: 5 * em,
                alignItems: "flex-end",
              }}
            >
              {/* <Text style={{ color: "#3933ff" }}>Select All</Text> */}
              <View
                style={{
                  flexDirection: "row-reverse",
                  paddingRight: 20,
                }}
              >
                <Text style={{ color: "white" }}>
                  SubTotal: ${calculateSubtotal().toFixed(2)}{" "}
                </Text>
              </View>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              height: 32 * em,
              paddingRight: 20,
              alignItems: "center",
            }}
          >
            {/* {Platform.OS === "ios" && (
    <TouchableOpacity
      onPress={async () => {
        try {
          InAppUtils.canMakePayments((canMakePayments) => {
            if (canMakePayments) {
              console.log("In-app purchases are enabled");
              RNIAPHelper.redeemOfferCode();
            } else {
              console.log("In-app purchases are disabled");
              Alert.alert(
                "In-App Purchases Disabled",
                "Please enable in-app purchases in your device settings to proceed."
              );
            }
          });
        } catch (err) {
          console.log("Exception", err);
          Alert.alert(
            "In-App Purchases Disabled",
            "Error encountered while checking In-app purchase setting. Try again or contact Support."
          );
        }
      }}
      style={[
        styles.centerElement,
        {
          backgroundColor: "#3933ff",
          width: 109 * em,
          height: 31 * em,
          borderRadius: 5,
          marginRight: 10 * em,
          justifyContent: "flex-start",
        },
      ]}
    >
      <Text style={{ color: COLORS.white, fontWeight: "600" }}>
        Apply Coupon
      </Text>
    </TouchableOpacity>
  )} */}

            <TouchableOpacity
              onPress={async () => {
                if (finalAmount != 0) {
                  if (Platform.OS === "ios") {
                    try {
                      InAppUtils.canMakePayments((canMakePayments) => {
                        if (canMakePayments) {
                          console.log("In-app purchases are enabled");
                          setExitModalVisible(true);
                          //setShowComplianceModal(true);
                          // In-app purchases are enabled
                        } else {
                          console.log("In-app purchases are disabled");
                          // In-app purchases are disabled
                          Alert.alert(
                            "In-App Purchases Disabled",
                            "Please enable in-app purchases in your device settings to proceed."
                          );
                        }
                      });
                    } catch (err) {
                      console.log("Exception ", err);
                      Alert.alert(
                        "In-App Purchases Disabled",
                        "Error encountered while checking In-app purchase setting, Try again or contact Support"
                      );
                    }
                  } else {
                    setExitModalVisible(true);
                    //  setShowComplianceModal(true);
                  }
                } else {
                  common.showAlertMsg(
                    "Warning",
                    "Please select subscription",
                    "warning",
                    3000
                  );
                }

                // if (finalAmount != 0 && inAppPurchasesAllowed === true) {
                //   setShowComplianceModal(true);
                //   // buy();
                // }
              }}
              style={[
                styles.centerElement,
                {
                  backgroundColor: "#3933ff",
                  width: 109 * em,
                  height: 31 * em,
                  borderRadius: 5,
                },
                { justifyContent: isLoading ? "center" : "flex-start" },
              ]}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={{ color: COLORS.white, fontWeight: "600" }}>
                  Pay Now
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
      {showComplianceModal ? (
        //   <ComplianceAndCouponModal
        //   selectedFamily={familyData}
        //   subscriptions={selectedCartItems}
        //   ModalClosed={OnlistModalClosed}
        //   isVisible={showComplianceModal}
        // />
        <ComplianceAndCouponModalGoogle
          onPurchaseClick={savePurchasedSubscription}
          subscriptions={selectedCartItems[0]}
          ModalClosed={OnlistModalClosed}
          isVisible={showComplianceModal}
        />
      ) : null}

      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={OnShowComplianceModal}
          selectedData={selectedCartItems[0]}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
    </View>
  );
  // }
};

export default SubscriptionCart;

const styles = StyleSheet.create({
  centerElement: { justifyContent: "center", alignItems: "center" },
  arrow: {
    width: 37 * em,
    height: 37 * em,
    marginLeft: 16 * em,
    marginTop: 30 * hm,
    // tintColor: COLORS.white,
  },
  // button: {
  //   height: 90 * hm,
  //   marginTop: 20 * hm,
  //   backgroundColor: COLORS.royalBlue,
  //   padding: 21 * hm,
  //   width: 120 * em,
  //   borderRadius: SIZES.radiusLow,
  //   alignSelf: "center",
  // },
  picker: {
    marginTop: 8 * hm,
    height: 60 * hm,
    width: 250 * em,
    color: COLORS.lightGray4,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    alignSelf: "center",
  },
  pickerItem: {
    // width: 220 * em,
    color: COLORS.black,
    backgroundColor: COLORS.white,
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
  },
  // textInput: {
  //   height: 70 * hm,
  //   width: "90%",
  //   marginTop: 150 * hm,
  //   backgroundColor: COLORS.white,
  //   textAlign: "left",
  //   paddingLeft: 12 * em,
  //   alignSelf: "center",
  //   borderRadius: SIZES.radius,
  // },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "600",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.black,
    fontWeight: "900",
  },
  containerRow: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 450 * hm,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1e1b26",
    paddingVertical: 20,
    paddingRight: 20,
  },
  image: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  heading: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
  },
  description: {
    fontSize: 18,
    textAlign: "center",
    color: "#d3d3d3",
    marginBottom: 30,
  },
});
