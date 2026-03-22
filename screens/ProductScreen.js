import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import common from "../services/common";
import { COLORS, icons, FONTS } from "../constants";
import config from "../config.json";
import coreService from "../services/coreService";
import { em, hm } from "../constants/uivar";
// import { useStripe } from "@stripe/stripe-react-native";

const ProductScreen = ({ navigation, route }) => {
  const [plans, setPlans] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [title, setTitle] = useState("Subscriotions");
  const { familyID } = route.params;
  const { currentProduct } = route.params || null;
  const colors = { 1: "#0A37A6", 2: "#437512", others: "#6B6BFF" };
  // const { initPaymentSheet, presentPaymentSheet } = useStripe();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    await getDBSubscriptions(loggedUserData);
  }

  async function getDBSubscriptions(loggedUserData) {
    try {
      await coreService.GetSubscriptions().then(async (resp) => {
        // const activePlans = resp.filter((plan) => plan.IsActive === true);                                    // Added IsActive in API
        // console.log("activePlans -", activePlans);

        if (familyID == loggedUserData.FamilyID) {
          const myFamilyPlan = resp.filter(
            (plan) => plan.ProductType == "Subscription"
          );
          setPlans(myFamilyPlan);
          setTitle("Subscriptions");
          // await common.setAsyncVal("SubscriptionDB", myFamilyPlan);
        } else {
          const giftPlans = resp.filter(
            (plan) => plan.ProductType == "GiftSubscription"
          );
          setPlans(giftPlans);
          setTitle("Gift Options");
          // await common.setAsyncVal("ProductDB", giftPlans);
        }

        // setPlans(activePlans);
      });
    } catch (err) {
      console.log(err);
    }
  }

  async function checkIfAlreadyCartItemExistsForFamilyID(
    arrayOfObjects,
    familyId
  ) {
    const found = arrayOfObjects.some((obj) => obj.FamilyID === familyId);

    return found;
  }

  async function removeFamilyByID(oldCartData, familyIDToRemove) {
    const updatedFamily = oldCartData.filter(
      (item) => item.FamilyID !== familyIDToRemove
    );

    return updatedFamily;
  }
  const addToCart = async (plan, familyID) => {
    try {
      const addedPlan = { ...plan, FamilyID: familyID };

      var oldCartData = await common.getAsyncVal("SubscriptionCartData");
       
      if(oldCartData == null){
        oldCartData = [];
      }
      console.log("oldCartData--- ", oldCartData);
      if (
        await checkIfAlreadyCartItemExistsForFamilyID(oldCartData, familyID)
      ) {
        const updatedCart = await removeFamilyByID(oldCartData, familyID);

        var newCartData = [...updatedCart, addedPlan];

        await common.setAsyncVal("SubscriptionCartData", newCartData);
        common.showAlertMsg(
          "Info",
          "Updated Already Present subscription for this Family was already present in the cart",
          "info",
          3000
        );
        navigation.navigate("SubscriptionCart");
      } else {
        const newCartData = [...oldCartData, addedPlan];
        await common.setAsyncVal("SubscriptionCartData", newCartData);
        common.showAlertMsg("Info", "Item added to cart", "info", 3000);
        navigation.navigate("SubscriptionCart");
      }
    } catch (err) {
      console.log(err);
    }
  };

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
            {title}
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal contentContainerStyle={styles.boxContainer}>
        {plans.map((plan, index) => (
          <View
            style={[
              styles.box,
              {
                backgroundColor: colors[plan.ProductID] || colors.others,
                borderColor: "#FABE00",
                borderWidth: 4,
              },
            ]}
            key={plan.ProductID}
          >
            <View style={styles.boxContent}>
              <Text style={styles.cost}>${plan.Cost.toFixed(2)}</Text>
              <Text style={styles.planName}>{plan.ProductName}</Text>
              <Text style={styles.planDesc}>{plan.ProductDescription}</Text>
              {plan.Tokens >= 400 ? (
                <Text style={styles.tokens}>Tokens: Unlimited</Text>
              ) : (
                <Text style={styles.tokens}>Tokens: {plan.Tokens}</Text>
              )}
              <Text style={styles.tokens}>Unlimited Family Sharing</Text>
              <Text style={styles.tokens}>Validity: {plan.Validity} Days</Text>
            </View>

            {plan.ProductName === "Yearly Subscription" && (
              <View style={styles.bestValueTag}>
                <Text style={styles.bestValueText}>Best Value</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={async () => {
                addToCart(plan, familyID);
              }}
              style={styles.buyButton}
            >
              <Text style={styles.buyButtonText}>Add To Cart</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default ProductScreen;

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
    marginLeft: 50,
    marginBottom: 20,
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
