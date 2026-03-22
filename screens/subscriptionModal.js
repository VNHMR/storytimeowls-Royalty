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

function SubscriptionModal({ isVisible, familyID, closeModal }) {
  const [plans, setPlans] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);

  const colors = ["#FF6B6B", "#6BFF6B", "#6B6BFF"];

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");

    setLogUser(loggedUser);
    setUserData(loggedUserData);

    await coreService.GetSubscriptions().then((resp) => {
      setPlans(resp);
    });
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

      const oldCartData = await common.getAsyncVal("SubscriptionCartData");
      // console.log(oldCartData);

      if (
        await checkIfAlreadyCartItemExistsForFamilyID(oldCartData, familyID)
      ) {
        const updatedCart = await removeFamilyByID(oldCartData, familyID);
        // console.log(updatedCart);
        // console.log(updatedCart)
        var newCartData = [...updatedCart, addedPlan];
        console.log(newCartData);
        await common.setAsyncVal("SubscriptionCartData", newCartData);
        common.showAlertMsg(
          "Info",
          "Updated Already Present subscription for this Family was already present in the cart",
          "info",
          3000
        );
        closeModal();
      } else {
        const newCartData = [...oldCartData, addedPlan];
        await common.setAsyncVal("SubscriptionCartData", newCartData);
        common.showAlertMsg("Info", "Item added to cart", "info", 3000);
        closeModal();
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView horizontal contentContainerStyle={styles.boxContainer}>
        {plans.map((plan, index) => (
          <View
            style={[
              styles.box,
              { backgroundColor: colors[index % colors.length] }, // Apply different colors from the 'colors' array
            ]}
            key={plan.ProductID}
          >
            <View style={styles.boxContent}>
              <Text style={styles.cost}>${plan.Cost}</Text>
              <Text style={styles.planName}>{plan.ProductName}</Text>
              <Text style={styles.planDesc}>{plan.ProductDescription}</Text>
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
}
export default SubscriptionModal;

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
