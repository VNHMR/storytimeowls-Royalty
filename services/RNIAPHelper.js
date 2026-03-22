import * as RNIap from "react-native-iap";
import { Platform, Alert } from "react-native";
import common from "./common";
import config from "../config.json";
import coreService from "./coreService";
import { consumePurchaseAndroid } from "react-native-iap";
import {
  emitActiveSubscription,
  emitPurchaseFailure,
  emitPurchaseSuccess,
} from "./event";

class RNIAPHelper {
  constructor() {
    this.subscriptions = [];
    this.products = [];
    this.purchases = [];
    this.purchaseUpdateListener = null;
    this.purchaseErrorListener = null;
  }

  // Initialize the IAP connection
  async initIAPConnection() {
    try {
      const result = await RNIap.initConnection();
      console.log("IAP Connection: ", result);

      // 🔥 1. Clear any old unfinished transactions first
      await this.handleUnacknowledgedPurchases();

      // Add listeners after successful connection
      this.setupListeners();
      // //  this.handleUnFinishedPurchases();
      // await this.handleUnacknowledgedPurchases();

      return result;
    } catch (err) {
      console.warn("Failed to initialize IAP connection", err);
      throw err;
    }
  }

  // Set up listeners for purchase updates and errors
  setupListeners() {
    // Remove any previously registered listeners before creating new ones.
    // Without this guard, calling setupListeners() more than once (e.g. after an
    // app-state reconnect) would leak the old native listeners — both old and new
    // would fire for every purchase, causing emitPurchaseSuccess() to be called
    // multiple times and triggering unintended double-navigation.
    if (this.purchaseUpdateListener) {
      this.purchaseUpdateListener.remove();
      this.purchaseUpdateListener = null;
    }
    if (this.purchaseErrorListener) {
      this.purchaseErrorListener.remove();
      this.purchaseErrorListener = null;
    }

    // Listener for purchase updates
    this.purchaseUpdateListener = RNIap.purchaseUpdatedListener(
      async (purchase) => {
        try {
          console.log(
            "------------------------------------------- purchaseUpdateListener purchase: ---->",
            purchase,
          );
          //  this.handleUnFinishedPurchases();
          const receipt =
            Platform.OS === "android"
              ? purchase.dataAndroid || {
                  productId: purchase.productId,
                  purchaseToken: purchase.purchaseToken,
                  transactionId: purchase.transactionId,
                }
              : purchase.transactionReceipt || purchase.purchaseToken;
          //  console.log("got purchaseUpdateListener- ", JSON.stringify(receipt));
          if (receipt) {
            console.log("RECEIPT: ---->", receipt);

            // Call your backend to validate the receipt
            if (Platform.OS === "android") {
              //Validate Receipt and save data in subscription, payment tables.
              const isValid = await this.validateReceipt(receipt);
              console.log(
                "Receipt validation result and purchaseState: ",
                isValid + " and " + purchase.purchaseState,
              );
              if (
                isValid &&
                (purchase.purchaseState === "purchased" ||
                  purchase.purchaseState === 0)
              ) {
                // Finish the transaction

                console.log(
                  "----------------Finishing Transaction-------------",
                );

                // await common.showAlertMsg(
                //   "Success",
                //   "Subscription plan changed successfully!",
                //   "success",
                //   3000
                // );
                //Event for navigating to Thank You page after successful transaction
                emitPurchaseSuccess();
                const productPlans = await common.getAsyncVal(
                  "GiftSubscriptionList",
                );
                const match = productPlans.find(
                  (plan) => plan.AndroidProductID == receipt.productId,
                );
                console.log("Matched product: ", JSON.stringify(match));
                var isConsumable = !!match; // true for product

                if (!isConsumable && purchase.isAcknowledgedAndroid === false) {
                  const result = await RNIap.finishTransaction({
                    purchase: purchase,
                    isConsumable: false,
                    developerPayloadAndroid: null,
                  });
                  console.log(
                    "Transaction finished successfully Android",
                    result,
                  );
                } else {
                  console.log(
                    "Consumable product Transaction finished or Subscription already acknowledged Android",
                  );
                }
              } else {
                console.log(
                  `Skipping acknowledgment: Purchase state is not 'Purchased' (state: ${purchase.purchaseState})`,
                );
              }
            } else if (Platform.OS === "ios") {
              const isValid = await this.validateReceiptIOS(receipt, purchase);
              // Finish the transaction

              if (isValid) {
                //Event for navigating to Thank You page after successful transaction
                emitPurchaseSuccess();
                await RNIap.finishTransaction({
                  purchase: purchase,
                });
                console.log(
                  "----------------Finishing Transaction IOS-------------",
                );
              } else {
                emitPurchaseFailure();
                await RNIap.finishTransaction({
                  purchase: purchase,
                });
              }
            }
          }
        } catch (error) {
          // if (error.message == 'Purchase failed with code: 8') {
          //   // Item already owned, manually consume it
          //   await RNIap.consumePurchaseAndroid(purchase.purchaseToken);
          //   console.log('Consumable product consumed successfully.');
          // } else {
          //   console.error('Error finishing transaction:', error.message);
          // }
          console.warn("Error handling purchase update", error);
          // 🔥 Safety finish (even if error)
          try {
            await RNIap.finishTransaction({
              purchase,
              isConsumable: false,
            });
          } catch (e) {
            console.log("Emergency finish failed:", e);
          }
        }
      },
    );

    // Listener for purchase errors
    this.purchaseErrorListener = RNIap.purchaseErrorListener((error) => {
      console.log("Purchase error: ", error);
      // E_USER_CANCELLED means the user deliberately closed the payment sheet —
      // this is not a failure, so do not navigate to the Error screen.
      if (error.code !== "E_USER_CANCELLED") {
        emitPurchaseFailure();
      }
    });
  }

