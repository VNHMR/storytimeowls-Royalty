import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Pressable,
} from "react-native";
import common from "../services/common";
import { COLORS, icons, FONTS } from "../constants";
import config from "../config.json";
import coreService from "../services/coreService";
import { em, hm } from "../constants/uivar";
// import { useStripe } from "@stripe/stripe-react-native";
import * as RNIap from "react-native-iap";
import { requestPurchase, requestSubscription } from "react-native-iap";
import {
  InAppPurchase,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  // type ProductPurchase,
  // type PurchaseError,
  flushFailedPurchasesCachedAsPendingAndroid,
} from "react-native-iap";

const SubscriptionIAP = ({ route, navigation }) => {
  console.log("Inside SubscriptionIAP");
  var [productSubs, setProductSubs] = useState([]);
  var [purchased, setPurchased] = useState(false);
  let purchaseUpdateSubscription = null;
  let purchaseErrorSubscription = null;
  const colors = ["#FF6B6B", "#6BFF6B", "#6B6BFF"];
  const subsList = Platform.select({
    android: [
      "product_id_1", // Replace product ID from Google Play Console
      "product_id_2",
    ],
    ios: ["sto.subs.monthly", "sto.subs.annual"],
  });

  useEffect(() => {
    async function fetchData() {
      console.log("Inside SubscriptionIAP useeffect");

      RNIap.initConnection()
        .then(async (initRes) => {
          // IAP.initConnection
          console.log("IAP connected", initRes);
          await getSubscriptions(subsList);
        })
        .catch((err) => {
          console.error("IAP connection error:", err);
        });

      purchaseUpdateSubscription = purchaseUpdatedListener((purchase) => {
        //  purchase: SubscriptionPurchase | ProductPurchase
        console.log("purchaseUpdatedListener-  ", purchase);
        setPurchased(true);
      });

      purchaseErrorSubscription = purchaseErrorListener((error) => {
        if (!(error.responseCode === 200)) {
          console.error("purchaseErrorListener-  ", error);
        }
      });
    }
    fetchData();
    return () => {
      try {
        purchaseUpdateSubscription.remove();
      } catch (error) {
        console.error(error);
      }
      try {
        purchaseErrorSubscription.remove();
      } catch (error) {
        console.error(error);
      }
      try {
        RNIap.endConnection();
      } catch (error) {
        console.error(error);
      }
    };
  }, []);

  const getSubscriptions = async (subsListold) => {
    try {
      //const productIds = ['com.example.product1', 'com.example.product2']; // Replace these with your actual product IDs
      const subsList = ["sto.subs.monthly", "sto.subs.annual"];
      await RNIap.getSubscriptions({ skus: subsList })
        .then((res) => {
          // RNIap.getSubscriptions
          console.log("products res- ", res);
          setProductSubs(res);
          // requestPurchase({sku:subsList[0]}, "");
        })
        .catch((err) => {
          console.log("Subs list array-   ", subsList);
          console.error("error finding items:", err);
        });
    } catch (err) {
      console.error("IAP getSubscriptions error:", err);
    }
  };

  const requestPurchase = async (sku, offerToken) => {
    try {
      console.error("INSIDE request Purchase");
      await RNIap.getSubscriptions({ skus: "sto.subs.monthly" })
        .then((value) => {
          console.log("vvvvvvvvvvvvvvvvvalue- ", value);
          RNIap.requestSubscription({
            subscriptionOffers: [
              {
                sku: "sto.subs.monthly",
                offerToken:
                  value[0]["subscriptionOfferDetails"][0]["offerToken"],
              },
            ],
          })
            .then((val) => console.log("vvvvvvvvvvvvvvvvvalue- ", val))
            .catch((error) =>
              console.error(
                "-----------------------IAP requestPurchase error:  ",
                err
              )
            );
        })
        .catch((err) => console.error("error finding items:", err));
      console.log("------------------- Purchase succcessful -  ");
      // Validate the purchase on the backend
      //await validatePurchase(purchase);
    } catch (err) {
      console.error("---------------------- Request Purchase error:  ", err);
    }
  };

  // const requestPurchase = async (sku, offerToken) => {
  //   try {
  //     console.error('INSIDE request Purchase');
  //     const purchase  = await RNIap.requestSubscription(sku,
  //       ...(offerToken
  //         && {subscriptionOffers: [{
  //           sku: sku,
  //           offerToken: sku[0]["subscriptionOfferDetails"],
  //         }]}

  //      ),
  //     );
  //     console.error('-------------------Purchase succcessful -  ', purchase);
  //     // Validate the purchase on the backend
  //    //await validatePurchase(purchase);
  //   } catch (err) {
  //     console.error('IAP requestPurchase error:  ', err);
  //   }
  // };

  const validatePurchase = async (purchase) => {
    try {
      // Extract purchaseToken from the purchase object
      const purchaseToken =
        purchase.transactionReceipt || purchase.purchaseToken;

      // Send purchase token to your backend for validation
      // validatePurchaseApi   sift code to Coreservices
      const response = await axios.post(SERVER_URL, {
        purchaseToken,
        productId: purchase.productId,
        userId: "user_id", // Optionally send the user ID if needed
      });

      if (response.data.valid) {
        Alert.alert("Purchase validated", "Thank you for your purchase!");
      } else {
        Alert.alert(
          "Invalid purchase",
          "Your purchase could not be validated."
        );
      }
    } catch (error) {
      console.error("Error validating purchase:", error);
      Alert.alert(
        "Validation error",
        "There was an error validating your purchase."
      );
    }
  };

  // if(productSubs.length > 0){
  return (
    <View style={styles.container}>
      <ScrollView horizontal contentContainerStyle={styles.boxContainer}>
        {productSubs.map((plan, index) => (
          <View
            style={[
              styles.box,
              { backgroundColor: colors[index % colors.length] }, // Apply different colors from the 'colors' array
            ]}
            key={plan.productId}
          >
            <View style={styles.boxContent}>
              <Text style={styles.cost}>${plan.Cost}</Text>
              <Text style={styles.planName}>{plan.name}</Text>
              <Text style={styles.planDesc}>{plan.description}</Text>
              {plan.Tokens >= 200 ? ( //If the number of tokens in a plan is >= 200 then the tokens provided to user are
                <Text style={styles.tokens}>Tokens: Unlimited</Text>
              ) : (
                <Text style={styles.tokens}>Tokens: {plan.Tokens}</Text>
              )}
              <Text style={styles.tokens}>Unlimited Family Sharing</Text>
              <Text style={styles.tokens}>Validity: {plan.Validity} Days</Text>
            </View>
            <TouchableOpacity
              onPress={async () => {
                requestPurchase();
                //plan, 1000
                // familyID
                // addToCart(plan, familyID);
              }}
              style={styles.buyButton}
            >
              <Text style={styles.buyButtonText}>Buy</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
  // }
  // else{
  //   return(
  //     <View>
  //       <Text>Loading subscriptions...</Text>
  //     </View>
  //   )
  // }
};
export default SubscriptionIAP;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    height: 450 * hm,
    backgroundColor: "#1E1B26",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10 * em,
    paddingHorizontal: 20 * em,
    backgroundColor: "#1E1B26",
  },
  boxContainer: {
    flexDirection: "row",
    paddingHorizontal: 20 * em,
    paddingBottom: 20 * em,
  },
  box: {
    height: 450 * hm,
    width: 220 * em,
    marginRight: 10 * em,
    borderRadius: 10 * em,
    padding: 10 * em,
    elevation: 5 * em,
  },
  boxContent: {
    flex: 1,
    justifyContent: "center",
    marginTop: 10 * em,
  },
  cost: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    color: "#3498db",
  },
  planName: {
    fontSize: 16,
    textAlign: "center",
    color: "#2ecc71",
    marginBottom: 4 * em,
  },
  planDesc: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    marginBottom: 8 * em,
  },
  tokens: {
    fontSize: 16,
    textAlign: "center",
    color: "#777",
    marginBottom: 4 * em,
  },
  buyButton: {
    backgroundColor: "#9b59b6",
    borderRadius: 5 * em,
    padding: 15 * em,
    marginTop: 10 * em,
    alignSelf: "center",
  },
  buyButtonText: {
    color: "white",
    fontSize: 16,
  },
});

