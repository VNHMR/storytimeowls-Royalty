import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Keyboard,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  Platform,
} from "react-native";
import Modal from "react-native-modal";
import common from "../services/common";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
// import { useStripe } from "@stripe/stripe-react-native";
import RNIAPHelper from "../services/RNIAPHelper";
import FamilyPINModal from "./FamilyPINModal";

const UpgradeProduct = ({ navigation, route }) => {
  // const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [readCaptcha, setReadCaptcha] = useState(0);
  const [newPlan, setNewPlan] = useState(false);
  const [adminData, setAdminData] = useState([]);
  const [plans, setPlans] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [myFamSubs, setMyFamSubs] = useState([]);
  var [validationText, setValidationText] = useState("Enter Family PIN");
  const [nowProduct, setNowProduct] = useState("");
  const { familyID } = route.params;
  const { currentProduct } = route.params || null;
  const colorMapping = {
    1: "#0A37A6",
    2: "#437512",
    others: "#6B6BFF",
  };

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    var myFamSubscription = await common.getAsyncVal("SubscribedFamilies");

    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setMyFamSubs(myFamSubscription[0]);
    console.log("myFamSubscription- ", myFamSubscription[0]);

    await coreService.GetSubscriptions().then((resp) => {
      resp.forEach((element) => {
        if (element.ProductID === currentProduct) {
          setNowProduct(element);
        }
      });
      const activePlans = resp.filter(
        (plan) => plan.IsActive === true && plan.ProductType == "Subscription"
      );

      setPlans(activePlans);
    });
  }

  const upgradePlan = async (newProduct) => {
    // await coreService
    //   .upgradeSubscription(
    //     logUser.token,
    //     newProduct,
    //     familyID,
    //     userData.Email,
    //     userData.UserID
    //   )
    //   .then(async (resp) => {
    //     console.log(resp.data.paymentIntent);
    // const { errorInit } = await initPaymentSheet({
    //   customerId: resp.data.paymentIntent.customer,
    //   customerEphemeralKeySecret: resp.data.ephemeralKey,
    //   paymentIntentClientSecret: resp.data.paymentIntent.client_secret,
    //   merchantDisplayName: "Story Time Owls Inc.",
    //   defaultBillingDetails: {
    //     name: userData.FullName,
    //     address: {
    //       country: "US",
    //     },
    //   },
    // });
    // if (errorInit) {
    //   Alert.alert(`Error code: ${error.code}`, error.message);
    // } else {
    //   const { error } = await presentPaymentSheet();
    //   if (error) {
    //     common.showAlertMsg("ERROR: ", error.message, "danger", 3000);
    //     if (error.code === "Canceled") {
    //       common.showAlertMsg(
    //         "ERROR: ",
    //         "The Upgrade Has Been Cancelled",
    //         "danger",
    //         3000
    //       );
    //     }
    //   } else {
    if (nowProduct.Cost < newProduct.Cost) {
      console.log("upgrade");
      await coreService
        .confirmUpgradeSubscription(
          logUser.token,
          newProduct,
          familyID,
          userData.Email,
          userData.UserID
        )
        .then(async (confirmResp) => {
          console.log(confirmResp.data);
          if (
            confirmResp.status === 200 &&
            confirmResp.data.message === "Subscription upgraded successfully."
          ) {
            common.showAlertMsg(
              "Success",
              confirmResp.data.message,
              "success",
              3000
            );
            navigation.goBack();
          } else if (confirmResp.status === 200) {
            common.showAlertMsg(
              "ERROR: ",
              `Subscription Upgrade Failed, ${confirmResp.data.message}`,
              "danger",
              3000
            );
          } else {
            common.showAlertMsg(
              "ERROR: ",
              "Subscription Upgrade Failed, Please Contact Support",
              "danger",
              3000
            );
          }
        });
    } else {
      console.log("downgrade");
      await coreService
        .downgradeSubscription(
          logUser.token,
          newProduct,
          familyID,
          userData.Email,
          userData.UserID
        )
        .then(async (confirmResp) => {
          console.log(confirmResp.data);
          if (
            confirmResp.status === 200 &&
            confirmResp.data.message === "Subscription upgraded successfully."
          ) {
            common.showAlertMsg(
              "Success",
              confirmResp.data.message,
              "success",
              3000
            );
            navigation.goBack();
          } else if (confirmResp.status === 200) {
            common.showAlertMsg(
              "ERROR: ",
              `Subscription Upgrade Failed, ${confirmResp.data.message}`,
              "danger",
              3000
            );
          } else {
            common.showAlertMsg(
              "ERROR: ",
              "Subscription Upgrade Failed, Please Contact Support",
              "danger",
              3000
            );
          }
        });
    }
    //   }
    // }
    // });
  };

  const upgradeSubscription = async () => {
    console.log(
      "Upgrade Subs " + JSON.stringify(myFamSubs) + " " + Platform.OS
    );
    if (Platform.OS == myFamSubs.SubscriptionSource) {
      try {
        const famId = myFamSubs.FamilyID;
        const subsData = { ...myFamSubs, ...newPlan };
        await coreService
          .createSubscriptionRecord(
            logUser.token,
            userData,
            subsData,
            Platform.OS // subscriptionSource
          )
          .then(async (confirmResp) => {
            // console.log(
            //   "Create Sub Record in Upgrade Product: ",
            //   JSON.stringify(confirmResp)
            // );
            if (confirmResp.status === 200) {
              const upgrade = await RNIAPHelper.handleUpgradeSubscription(
                nowProduct.ProductID,
                newPlan.ProductID,
                myFamSubs,
                confirmResp.data
              );
              if (upgrade) {
                console.log(
                  "-------------------------purchase upgrade-  ",
                  upgrade
                );
                await navigation.navigate("ParentHome");
              }
            }
          });
      } catch (error) {
        console.error("Error during purchase upgrade", error);
      }
    } else {
      Alert.alert("You purchased the subscription from a different platform.");
    }
  };

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Back Button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <Image
            source={icons.back_arrow_icon}
            resizeMode="contain"
            style={{
              width: 37 * em,
              height: 37 * em,
              marginLeft: 17 * em,
              marginTop: 29 * hm,
            }}
          />
          <Text
            style={{
              marginTop: 29 * hm,
              ...FONTS.h2,
              color: COLORS.white,
              textTransform: "capitalize",
              marginLeft: 8 * em,
            }}
          >
            Subscriptions
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal contentContainerStyle={styles.boxContainer}>
        {plans
          .filter((plan) => plan.ProductID !== currentProduct) // Filter out the current product
          .map((plan, index) => (
            <View
              style={[
                styles.box,
                {
                  backgroundColor:
                    colorMapping[plan.ProductID] || colorMapping.others,
                  borderColor: "#FABE00",
                  borderWidth: 4,
                },
              ]}
              key={plan.ProductID}
            >
              <View style={styles.boxContent}>
                <Text style={styles.cost}>${plan.Cost}</Text>
                <Text style={styles.planName}>{plan.ProductName}</Text>
                <Text style={styles.planDesc}>{plan.ProductDescription}</Text>
                {plan.Tokens >= 200 ? (
                  <Text style={styles.tokens}>Tokens: Unlimited</Text>
                ) : (
                  <Text style={styles.tokens}>Tokens: {plan.Tokens}</Text>
                )}
                <Text style={styles.tokens}>Unlimited Family Sharing</Text>
                <Text style={styles.tokens}>
                  Validity: {plan.Validity} Days
                </Text>
              </View>
              {plan.ProductName === "Yearly Subscription" && (
                <View style={styles.bestValueTag}>
                  <Text style={styles.bestValueText}>Best Value</Text>
                </View>
              )}
              {plan.ProductName === "Yearly Subscription" ? (
                <TouchableOpacity
                  onPress={async () => {
                    Alert.alert(
                      "Upgrade Plan",
                      "Are You Sure You Want To Upgrade Your Plan?",
                      [
                        {
                          text: "No",
                          onPress: () => console.log("Cancel Pressed"),
                          style: "cancel",
                        },
                        {
                          text: "Yes",
                          onPress: () => {
                            // upgradePlan(plan)
                            // upgradeSubscription(plan),
                            setNewPlan(plan);
                            setExitModalVisible(true);
                          },
                        },
                      ]
                    );
                  }}
                  style={styles.buyButton}
                >
                  <Text style={styles.buyButtonText}>Upgrade</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={async () => {
                    Alert.alert(
                      "Upgrade Plan",
                      "Are You Sure You Want To Downgrade Your Plan?",
                      [
                        {
                          text: "No",
                          onPress: () => console.log("Cancel Pressed"),
                          style: "cancel",
                        },
                        {
                          text: "Yes",
                          onPress: () => {
                            // upgradePlan(plan)
                            // upgradeSubscription(plan),
                            setNewPlan(plan);
                            setExitModalVisible(true);
                          },
                        },
                      ]
                    );
                  }}
                  style={styles.buyButton}
                >
                  <Text style={styles.buyButtonText}>Downgrade</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
      </ScrollView>
      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={upgradeSubscription}
          selectedData={newPlan}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
    </View>
  );
};

export default UpgradeProduct;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1E1B26",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#1E1B26",
  },
  boxContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
  },
  box: {
    width: 300,
    marginRight: 10,
    borderRadius: 10,
    padding: 10,
    elevation: 5,
  },
  boxContent: {
    flex: 1,
    justifyContent: "center",
    marginTop: 10,
  },
  cost: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    color: "#FFFFFF",
  },
  planName: {
    fontSize: 16,
    textAlign: "center",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  planDesc: {
    fontSize: 14,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 8,
  },
  tokens: {
    fontSize: 16,
    textAlign: "center",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  buyButton: {
    backgroundColor: "#FABE00",
    borderRadius: 5,
    padding: 15,
    marginTop: 10,
    alignSelf: "center",
  },
  buyButtonText: {
    color: "black",
    fontSize: 16,
  },
  bestValueTag: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "red",
    padding: 5,
    borderRadius: 5,
  },
  bestValueText: {
    color: "white",
    fontSize: 12,
  },
});