  async handleUnFinishedPurchases() {
    try {
      const availablePurchases = await RNIap.getAvailablePurchases();
      console.log(
        "**********************availablePurchases- ",
        availablePurchases,
      );
      availablePurchases.forEach(async (purchase) => {
        await RNIap.finishTransaction({ purchase });
      });
    } catch (error) {
      console.error("Error finishing un-finished purchases:", error.message);
    }
  }
  // async handleUnacknowledgedPurchases() {
  //   try {
  //     const purchases = await RNIap.getAvailablePurchases();
  //     if (!purchases?.length) return;

  //     const productPlans =
  //       Platform.OS === "android"
  //         ? await common.getAsyncVal("GiftSubscriptionList")
  //         : [];

  //     for (const purchase of purchases) {
  //       try {
  //         let isConsumable = false;

  //         if (Platform.OS === "android") {
  //           const match = productPlans?.find(
  //             (plan) => plan.AndroidProductID === purchase.productId
  //           );
  //           isConsumable = !!match;
  //         }

  //         await RNIap.finishTransaction({
  //           purchase,
  //           isConsumable,
  //         });

  //         console.log("Cleared pending transaction:", purchase.productId);
  //       } catch (err) {
  //         console.log("Error finishing pending transaction:", err);
  //       }
  //     }
  //   } catch (error) {
  //     console.error("Error handling unacknowledged purchases:", error);
  //   }
  // }

  // Fetch available purchases and acknowledge unacknowledged ones
  async handleUnacknowledgedPurchases() {
    try {
      // Fetch available purchases
      const purchases = await RNIap.getAvailablePurchases();

      if (purchases.length >= 1) {
        for (const purchase of purchases) {
          //console.log("handleUnacknowledgedPurchase ", JSON.stringify(purchase));
          // const receipt = Platform.OS === "android"
          //   ? purchases[0].dataAndroid || {
          //     productId: purchases[0].productId,
          //     purchaseToken: purchases[0].purchaseToken,
          //   }
          //   : purchases[0].purchaseToken;
          // console.log(
          //   "handleUnacknowledgedPurchases ",
          //   JSON.stringify(receipt)
          // );
          if (Platform.OS === "android") {
            const productPlans = await common.getAsyncVal(
              "GiftSubscriptionList",
            );
            const match = productPlans.find(
              (plan) => plan.AndroidProductID == purchase.productId,
            );
            console.log("purchase-  ", purchase);
            console.log("Match Product-  ", match);
            // Acknowledge the purchase on Android
            //if (!purchase.isAcknowledgedAndroid) {
            await RNIap.finishTransaction({
              purchase: purchase,
              isConsumable: match ? true : false, // true for product
              developerPayloadAndroid: "",
            });
            //await RNIap.acknowledgePurchaseAndroid(purchase.purchaseToken);
            console.log(
              `Android Purchase ${purchase.transactionId} acknowledged`,
            );
            //}
          } else if (Platform.OS === "ios") {
            // Acknowledge the purchase on iOS
            console.log("handleUnacknowledgedPurchase ", purchase.acknowledged);
            //if (!purchase.acknowledged) {
            //if (purchase.transactionId) {
            await RNIap.finishTransaction({ purchase });
            console.log("iOS purchase finished");
            //}
            //await this.validateReceiptIOS(purchase.transactionReceipt);
            //console.log(`iOS Purchase ${purchase.transactionId} acknowledged`);
          }
        }
      }
    } catch (error) {
      console.error("Error handling unacknowledged purchases:", error);
    }
  }

