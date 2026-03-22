import {
  StyleSheet,
  Text,
  View,
  Pressable,
  useWindowDimensions,
  Platform,
  TouchableOpacity,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { Image } from "react-native-elements";
import { color } from "react-native-elements/dist/helpers";
import Strings from "../../services/strings";
import coreService from "../../services/coreService";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import PlanChangeModal from "./components/PlanChangeModal";
import common from "../../services/common";
import RNIAPHelper from "../../services/RNIAPHelper";

const ChangeSubscription = ({
  familySubscription,
  setFamilySubscription,
  handleSetExitModalVisible,
  onDataRefresh,
}) => {
  const [changePlan, setChangePlan] = useState(false);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPlanChangeModal, setShowPlanChangeModal] = useState(false);
  const [myFamSubs, setMyFamSubs] = useState([]);

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    const res = await coreService.GetSubscriptions();
    //console.log("SUBSCRIPTIONS LIST----", res);
    const filteredPlans = res.filter(
      (plan) => plan.IsActive === true && plan.ProductType === "Subscription"
    );
    //console.log("FILTERED PLANS----", filteredPlans);
    setPlans(filteredPlans);
    const res2 = await coreService.getSubscribedConnectedFamiliesStatus(
      loggedUser.token,
      [loggedUserData.FamilyID]
    );
   // console.log("SUBSCRIBED FAMILIES STATUS------", res2.data.subscribed[0]);
    setMyFamSubs(res2.data.subscribed[0]);
  };
  
 // console.log("CURRENT SELECTED PLAN STATE--", selectedPlan);
  const items = Strings.selectSubscription.description;
  const validity = (productId) => {
    let validity = "";
    switch (productId) {
      case "1":
        validity = "one-month subscription!";
        break;
      case "2":
        validity = "one-year subscription!";
        break;
      case "6":
        validity = "one-year gift plan!";
        break;
      case "7":
        validity = "two-year gift plan!";
        break;
      default:
        "one-month subscription!";
    }
    return validity;
  };

  const subscriptionType = (productId) => {
    let type = "Plan";
    if (productId === "6" || productId === "7") {
      type = "Gift";
    }
    return type;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    
    // Handle both "/" and "-" separators (mm/dd/yyyy or mm-dd-yyyy)
    const separator = dateString.includes("/") ? "/" : "-";
    const [month, day, year] = dateString.split(separator);
    
    // Month names array for direct formatting (no Date object to avoid timezone issues)
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    
    const monthIndex = parseInt(month) - 1;
    const monthName = monthNames[monthIndex] || month;
    const dayNum = parseInt(day);
    const yearNum = parseInt(year);
    
    // Format directly: "August 1, 2027" - no Date object conversion
    return `${monthName} ${dayNum}, ${yearNum}`;
  };

  const title = (productId) => {
    let str = "";
    if (productId.toString() === "1" || productId.toString() === "2")
      str = "Purchaser Name";
    else str = "Gift Provider";

    return str;
  };

  const handleConfirmPlanChange = () => {
    console.log("Plan change confirmed for:", selectedPlan);
    upgradeSubscription();
  };

  const handleCancelPlanChange = () => {
    setShowPlanChangeModal(false);
  };

  const handleChangePlanPress = () => {
    if (selectedPlan) {
      setShowPlanChangeModal(true);
    }
  };

  const upgradeSubscription = async () => {
    const currentSubscription = plans.find(
      (plan) =>
        plan.ProductID.toString() === familySubscription.ProductID.toString()
    );
    const logUser = await common.getAsyncVal("LoggedUser");
    const userDetails = await common.getAsyncVal("LoggedUserData");
    console.log("CURRENT SUBSCRIPTION--", currentSubscription);
    console.log("MY FAM SUBS--", myFamSubs);
    console.log("SELECTED PLAN--", selectedPlan);
    console.log("FAMILY SUBSCRIPTION: ", familySubscription)
    if (Platform.OS == myFamSubs.SubscriptionSource) {
      try {
        const subsData = { ...myFamSubs, ...selectedPlan };

        // TO PURCHASE NORMAL SUBSCRIPTION UPGRADE/DOWNGRADE
        await coreService
          .createSubscriptionRecord(
            logUser.token,
            userDetails,
            subsData,
            Platform.OS // subscriptionSource
          )
          .then(async (confirmResp) => {
            console.log(
              "Create Sub Record in Upgrade Product: ",
              JSON.stringify(confirmResp)
            );
            if (confirmResp.status === 200) {
              const upgrade = await RNIAPHelper.handleUpgradeSubscription(
                familySubscription.ProductID,
                selectedPlan.ProductID,
                myFamSubs,
                confirmResp.data
              );
              if (upgrade) {
                console.log(
                  "-------------------------purchase upgrade-  ",
                  upgrade
                );
                setShowPlanChangeModal(false);
                setChangePlan(false);
                setSelectedPlan(null);

                // Show success message instead of cancel modal
                // await common.showAlertMsg(
                //   "Success",
                //   "Subscription plan changed successfully!",
                //   "success",
                //   3000
                // );

                // Refresh data to show updated subscription
                if (onDataRefresh) {
                  await onDataRefresh();
                }
              } else {
                // Handle case where upgrade fails but doesn't throw error
                console.log("Upgrade failed - no error thrown");
                setShowPlanChangeModal(false);
                setChangePlan(false);
                setSelectedPlan(null);
              }
            } else {
              // Handle non-200 status codes
              console.log("API returned non-200 status:", confirmResp.status);
              setShowPlanChangeModal(false);
              setChangePlan(false);
              setSelectedPlan(null);
            }
          })
          .catch((apiError) => {
            console.error("API Error during subscription creation:", apiError);
            // Reset modal states on API error
            setShowPlanChangeModal(false);
            setChangePlan(false);
            setSelectedPlan(null);
          });
      } catch (error) {
        console.error("Error during purchase upgrade", error);
        // Reset modal states on error
        setShowPlanChangeModal(false);
        setChangePlan(false);
        setSelectedPlan(null);
      }
    } else {
      Alert.alert("You purchased the subscription from a different platform.");
      // Reset modal states when platform doesn't match
      setShowPlanChangeModal(false);
      setChangePlan(false);
      setSelectedPlan(null);
    }
  };

  return (
    <>
      {!changePlan ? (
        <>
          <View style={styles.desc_container}>
            <Text style={styles.title_head_2}>
              You are on {validity(familySubscription.ProductID.toString())}
            </Text>
            <Text style={styles.desc}>
              Enjoy unlimited stories, family recordings, and magical moments
              all year long.
            </Text>
            <View style={styles.h_line} />
            <View style={styles.img_container}>
              <Image source={icons.books} style={styles.img} />
            </View>
            <Text style={[styles.title_head_2, { marginTop: 10 }]}>
              Your {subscriptionType(familySubscription.ProductID.toString())}{" "}
              Details
            </Text>
            <View style={styles.plan_desc}>
              <View style={styles.row_container}>
                <Image style={styles.img2} source={icons.check_mark_dark} />
                <Text style={styles.desc1}>Plan: </Text>
                <Text style={styles.desc2}>
                  {familySubscription.ProductName}
                </Text>
              </View>
              {(familySubscription.ProductID.toString() === "1" ||
                familySubscription.ProductID.toString() === "2") && (
                <View style={styles.row_container}>
                  <Image style={styles.img2} source={icons.check_mark_dark} />
                  <Text style={styles.desc1}>Purchase Date: </Text>
                  <Text style={styles.desc2}>
                    {formatDate(familySubscription.PaymentDate)}
                  </Text>
                </View>
              )}
              <View style={styles.row_container}>
                <Image style={styles.img2} source={icons.check_mark_dark} />
                <Text style={styles.desc1}>Valid Through: </Text>
                <Text style={styles.desc2}>
                  {formatDate(familySubscription.ExpiryDate)}
                </Text>
              </View>
              <View style={styles.row_container}>
                <Image style={styles.img2} source={icons.check_mark_dark} />
                <Text style={styles.desc1}>
                  {title(familySubscription.ProductID)}:{" "}
                </Text>
                <Text style={styles.desc2}>{familySubscription.PayeeName}</Text>
              </View>
            </View>
            <View style={styles.h_line} />
            <Text style={[styles.description_head, { marginTop: 40 }]}>
              {"What's Included:"}
            </Text>
            <View style={styles.description_items}>
              {items.map((_i, indx) => (
                <View key={indx} style={styles.description_item}>
                  {/* <Image style={styles.badge} source={icons.check_icon} /> */}
                  <View style={styles.description_text_container}>
                    <Text style={styles.description_head}>
                      {_i.title.toString()}
                    </Text>
                    <Text style={styles.description_text}>
                      {_i.description.toString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.h_line} />
          </View>

          {(familySubscription.ProductID.toString() === "1" ||
            familySubscription.ProductID.toString() === "2") && (
            <View style={styles.btn_container}>
              <TouchableOpacity
                style={styles.cancel_btn}
                onPress={handleSetExitModalVisible}
              >
                <Text style={styles.text_container_cancel}>
                  Cancel Subscription
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.change_btn}
                onPress={() => setChangePlan(true)}
              >
                <Text style={styles.text_container_change}>
                  Change Subscription
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      ) : (
        <>
          <View style={styles.desc_container}>
            <View style={styles.img_container}>
              <Image source={icons.books} style={styles.img} />
            </View>
            <Text style={[styles.title_head_2, { marginTop: 10 }]}>
              Your Current{" "}
              {subscriptionType(familySubscription.ProductID.toString())}{" "}
              Details
            </Text>
            <View style={styles.plan_desc}>
              <View style={styles.row_container}>
                <Image style={styles.img2} source={icons.check_mark_dark} />
                <Text style={styles.desc1}>Plan: </Text>
                <Text style={styles.desc2}>
                  {familySubscription.ProductName}
                </Text>
              </View>
              {(familySubscription.ProductID.toString() === "1" ||
                familySubscription.ProductID.toString() === "2") && (
                <View style={styles.row_container}>
                  <Image style={styles.img2} source={icons.check_mark_dark} />
                  <Text style={styles.desc1}>Purchase Date: </Text>
                  <Text style={styles.desc2}>
                    {formatDate(familySubscription.PaymentDate)}
                  </Text>
                </View>
              )}
              <View style={styles.row_container}>
                <Image style={styles.img2} source={icons.check_mark_dark} />
                <Text style={styles.desc1}>Valid Through: </Text>
                <Text style={styles.desc2}>
                  {formatDate(familySubscription.ExpiryDate)}
                </Text>
              </View>
            </View>
            <View style={styles.h_line} />

            {/* Available Plans Section */}
            <Text style={[styles.title_head_2, { marginTop: 20 }]}>
              Choose a different plan:
            </Text>

            <View
              style={
                !isLandscape
                  ? styles.cards_container
                  : styles.cards_container_landscape
              }
            >
              {plans
                .filter(
                  (plan) =>
                    plan.ProductID.toString() !==
                    familySubscription.ProductID.toString()
                )
                .map((plan, index) => (
                  <View
                    style={[
                      !isLandscape ? styles.card : styles.card_landscape,
                      selectedPlan?.ProductID === plan.ProductID &&
                        styles.active_card,
                    ]}
                    key={plan.ProductID}
                  >
                    {plan.Validity === 365 && (
                      <View style={styles.banner}>
                        <Text style={styles.bannerText}>2 months free</Text>
                      </View>
                    )}
                    <View style={styles.checkbox_container}>
                      <TouchableOpacity
                        onPress={() => {
                          console.log(
                            "Checkbox pressed for plan:",
                            plan.ProductID
                          );
                          console.log(
                            "Current selected plan:",
                            selectedPlan?.ProductID
                          );

                          if (selectedPlan?.ProductID === plan.ProductID) {
                            // Uncheck - deselect the plan
                            console.log("Deselecting plan:", plan.ProductID);
                            setSelectedPlan(null);
                          } else {
                            // Check - select this plan
                            console.log("Selecting plan:", plan.ProductID);
                            setSelectedPlan(plan);
                          }
                        }}
                        style={styles.checkbox_touchable}
                      >
                        <MaterialCommunityIcons
                          name={
                            selectedPlan?.ProductID === plan.ProductID
                              ? "checkbox-marked"
                              : "checkbox-blank-outline"
                          }
                          size={24}
                          color={COLORS.progressBar}
                        />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.card_title}>
                      {plan.Validity === 30 ? "One Month" : "One Year"}
                    </Text>
                    <Text style={styles.card_price}>$ {parseFloat(plan.Cost).toFixed(2)}</Text>
                    <Text style={styles.card_footer}>
                      {plan.Validity === 30
                        ? "3 day free trial"
                        : "7 day free trial"}
                    </Text>
                  </View>
                ))}
            </View>

            <View style={[styles.description_items, { marginTop: 20 }]}>
              {items.map((_i, indx) => (
                <View key={indx} style={styles.description_item}>
                  {/* <Image style={styles.badge} source={icons.check_icon} /> */}
                  <View style={styles.description_text_container}>
                    <Text style={styles.description_head}>
                      {_i.title.toString()}
                    </Text>
                    <Text style={styles.description_text}>
                      {_i.description.toString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.h_line} />
          </View>

          <View style={styles.button_container}>
            <TouchableOpacity
              style={styles.cancel_outline_button}
              onPress={() => setChangePlan(false)}
            >
              <Text style={styles.cancel_outline_button_text}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={
                selectedPlan !== null
                  ? styles.change_plan_button
                  : styles.change_plan_button_disabled
              }
              disabled={selectedPlan === null}
              activeOpacity={0.8}
              onPress={handleChangePlanPress}
            >
              <Text style={styles.change_plan_button_text}>
                Confirm Plan Change
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      <PlanChangeModal
        visible={showPlanChangeModal}
        onClose={handleCancelPlanChange}
        onConfirm={handleConfirmPlanChange}
        selectedPlan={selectedPlan}
      />
    </>
  );
};

export default ChangeSubscription;

const styles = StyleSheet.create({
  desc_container: {
    backgroundColor: COLORS.white,
    paddingTop: 20,
    paddingBottom: 20,
    paddingRight: 12,
    paddingLeft: 12,
    borderRadius: 20,
  },
  title_head_2: {
    color: "#000000",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    textAlign: "center",
    marginTop: 8,
  },
  desc: {
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
    alignSelf: "center",
    lineHeight: 24,
    marginTop: 5,
  },
  h_line: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightBlue4,
    marginTop: 20,
  },
  img_container: {
    height: 82,
    width: 82,
    borderRadius: 82,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 46,
    alignSelf: "center",
  },
  img: {
    height: 76,
    width: 82,
  },
  img2: {
    height: 24,
    width: 24,
  },
  plan_desc: {
    alignSelf: "center",
  },
  row_container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    alignSelf: "center",
  },
  desc1: {
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.black,
  },
  desc2: {
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.black,
  },
  description_items: {
    marginTop: 12,
    display: "flex",
    rowGap: 7,
  },
  description_item: {
    color: COLORS.white,
    display: "flex",
    flexDirection: "row",
    columnGap: 10,
  },
  description_text_container: {
    flex: 1,
    flexShrink: 1,
  },
  description_head: {
    color: COLORS.black,
    lineHeight: 20,
    fontSize: 14,
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.bold,
  },
  description_text: {
    color: COLORS.black,
    lineHeight: 20,
    fontSize: 14,
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.regular,
  },
  btn_container: {
    flexDirection: "column",
    marginTop: 28,
  },
  cancel_btn: {
    height: 56,
    backgroundColor: COLORS.transparent,
    borderRadius: 12,
    width: "100%",
    borderWidth: 1,
    borderColor: COLORS.red,
    justifyContent: "center",
    alignItems: "center",
  },
  change_btn: {
    marginTop: 16,
    height: 56,
    backgroundColor: COLORS.progressBar,
    borderRadius: 12,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  text_container_cancel: {
    color: COLORS.red,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  text_container_change: {
    color: COLORS.white,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  text_container_back: {
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  // Styles copied from NewSubscription.jsx
  cards_container: {
    display: "flex",
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  cards_container_landscape: {
    display: "flex",
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "60%",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightBlue2,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    paddingLeft: 16,
    display: "flex",
    overflow: "hidden",
    alignItems: "center",
  },
  card_landscape: {
    width: "60%",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightBlue2,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    paddingLeft: 16,
    display: "flex",
    overflow: "hidden",
    alignItems: "center",
  },
  active_card: {
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
  },
  banner: {
    position: "absolute",
    top: 20,
    right: -26,
    backgroundColor: "rgba(221, 100, 159, 1)",
    paddingVertical: 4,
    paddingHorizontal: 20,
    transform: [{ rotate: "45deg" }],
    zIndex: 10,
  },
  bannerText: {
    color: "#fff",
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 10,
    textAlign: "center",
  },
  checkbox_container: {
    marginBottom: 8,
    alignItems: "center",
  },
  checkbox_touchable: {
    padding: 4,
  },
  card_title: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.bold,
    color: COLORS.textTitle,
    textAlign: "center",
  },
  card_price: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.textTitle2,
    textAlign: "center",
    marginTop: 8,
  },
  card_footer: {
    color: COLORS.textFooter,
    marginTop: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  button_container: {
    flexDirection: "column",
    marginTop: 20,
    marginBottom: 12,
    gap: 15,
    width: "100%",
  },
  cancel_outline_button: {
    width: "100%",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 12,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
  },
  cancel_outline_button_text: {
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 14,
  },
  change_plan_button: {
    width: "100%",
    justifyContent: "center",
    backgroundColor: COLORS.progressBar,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 10,
    height: 56,
  },
  change_plan_button_disabled: {
    width: "100%",
    justifyContent: "center",
    backgroundColor: "rgba(195, 230, 255, 1)",
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 10,
    height: 56,
  },
  change_plan_button_text: {
    color: "#ffffff",
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 14,
  },
});