// class App extends Component {
//   purchaseUpdateSubscription = null;
//   purchaseErrorSubscription = null;

//   // componentDidMount() {
//   //   initConnection().then(() => {
//   //     // we make sure that "ghost" pending payment are removed
//   //     // (ghost = failed pending payment that are still marked as pending in Google's native Vending module cache)
//   //     flushFailedPurchasesCachedAsPendingAndroid()
//   //       .catch(() => {
//   //         // exception can happen here if:
//   //         // - there are pending purchases that are still pending (we can't consume a pending purchase)
//   //         // in any case, you might not want to do anything special with the error
//   //       })
//   //       .then(() => {
//   //         this.purchaseUpdateSubscription = purchaseUpdatedListener(
//   //           (purchase: SubscriptionPurchase | ProductPurchase) => {
//   //             console.log('purchaseUpdatedListener', purchase);
//   //             const receipt = purchase.transactionReceipt;
//   //             if (receipt) {
//   //               yourAPI
//   //                 .deliverOrDownloadFancyInAppPurchase(
//   //                   purchase.transactionReceipt,
//   //                 )
//   //                 .then(async (deliveryResult) => {
//   //                   if (isSuccess(deliveryResult)) {
//   //                     // Tell the store that you have delivered what has been paid for.
//   //                     // Failure to do this will result in the purchase being refunded on Android and
//   //                     // the purchase event will reappear on every relaunch of the app until you succeed
//   //                     // in doing the below. It will also be impossible for the user to purchase consumables
//   //                     // again until you do this.