  // Remove listeners (to avoid memory leaks)
  removeListeners() {
    if (this.purchaseUpdateListener) {
      this.purchaseUpdateListener.remove();
      this.purchaseUpdateListener = null;
    }

    if (this.purchaseErrorListener) {
      this.purchaseErrorListener.remove();
      this.purchaseErrorListener = null;
    }
  }

  async handlePurchase(productId, subscriptionEntryData) {
    try {
      // const currentSubscriptions = await RNIap.getAvailablePurchases();
      console.log("Current Subscriptions ", productId);
      if (Platform.OS === "android") {
        const purchase = await RNIap.requestPurchase({
          type: "in-app",
          request: {
            android: {
              skus: [productId],
              obfuscatedAccountIdAndroid:
                subscriptionEntryData && subscriptionEntryData.data.FamilyID
                  ? subscriptionEntryData.data.FamilyID.toString()
                  : subscriptionEntryData.data.SubscriptionID.toString(),
              obfuscatedProfileIdAndroid: subscriptionEntryData
                ? subscriptionEntryData.data.SubscriptionUUID
                : "",
            },
          },
        });
        //  console.log("Product purchase initiated:", purchase);
        return purchase;
      } else {
        // iOS-specific purchase request
        console.log("Attempting purchase for productId in iOS:", productId);
        var sku = productId;
        //await RNIap.requestPurchase(productId);
        const purchase = await RNIap.requestPurchase({
          type: "in-app",
          request: {
            ios: {
              sku: productId,
              quantity: 1,
              appAccountToken: subscriptionEntryData
                ? subscriptionEntryData.data.SubscriptionUUID
                : "",
            },
          },
        });
        //  console.log("Product purchase initiated:", purchase);
        return purchase;
      }
    } catch (error) {
      console.error("Error making purchase:", error);
      emitPurchaseFailure();
    }
  }

  // Get products from the store
  async getProducts(productIds) {
    try {
      //const products = await RNIap.getProducts({ skus: productIds });
      const products = await RNIap.fetchProducts({ skus: productIds });
      console.log("Products: ", products);
      // Normalize property name: map subscriptionOfferDetailsAndroid to subscriptionOfferDetails
      const normalizedProducts = products.map((product) => {
        if (product.id) {
          return {
            ...product,
            productId: product.id || product.productId,
            // Optionally remove the Android-specific property to avoid confusion
            // subscriptionOfferDetailsAndroid: undefined,
          };
        }
        // If it already has subscriptionOfferDetails or is iOS, return as-is
        // Ensure productId is set for consistency
        return {
          ...product,
          productId: product.id || subscription.productId,
        };
      });

      console.log("normalizedProducts: ", normalizedProducts);
      this.products = normalizedProducts;
      //  console.log("Available products:", products);
      return normalizedProducts;
    } catch (err) {
      console.warn("Failed to fetch products", err);
      throw err;
    }
  }

  // Get products from the store
  async getSubscriptions(subsList) {
    try {
      console.log("SubsIds ", subsList);

      //const subscriptions = await RNIap.getSubscriptions({ skus: subsList });
      //const subscriptions = await RNIap.fetchProducts({ skus: subsList });
      // const products = await RNIap.fetchProducts({ skus: subsList });
      // const subscriptions = products.filter(p => p.subscriptionOfferDetails);
      const subscriptions = await RNIap.fetchProducts({
        skus: subsList,
        // If using react-native-iap >= 14, explicitly mark the product type
        type: "subs",
      });
      console.log("Subscriptions: ", subscriptions);
      // Normalize property name: map subscriptionOfferDetailsAndroid to subscriptionOfferDetails
      const normalizedSubscriptions = subscriptions.map((subscription) => {
        if (subscription.subscriptionOfferDetailsAndroid) {
          return {
            ...subscription,
            subscriptionOfferDetails:
              subscription.subscriptionOfferDetailsAndroid,
            productId: subscription.id || subscription.productId,
            // Optionally remove the Android-specific property to avoid confusion
            // subscriptionOfferDetailsAndroid: undefined,
          };
        }
        // If it already has subscriptionOfferDetails or is iOS, return as-is
        // Ensure productId is set for consistency
        return {
          ...subscription,
          productId: subscription.id || subscription.productId,
        };
      });

      console.log("Subscriptions: ", normalizedSubscriptions);
      this.subscriptions = normalizedSubscriptions;
      return normalizedSubscriptions;
    } catch (err) {
      console.warn("Failed to fetch Subscriptions", err);
      throw err;
    }
  }

  async redeemOfferCode() {
    try {
      if (Platform.OS === "ios" && RNIap.presentCodeRedemptionSheetIOS) {
        await RNIap.presentCodeRedemptionSheetIOS();
      } else {
        console.log("Offer Code Redemption not supported on this platform");
      }
    } catch (err) {
      console.warn("Offer Code Redemption raised an exception", err);
      throw err;
    }
  }

  checkCoupon(selectedSubscription, coupon) {
    const selectedSubs = this.subscriptions?.find(
      (subs) => subs.productId === selectedSubscription?.IosProductID,
    );

    return (
      selectedSubs?.discountsIOS?.find((cp) => cp.identifier === coupon) ||
      false
    );
  }

  // Retrieve subscription product details
  async getSubscriptionsOffer(subscriptionIds) {
    try {
      // Replace getSubscriptions with fetchProducts
      const products = await RNIap.fetchProducts({
        skus: subscriptionIds,
        type: "subs",
      });

      // Normalize property names
      const normalizedProducts = products.map((product) => {
        if (product.subscriptionOfferDetailsAndroid) {
          return {
            ...product,
            subscriptionOfferDetails: product.subscriptionOfferDetailsAndroid,
            productId: product.id || product.productId,
          };
        }
        return {
          ...product,
          productId: product.id || product.productId,
        };
      });

      // console.log("------------------Products Offers - ", normalizedProducts);
      if (normalizedProducts && normalizedProducts.length > 0) {
        const availableOffers = normalizedProducts.map((product) => ({
          productId: product.productId,
          offerId: product.subscriptionOfferDetails?.[0]?.offerId || null, // Offer details, including price and offerToken
          offerToken: product.subscriptionOfferDetails?.[0]?.offerToken || null,
        }));
        //  setOffers(availableOffers);
        //  console.log("availableOffers - ", availableOffers);
        return availableOffers;
      }
      return [];
    } catch (err) {
      console.warn("Failed to fetch Subscriptions", err);
      throw err;
    }
  }