//   //                     // If consumable (can be purchased again)
//   //                     await finishTransaction({purchase, isConsumable: true});
//   //                     // If not consumable
//   //                     await finishTransaction({purchase, isConsumable: false});
//   //                   } else {
//   //                     // Retry / conclude the purchase is fraudulent, etc...
//   //                   }
//   //                 });
//   //             }
//   //           },
//   //         );

//   //         this.purchaseErrorSubscription = purchaseErrorListener(
//   //           (error: PurchaseError) => {
//   //             console.warn('purchaseErrorListener', error);
//   //           },
//   //         );
//   //       });
//   //   });
//   // }

//   // componentWillUnmount() {
//   //   if (this.purchaseUpdateSubscription) {
//   //     this.purchaseUpdateSubscription.remove();
//   //     this.purchaseUpdateSubscription = null;
//   //   }

//   //   if (this.purchaseErrorSubscription) {
//   //     this.purchaseErrorSubscription.remove();
//   //     this.purchaseErrorSubscription = null;
//   //   }
//   // }

//   // purchase = async (sku: string) => {
//   //   try {
//   //     await requestPurchase({
//   //       sku,
//   //       andDangerouslyFinishTransactionAutomaticallyIOS: false,
//   //     });
//   //   } catch (err) {
//   //     console.warn(err.code, err.message);
//   //   }
//   // };

//   // subscribe = async (sku: string, offerToken: string?) => {
//   //   try {
//   //     await requestSubscription({
//   //       sku,
//   //       ...(offerToken && {subscriptionOffers: [{sku, offerToken}]}),
//   //     });
//   //   } catch (err) {
//   //     console.warn(err.code, err.message);
//   //   }
//   // };

//   /**
//    * For one-time products
//    */
//   render() {
//     return (
//       <Pressable onPress={() => this.purchase(product.productId)}>
//         {/* ... */}
//       </Pressable>
//     );
//   }

//   /**
//    * For subscriptions products
//    */
//   render() {
//     if (Platform.OS == 'android') {
//       return product.subscriptionOfferDetails.map((offer) => (
//         <Pressable
//           onPress={() =>
//             this.subscribe(product.productId, offer.offerToken)
//           }
//         >
//           {/* ... */}
//         </Pressable>
//       ));
//     } else {
//       return (
//         <Pressable
//           onPress={() => this.subscribe(product.productId, null)}
//         >
//           {/* ... */}
//         </Pressable>
//       );
//     }
//   }

// }