  // Request subscription (purchase)
  async requestSubscription(
    sku,
    offerToken,
    subscriptionEntryData,
    token = null,
  ) {
    let purchase;
    console.log("SUBSCRIPTION DATA: ", subscriptionEntryData);
    try {
      // if (Platform.OS === "android") {
      const currentSubscriptions = await RNIap.getAvailablePurchases();
      console.log("CURRENT SUBSCRIPTION: ", currentSubscriptions);
      // console.log("Current Subscriptions ", currentSubscriptions);
      // You can check the existing subscription and proceed to upgrade/downgrade
      const existingSubscription = currentSubscriptions.find(
        (purchase) => purchase.productId === sku,
      );

      if (existingSubscription) {
        console.log(
          "User already has a subscription. Proceed with upgrade or downgrade by selecting the other subscription.",
        );
        emitActiveSubscription();
        return;
      }
      // }
      // Validate offerToken - ensure it's a valid string if provided
      const validOfferToken =
        offerToken && typeof offerToken === "string" && offerToken.trim() !== ""
          ? offerToken
          : null;
      if (Platform.OS === "android" && offerToken && !validOfferToken) {
        console.warn(
          "Invalid offerToken provided, proceeding without subscription offers. offerToken:",
          offerToken,
        );
      }
      if (Platform.OS === "ios" && offerToken) {
        try {
          // Safely get SubscriptionUUID
          const subscriptionUUID =
            subscriptionEntryData?.data?.SubscriptionUUID.toString() || "";
          common.setAsyncVal("AppAccountToken", subscriptionUUID);

          const signature = await coreService.generateApplePromotionalSignature(
            sku,
            offerToken,
            subscriptionUUID,
            token,
          );
          const signatureData = signature.data.Signature;

          // Backend returns identifier as a plain string (e.g., "Pro20MId")
          // NOT as { identifier: "Pro20MId" }
          const offerIdentifier = signatureData.identifier;

          // Ensure timestamp is a number (the library converts to string internally)
          const timestamp =
            typeof signatureData.timestamp === "number"
              ? signatureData.timestamp
              : parseInt(signatureData.timestamp, 10);

          console.log("=== SIGNATURE DATA DEBUG ===");
          console.log("signatureData:", JSON.stringify(signatureData, null, 2));
          console.log(
            "offerIdentifier:",
            offerIdentifier,
            "type:",
            typeof offerIdentifier,
          );
          console.log(
            "keyIdentifier:",
            signatureData.keyIdentifier,
            "type:",
            typeof signatureData.keyIdentifier,
          );
          console.log(
            "nonce:",
            signatureData.nonce,
            "type:",
            typeof signatureData.nonce,
          );
          console.log(
            "signature:",
            signatureData.signature?.substring(0, 30) + "...",
            "type:",
            typeof signatureData.signature,
          );
          console.log("timestamp:", timestamp, "type:", typeof timestamp);
          console.log(
            "subscriptionUUID:",
            subscriptionUUID,
            "type:",
            typeof subscriptionUUID,
          );
          console.log("============================");

          // CRITICAL: react-native-iap expects "identifier" NOT "offerIdentifier"
          // See: node_modules/react-native-iap/src/types.ts - DiscountOfferInputIOS interface
          const withOffer = {
            identifier: signatureData.identifier, // ← MUST be "identifier" not "offerIdentifier"
            keyIdentifier: signatureData.keyIdentifier,
            nonce: signatureData.nonce,
            signature: signatureData.signature,
            timestamp: timestamp, // ← MUST be number (library converts to string)
          };
          const lowercaseAppAccountToken =
            subscriptionEntryData?.data?.SubscriptionUUID.toLowerCase();
          console.log("lowercaseAppAccountToken:", lowercaseAppAccountToken);
          console.log("withOffer object:", JSON.stringify(withOffer, null, 2));
          // const property = "sto.subs.monthly"
          if (signatureData) {
            purchase = await RNIap.requestPurchase({
              type: "subs",
              request: {
                ios: {
                  sku: sku, // Use the actual sku parameter
                  withOffer: {
                    identifier: offerIdentifier,
                    keyIdentifier: signatureData.keyIdentifier,
                    nonce: signatureData.nonce,
                    signature: signatureData.signature,
                    timestamp: signatureData.timestamp,
                  },
                  appAccountToken: lowercaseAppAccountToken,
                },
              },
            });
          }
        } catch (err) {
          console.log("ERROR WHILE PROMOTIONAL OFFER REDEEMING:", err.message);
          throw err;
        }
      } else {
        // Use requestPurchase with type: 'subs' instead of requestSubscription
        purchase = await RNIap.requestPurchase({
          type: "subs",
          request: {
            android:
              Platform.OS === "android"
                ? {
                    skus: [sku],
                    ...(validOfferToken
                      ? {
                          subscriptionOffers: [
                            { sku, offerToken: validOfferToken },
                          ],
                        }
                      : {}),
                    obfuscatedAccountIdAndroid: subscriptionEntryData
                      ? subscriptionEntryData.data.FamilyID.toString()
                      : "",
                    obfuscatedProfileIdAndroid: subscriptionEntryData
                      ? subscriptionEntryData.data.SubscriptionUUID
                      : "",
                  }
                : undefined,
            ios:
              Platform.OS === "ios"
                ? {
                    sku: sku,
                    appAccountToken: subscriptionEntryData
                      ? subscriptionEntryData.data.SubscriptionUUID
                      : "",
                  }
                : undefined,
          },
        });
        console.log(
          "------------------Subscription request initiated:",
          purchase,
        );

        // call validate receipt
        return purchase;
      }
    } catch (err) {
      // console.log("Failed to request subscription", err);
      throw err;
    }
  }

  // async handleUpgradeSubscription(oldSku, newSku) {
  //   // const handleUpgradeSubscription = async () => {
  //      try {
  //        const subsList = ["sto.subs.monthly", "sto.subs.annual"];
  //        if(newSku === 1)
  //          newSku = subsList[0]
  //        else if(newSku === 2)
  //          newSku = subsList[1]
  //        const subscriptions = await this.getSubscriptions(subsList);
  //        if (Platform.OS === 'android') {
  //          const prorationMode = RNIap.ReplacementModesAndroid.CHARGE_PRORATED_PRICE;
  //          // Proration Modes: Google Play provides different proration modes for subscription changes:
  //          // -IMMEDIATE_WITHOUT_PRORATION: Upgrades immediately without crediting any unused time.
  //          // -IMMEDIATE_AND_CHARGE_PRORATED_PRICE: Charge the user for the difference immediately, based on the time left on their old subscription.
  //          // -DEFERRED: The subscription change occurs when the old subscription expires

  //          const purchase = await RNIap.requestSubscription({
  //            sku: newSku,
  //            oldSku: oldSku,
  //            prorationMode: prorationMode,
  //          });

  //          Alert.alert('Success', 'Subscription upgraded successfully!', [
  //            { text: 'OK' },
  //          ]);

  //          console.log('Purchase successful:', purchase);
  //        }
  //        else {
  //          console.log("Product Id ", newSku);
  //           const purchase = await RNIap.requestSubscription({
  //            sku: newSku
  //          });

  //          Alert.alert('Success', 'Subscription upgraded successfully!', [
  //            { text: 'OK' },
  //          ]);

  //          console.log('Purchase successful:', purchase);
  //        }

  //      } catch (err) {
  //        console.error('Error upgrading subscription', err);
  //        Alert.alert('Error', 'There was an error upgrading the subscription.', [
  //          { text: 'OK' },
  //        ]);
  //      }
  //    };

  async handleUpgradeSubscription(
    oldSku,
    newSku,
    myFamSubs,
    subscriptionEntryData,
  ) {
    const print = {
      oldSku: oldSku,
      newSku: newSku,
      myFamSubs: myFamSubs,
      subscriptionEntryData: subscriptionEntryData,
    };
    console.log("handleUpgradeSubscription ", JSON.stringify(print));
    // const handleUpgradeSubscription = async () => {
    try {
      // Replacement mode numeric values (from Google Play Billing API)
      // 1 = IMMEDIATE_WITH_TIME_PRORATION
      // 2 = IMMEDIATE_AND_CHARGE_PRORATED_PRICE
      // 3 = IMMEDIATE_WITHOUT_PRORATION
      // 4 = DEFERRED
      let prorationMode = 2; // CHARGE_PRORATED_PRICE
      if (newSku < oldSku)
        //assume downgrade
        prorationMode = 4; // DEFERRED
      let selectedSubscription = null;
      const subsList = ["sto.subs.monthly", "sto.subs.annual"];
      const subscriptions = await this.getSubscriptions(subsList);
      if (newSku === 1) {
        newSku = subsList[0];
        oldSku = subsList[1];
        selectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.monthly",
        );
      } else if (newSku === 2) {
        newSku = subsList[1];
        oldSku = subsList[0];
        selectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.annual",
        );
      }

      // console.log(
      //   "Selected Subscription ",
      //   JSON.stringify(selectedSubscription)
      // );
      const offerToken =
        Platform.OS === "android"
          ? selectedSubscription?.subscriptionOfferDetails?.[0]?.offerToken ||
            null
          : null;
      console.log("Offer Token ", offerToken);

      const sku = newSku;
      // Use requestPurchase with type: 'subs' instead of requestSubscription
      const purchase = await RNIap.requestPurchase({
        type: "subs",
        request: {
          ios: {
            sku: newSku,
          },
          android:
            Platform.OS === "android"
              ? {
                  skus: [newSku],
                  replacementModeAndroid: prorationMode,
                  purchaseTokenAndroid: myFamSubs.PurchaseToken, // Required for upgrade/downgrade
                  ...(offerToken
                    ? { subscriptionOffers: [{ sku: newSku, offerToken }] }
                    : {}),
                  obfuscatedAccountIdAndroid: subscriptionEntryData
                    ? subscriptionEntryData.data.FamilyID.toString()
                    : "",
                  obfuscatedProfileIdAndroid: subscriptionEntryData
                    ? subscriptionEntryData.data.SubscriptionUUID
                    : "",
                }
              : undefined,
        },
      });
      // if (newSku === "sto.subs.monthly") {
      //   Alert.alert("Subscription Downgraded Successfully......!!!");
      // } else {
      //   Alert.alert("Subscription Upgraded Successfully......!!!");
      // }
      //console.log("---------------------------*********************Purchase successful:", purchase);
      return purchase;
    } catch (err) {
      console.error("Error upgrading subscription", err);
      Alert.alert("Error", "There was an error upgrading the subscription.", [
        { text: "OK" },
      ]);
    }
  }

  async handleDowngradeSubscription(oldSku, newSku, myFamSubs) {
    // const handleDowngradeSubscription = async () => {
    try {
      let selectedSubscription = null;
      // const offerToken = await this.handleSubscriptionPurchase(newSku);
      const subsList = ["sto.subs.monthly", "sto.subs.annual"];
      const subscriptions = await this.getSubscriptions(subsList);
      if (newSku === 1) {
        newSku = subsList[0];
        oldSku = subsList[1];
        selectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.monthly",
        );
      } else if (newSku === 2) {
        newSku = subsList[1];
        oldSku = subsList[0];
        selectedSubscription = subscriptions.find(
          (x) => x.productId === "sto.subs.annual",
        );
      }

      // console.log(
      //   "Selected Subscription ",
      //   JSON.stringify(selectedSubscription)
      // );
      const offerToken =
        Platform.OS === "android"
          ? selectedSubscription?.subscriptionOfferDetails?.[0]?.offerToken ||
            null
          : null;
      console.log("Offer Token ", offerToken);
      console.log("myFamSubs.FamilyID ", myFamSubs.FamilyID);
      console.log("myFamSubs.PurchaseToken ", myFamSubs.PurchaseToken);

      //  console.log("ProrationModes-  ",RNIap.ReplacementModesAndroid);
      // Replacement mode numeric values (from Google Play Billing API)
      // 1 = IMMEDIATE_WITH_TIME_PRORATION
      // 2 = IMMEDIATE_AND_CHARGE_PRORATED_PRICE
      // 3 = IMMEDIATE_WITHOUT_PRORATION
      // 4 = DEFERRED
      const prorationMode = 1; // WITH_TIME_PRORATION
      const sku = newSku;
      console.log("sku-", sku);
      // Use requestPurchase with type: 'subs' instead of requestSubscription
      const purchase = await RNIap.requestPurchase({
        type: "subs",
        request: {
          android:
            Platform.OS === "android"
              ? {
                  skus: [newSku],
                  replacementModeAndroid: prorationMode,
                  purchaseTokenAndroid: myFamSubs.PurchaseToken, // Required if upgrading/downgrading
                  obfuscatedAccountIdAndroid: myFamSubs.FamilyID.toString(),
                  ...(offerToken
                    ? { subscriptionOffers: [{ sku: newSku, offerToken }] }
                    : {}),
                }
              : undefined,
        },
      });

      // Alert.alert('Success', 'Subscription upgraded successfully!', [
      //   { text: 'OK' },
      // ]);

      console.log("Purchase successful:", purchase);
      return purchase;
    } catch (err) {
      console.error("Error downgrading subscription", err);
      Alert.alert("Error", "There was an error downgrading the subscription.", [
        { text: "OK" },
      ]);
    }
  }
  // Validate the receipt (this would typically be handled by your backend)
  async validateReceiptWorking(receipt) {
    try {
      console.log("Validating receipt:", receipt);
      // Implement your backend validation logic here
      return true; // Assuming the validation is successful for demo
    } catch (err) {
      console.warn("Receipt validation failed", err);
      throw err;
    }
  }

  async validateReceiptIOS(receipt, purchase) {
    try {
      const appAccountToken = await common.getAsyncVal("AppAccountToken");
      const isSK2 = true; //purchase?.isSK2 === true;

      let receiptBody = {};

      // 🟢 StoreKit 1 (OLD – unchanged)
      if (!isSK2) {
        receiptBody = {
          "receipt-data": receipt,
          "product-id": purchase.productId,
          "transaction-id": purchase.transactionId,
          "transactionDate-ms": purchase.transactionDate,
        };
      }

      // 🔵 StoreKit 2 (Subscriptions only)
      else {
        receiptBody = {
          isSK2: true,
          productType: purchase.isAutoRenewing ? "SUBSCRIPTION" : "CONSUMABLE",

          productId: purchase.productId,
          transactionId: purchase.transactionId,
          originalTransactionId: purchase.originalTransactionIdentifierIOS,

          // milliseconds since epoch
          expirationDate: purchase.expirationDateIOS,

          // appAccountToken (UUID used by server to link subscription)
          appAccountToken: appAccountToken ? appAccountToken : "",
          "receipt-data": receipt,
          "product-id": purchase.productId,
          "transaction-id": purchase.transactionId,
          "transactionDate-ms": purchase.transactionDate,
          rawTransaction: purchase,
        };
      }

      console.log("RECEIPT BODY: ", receiptBody);
      const response = await fetch(
        `${config.rapidServerPath}/stripe/validateIOSReceipt`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            data: receiptBody,
          }),
        },
      );
      console.log("SERVER RESPONSE: ---->", response);
      const data = await response.json();
      console.log(
        "Return ValidateIOSReceipt ",
        response.status /* JSON.stringify(data)*/,
      );
      if (response.status === 200) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Error Validating Receipt:", error);
    }
  }
  async validateReceipt(receipt) {
    try {
      const response = await fetch(
        `${config.rapidServerPath}/stripe/validateReceipt`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            receipt,
          }),
        },
      );
      const data = await response.json();
      if (response.status === 200) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Error Validating Receipt- RNIAHelper:", error);
    }
  }

  // Finish transaction
  async finishTransaction(purchase) {
    try {
      const receipt =
        Platform.OS === "android"
          ? purchase.dataAndroid || {
              productId: purchase.productId,
              purchaseToken: purchase.purchaseToken,
            }
          : purchase.transactionReceipt || purchase.purchaseToken;
      const productPlans = await common.getAsyncVal("GiftSubscriptionList");
      const match = productPlans.find(
        (plan) => plan.AndroidProductID == receipt.productId,
      );
      const result = await RNIap.finishTransaction({
        purchase: purchase,
        isConsumable: match ? true : false, // true for product
        developerPayloadAndroid: "",
      });
      console.log("Transaction finished:", result);
      return result;
    } catch (err) {
      console.warn("Failed to finish transaction", err);
      throw err;
    }
  }

  // Restore purchases
  async restorePurchases() {
    try {
      const purchases = await RNIap.getAvailablePurchases();
      console.log("Restored purchases:", purchases);
      this.purchases = purchases;
      return purchases;
    } catch (err) {
      console.warn("Failed to restore purchases", err);
      throw err;
    }
  }

  // End IAP connection
  async endIAPConnection() {
    try {
      // Remove listeners before ending the connection
      this.removeListeners();
      await RNIap.endConnection();
      console.log("IAP Connection ended");
    } catch (err) {
      console.warn("Failed to end IAP connection", err);
    }
  }
}

export default new RNIAPHelper();
