import React from "react";
import * as RNIap from "react-native-iap";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  FlatList,
  Linking,
  Platform,
} from "react-native";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import Orientation from "react-native-orientation-locker";
import common from "../services/common";
import strings from "../services/strings";
import { COLORS, SIZES, FONTS, icons } from "../constants";
import config from "../config.json";
import coreService from "../services/coreService";
import FamilyPINModal from "./FamilyPINModal";
import { em, hm, W, H } from "../constants/uivar";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
  listenOrientationChange as loc,
  removeOrientationListener as rol,
} from "react-native-responsive-screen";

const UnsubscribeComponent = ({ onPress }) => (
  <View style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 20 }}>
    {/*  <TouchableOpacity style={styles.button}
      onPress={() => onPress()}>
      <Text style={styles.textStyleBtn }>Unsubscribe</Text> 
      </TouchableOpacity> */}
    <Text style={[styles.textStyle, { fontSize: 14, opacity: 0.5 }]}>
      Clicking "Cancel" will result in unsubscribing your family at the next
      billing period, and the family will lose access to subscription features
      thereafter.
    </Text>
  </View>
);

const SubscribedMemberComponent = (obj) => (
  // Added UI Fix for HMR-814
  <View>
    {!obj.isOwned ? (
      <View
        style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 20 }}
      >
        <Text style={styles.textStyle}>
          Enjoy your gift package! You have access to the full library and
          features.{" "}
        </Text>

        <Text style={[styles.textStyle, { fontSize: 14, opacity: 0.5 }]}>
          Subscription options are available when your gift expires.
        </Text>
      </View>
    ) : (
      <View
        style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 20 }}
      >
        <Text style={styles.textStyle}>Hoorah! You're a subscribed Member</Text>
        <Text style={[styles.textStyle, { fontSize: 14, opacity: 0.5 }]}>
          Contact Family Admin for any changes in plan.
        </Text>
      </View>
    )}
  </View>
);

const NotSubscribedComponent = () => (
  <View style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 20 }}>
    <Text style={styles.textStyle}>You're Not a Subscribed User</Text>
    <Text style={[styles.textStyle, { fontSize: 14, opacity: 0.5 }]}>
      You can always visit the subscription section to explore subscription
      plans.
    </Text>
  </View>
);

const CancelledSubscriptionComponent = () => (
  <View>
    <View style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 20 }}>
      <Text style={styles.textStyle}>Your Subscription is Cancelled.</Text>
      <Text style={[styles.textStyle, { fontSize: 14, opacity: 0.5 }]}>
        Your subscription plan will be de-activated at the end of the billing
        period.
      </Text>
    </View>
  </View>
);

const Subscription = () => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [unSubscribeFamily, setUnSubscribeFamily] = useState();
  var [exitModalVisible, setExitModalVisible] = useState(false);
  var [familySubscription, setFamilySubscription] = useState([]);
  var [familyTokens, setFamilyTokens] = useState();
  var [FCSubsTokens, setFCSubsTokens] = useState();
  var [adminView, setAdminView] = useState(false);
  var [isOwned, setIsOwned] = useState(false);
  var [userType, setUserType] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [familyAdmin, setFamilyAdmin] = useState([]);
  var [resolution, setResolution] = useState();
  var [isCanceling, setIsCanceling] = useState(false);
  var [RW, setRW] = useState();
  var [RH, setRH] = useState();
  const isFocused = useIsFocused();
  const navigation = useNavigation();

    
  useEffect(() => {
    fetchData();
  }, [familyTokens, adminView, isFocused]);

  async function fetchData() {
    var loggedUser = await common.getAsyncVal("LoggedUser");
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    // var familyAdminData = await common.getAsyncVal("FamilyAdminData");
    if (isFocused) {
      await getFamilyAdmin(loggedUser.token, loggedUserData);
      await getFamilyTokensCountOnSubs(loggedUser.token, loggedUserData);
    }

    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setRW(await common.getAsyncVal("RW"));
    setRH(await common.getAsyncVal("RH"));
    setResolution(await common.getAsyncVal("RESOLUTION"));
    console.log("RESOLUTION- ", RW + "     " + RH);
    console.log("adminView USE EFFECT- ", adminView);
    await getFamilyTokenData(loggedUser.token, loggedUserData.FamilyID);
    await getFCTokensCountOnSubs(
      loggedUser.token,
      loggedUserData.UserID,
      loggedUserData.FamilyID
    );
  }

  const renderSubscriptionComponent = () => {
    switch (userType) {
      case "canCancel":
        return <UnsubscribeComponent onPress={cancelSubscription} />;
      case "cannotCancel":
        return (
          <SubscribedMemberComponent
            isOwned={isOwned}
            // adminView = {adminView}
          />
        );
      case "notSubscribed":
        return <NotSubscribedComponent />;
      case "cancelled":
        return <CancelledSubscriptionComponent />;
      default:
        return null;
    }
  };

  const getFamilyAdmin = async (token, loggedUserData) => {
    try {
      var familyAdminData = [];
      await coreService
        .getFamily(token, loggedUserData.FamilyID)
        .then(async (res) => {
          familyAdminData = res.data[0];
          familyAdmin = res.data[0];
          setFamilyAdmin(res.data[0]);
          common.setAsyncVal("FamilyAdminData", familyAdminData);
        });
      if (
        Number(familyAdminData.FamilyAdminID) == Number(loggedUserData.UserID)
      ) {
        adminView = true;
        setAdminView(true);
      }
      if (familyAdminData.isSubscribed === true) {
        if (familyAdminData.SubscriptionStatus == "Cancelled") {
          console.log("SUBSCRIBED BUT CANCELLED USER");
          setUserType("cancelled");
        } else if (
          // Number(familyAdminData.FamilyAdminID) ===
          //   Number(loggedUserData.UserID) &&
          adminView &&
          isOwned
        ) {
          console.log("SUBSCRIBED USER");
          setUserType("canCancel");
        } else {
          setUserType("cannotCancel");
        }
      } else {
        console.log("NON SUBSCRIBED USER");
        setUserType("notSubscribed");
      }
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const getFamilyTokenData = async (token, familyID) => {
    await coreService
      .getSubscribedFamilyTokens(token, familyID)
      .then(async (tokens) => {
        common.setAsyncVal("FamilyTokens", tokens.data.length);
        setFamilyTokens(tokens.data.length);
      });
  };

  const getFamilyTokensCountOnSubs = async (token, userData) => {
    await coreService
      .getFamilyTokensCountOnSubs(token, userData.FamilyID)
      .then((subs) => {
        if (subs.data[0]) {
          var famSubs = subs.data[0];
          common.setAsyncVal("FamilySubscription", famSubs);
          familySubscription = famSubs;
          setFamilySubscription(famSubs);
          if (Number(famSubs.UserID) === Number(userData.UserID)) {
            isOwned = true;
            setIsOwned(true);
          }
        }
      });
  };

  const getFCTokensCountOnSubs = async (token, userID, familyID) => {
    await coreService
      .getFCTokensCountOnSubs(token, userID, familyID)
      .then((FC_subs) => {
        if (adminView) {
          var filterFC_subs = FC_subs.data.filter(
            (obj) => obj.FamilyID != familyID
          );
          setFCSubsTokens(filterFC_subs);
        } else {
          setFCSubsTokens(FC_subs.data);
        }
      });
  };

  const unSubscribe = async (familyID) => {
    const unSubscribeResonse = await coreService.unSubscribe(
      familyID,
      logUser.token
    );
    if (unSubscribeResonse && unSubscribeResonse.status === 200) {
      if (familyID == userData.FamilyID) {
        await getFamilyAdmin(logUser.token, userData);
        await getFamilyTokensCountOnSubs(logUser.token, userData);
      }
      common.showAlertMsg(
        "Success",
        strings.subscription.unsubscribed,
        "success",
        3000
      );
      setUserType("cancelled");
      common.setAsyncVal(
        "FamilyAdminData",
        unSubscribeResonse.data.newFamilyData
      );
      await getFCTokensCountOnSubs(
        logUser.token,
        userData.UserID,
        userData.FamilyID
      );
    } else {
      common.showAlertMsg(
        "ERROR: ",
        strings.errors.unsubscribe,
        "danger",
        3000
      );
    }
  };

  const unSubscribefromStore = async (familyID, sku) => {
    const connection = await RNIap.initConnection();
    setIsCanceling(true);
    if (connection) {
      //  const unSubscribeResonse =
      deepLinkToSubscriptions({ sku });
      // await getFamily(logUser.token, familyID);

      // if (unSubscribeResonse && unSubscribeResonse.status === 200) {
      //   if (familyID == userData.FamilyID) {
      //     await getFamily(logUser.token, familyID);
      //     await getFamilyTokensCountOnSubs(logUser.token, familyID);
      //   }
      //   common.showAlertMsg(
      //     "Success",
      //     "You Were Unsubscribed Successfully and will not be charged in the next cycle",
      //     "success",
      //     3000
      //   );
      //   setUserType("cancelled");
      //   common.setAsyncVal(
      //     "FamilyAdminData",
      //     unSubscribeResonse.data.newFamilyData
      //   );
      //   console.log("************unSubscribeResonse FamilyAdminData :        " + unSubscribeResonse.data);
      //   await getFCTokensCountOnSubs(
      //     logUser.token,
      //     userData.UserID,
      //     userData.FamilyID
      //   );
      // } else {
      //   common.showAlertMsg(
      //     "ERROR: ",
      //     "Not Able to Unsubscribe! Contact Support",
      //     "danger",
      //     3000
      //   );
      // }
    }
    setIsCanceling(false);
  };

  function OnExitModalClosed() {
    console.log("OnExitModalClosed");
    setExitModalVisible(false);
  }

  const cancelGoogleSubscription = async (familyID) => {
    await coreService
      .cancelGoogleSubscription(logUser.token, familyID)
      .then(async (unSubscribeResonse) => {
        if (unSubscribeResonse && unSubscribeResonse.status === 200) {
          if (familyID == userData.FamilyID) {
            await getFamilyAdmin(logUser.token, userData);
            await getFamilyTokensCountOnSubs(logUser.token, userData);
          }
          console.log(
            "------------------------Successfully Unsubscribed-----------------------------"
          );
          await common.showAlertMsg(
            "Success",
            strings.subscription.unsubscribed,
            "success",
            3000
          );
          setUserType("cancelled");
        } else {
          await common.showAlertMsg(
            "ERROR: ",
            strings.errors.unsubscribe,
            "danger",
            3000
          );
        }
      });
    setIsCanceling(false);
  };

  function deepLinkToSubscriptions(sku) {
    const packageName = strings.packageName;
    const url =
      Platform.OS === "android"
        ? `https://play.google.com/store/account/subscriptions?package=${packageName}`
        : "itms-apps://apps.apple.com/account/subscriptions";
    Linking.openURL(url).catch((err) =>
      console.error(strings.errors.pageLoad, err)
    );
  }

  const cancelSubscription = async (familyID) => {
    const famID = familyID ? familyID : unSubscribeFamily;
    Alert.alert("Unsubscribe", strings.subscription.unsubscribeQues, [
      {
        text: "No",
        onPress: () => console.log("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => {
          if (Platform.OS == "android") {
            //  unSubscribe(familyID)
            // unSubscribefromStore(familyID),
            cancelGoogleSubscription(famID);
          } else {
            unSubscribefromStore(famID);
            // exitModalVisible = true;
            // setExitModalVisible(true);
          }
        },
      },
    ]);
  };

  function renderCategoryData() {
    const renderItem = ({ item }) => {
      return (
        <View
          style={{
            marginVertical: SIZES.base,
            marginLeft: SIZES.paddingLow,
            //  width: wp('85%'),
          }}
        >
          <View style={{ flex: 1, flexDirection: "row" }}>
            <Image
              source={
                item.FamilyAvatarID
                  ? { uri: userImagePath + item.FamilyAvatarID }
                  : icons.user_icon
              }
              resizeMode="cover"
              style={{
                width: 50 * em,
                // minWidth: 180,
                height: 50 * em,
                borderRadius: 25 * em,
              }}
            />
            <View
              style={{ flex: 1, marginLeft: SIZES.radius, width: wp("40%") }}
            >
              <View>
                <Text
                  numberOfLines={RH <= 1080 ? 0 : 1}
                  style={{
                    paddingRight: SIZES.padding,
                    ...FONTS.h2,
                    color: COLORS.white,
                  }}
                >
                  {item.FamilyName}
                </Text>
                <Text style={{ ...FONTS.h3, color: COLORS.lightGray }}>
                  {/* item.author */}
                  {item.ProductName}
                </Text>
              </View>
            </View>

            <View
              style={{ flex: 1, marginLeft: SIZES.radius, width: wp("35%") }}
            >
              <View
                style={{
                  flexDirection: "row",
                  marginTop: SIZES.radius,
                  marginRight: SIZES.radius,
                }}
              >
                <Image
                  source={icons.token_icon}
                  resizeMode="contain"
                  style={{
                    width: 20 * em,
                    height: 20 * em,
                  }}
                />
                <Text
                  style={{
                    ...FONTS.h3,
                    color: COLORS.lightGray,
                    paddingHorizontal: SIZES.radius,
                  }}
                >
                  {item.Tokens}
                </Text>
                {item.SubscriptionStatus == "Active" ? (
                  <View style={{ flexDirection: "row" }}>
                    <Image
                      source={icons.clock_icon}
                      resizeMode="contain"
                      style={{
                        width: 20 * em,
                        height: 20 * em,
                        tintColor: "green",
                      }}
                    />
                    <Text
                      style={{
                        ...FONTS.h3,
                        color: COLORS.lightGray,
                        paddingHorizontal: SIZES.radius,
                      }}
                    >
                      {item.ExpiryDate}
                    </Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row" }}>
                    <Image
                      source={icons.clock_icon}
                      resizeMode="contain"
                      style={{
                        width: 20 * em,
                        height: 20 * em,
                        tintColor: "red",
                      }}
                    />
                    <Text
                      style={{
                        ...FONTS.h3,
                        color: COLORS.lightGray,
                        paddingLeft: SIZES.radius,
                      }}
                    >
                      {item.ExpiryDate}
                    </Text>
                    <Text
                      style={{
                        ...FONTS.h3,
                        color: COLORS.lightGray,
                        paddingHorizontal: 2 * em,
                      }}
                    >
                      (Expiry)
                    </Text>
                  </View>
                )}
              </View>
            </View>
            {/* Removed Gift Subscription's Cancel button */}
            {/* {RH >= 1080 ? (
              <View
                style={{
                  marginTop: SIZES.base,
                  alignItems: "flex-end",
                  width: wp("15%"),
                }}
              >
                {item.SubscriptionStatus == "Active" ? (
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() => cancelSubscription(item.FamilyID)}
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : (
              <></>
            )} */}
          </View>
          {/* {RH <= 1080 ? (
            <View
              style={{
                marginTop: SIZES.low, //marginLeft: SIZES.radius
              }}
            >
              {item.SubscriptionStatus == "Active" ? (
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => cancelSubscription(item.FamilyID)}
                >
                  <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : (
            <></>
          )} */}
        </View>
      );
    };

    return (
      <View
        style={{
          flex: 1,
          flexDirection: "row",
        //  flexDirection: RH <= 1080 ? "column" : "row",
        //  width: wp("90%"),
          marginTop: SIZES.radius,
          paddingLeft: SIZES.paddingLow,
        }}
      >
        <FlatList
          removeClippedSubviews={true}
          data={FCSubsTokens}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.SubscriptionID}`}
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={{
        flex: 1,
        marginHorizontal: 40,
        backgroundColor: COLORS.black,
      //  width: wp("95%"),
      }}
    >
      {familySubscription && adminView ? (
        <View style={{ width: wp("90%") }}>
          <View
            style={{
                flexDirection: "row",
            //  flexDirection: RH < 1080 ? "column" : "row",
              paddingHorizontal: 20,
              paddingBottom: 20,
              paddingTop: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
              //  width: wp("60%"),
                alignItems: "center",
              }}
            >
              <Text style={styles.text_heading}>Plan :</Text>
              <Text style={styles.text_heading2}>
                {familySubscription.ProductName}
              </Text>
            </View>
            <View
              style={{
                width: wp("28%"),
                alignItems: RH < 1080 ? "flex-start" : "flex-end",
                marginLeft: RH < 1080 ? SIZES.radius : SIZES.low,
              }}
            >
              {familySubscription.SubscriptionStatus == "Active" ? (
                isOwned ? (
                  <TouchableOpacity
                    style={[styles.button]}
                    onPress={() => {
                      setExitModalVisible(true);
                      setUnSubscribeFamily(familySubscription.FamilyID);
                      // cancelSubscription(familySubscription.FamilyID)
                    }}
                  >
                    <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <></>
                )
              ) : adminView ? (
                <TouchableOpacity
                  style={[styles.button]}
                  onPress={() =>
                    navigation.navigate("ProductScreen", {
                      familyID: userData.FamilyID, // familySubscription.FamilyID,    // delay in setting
                    })
                  }
                >
                  <Text style={{ ...FONTS.h3, color: COLORS.white }}>
                    Subscribe
                  </Text>
                </TouchableOpacity>
              ) : (
                <></>
              )}
            </View>
          </View>
          <View style={styles.line} />
          <View
            style={{
            //  flexDirection: RH <= 1080 ? "column" : "row",
              flexDirection: "row",
              paddingHorizontal: 20,
              paddingBottom: 20,
              paddingTop: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                width: wp("50%"),
              }}
            >
              <Text style={styles.text_heading}>Subscribed By :</Text>
              <Text
                style={styles.text_heading}
                numberOfLines={RH <= 1080 ? 0 : 1}
              >
                {familySubscription.PayeeName}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                width: wp("40%"),
              }}
            >
              <Text style={styles.text_heading}>Family Tokens :</Text>
              <Text style={styles.text_heading}>{familyTokens}</Text>
            </View>
          </View>
          <View style={styles.line} />
          <View
            style={{
            //  flexDirection: RH <= 1080 ? "column" : "row",
              flexDirection: "row",
              paddingHorizontal: 20,
              paddingBottom: 20,
              paddingTop: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                width: wp("50%"),
              }}
            >
              <Text style={styles.text_heading}>Purchase Date :</Text>
              <Text style={styles.text_heading}>
                {familySubscription.PaymentDate}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
              //  width: wp("35%"),
              }}
            >
              <Text style={styles.text_heading}>
                {familySubscription.SubscriptionStatus == "Active" && isOwned
                  ? "Renewal Date : "
                  : "Expiry Date : "}
              </Text>
              <Text style={styles.text_heading}>
                {familySubscription.SubscriptionStatus == "Active" && isOwned
                  ? familySubscription.NextRenewDate
                  : familySubscription.ExpiryDate}
              </Text>
            </View>
          </View>
          <View style={styles.line} />
        </View>
      ) : (
        <></>
      )}
      {adminView ? <View>{renderSubscriptionComponent()}</View> : <></>}
      <View>{renderCategoryData()}</View>
      {exitModalVisible ? (
        <FamilyPINModal
          onCorrectPIN={cancelSubscription}
          ModalClosed={OnExitModalClosed}
          isVisible={exitModalVisible}
        />
      ) : null}
    </ScrollView>
  );
};
export default Subscription;
const styles = StyleSheet.create({
  text_heading: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: "bold",
    marginLeft: SIZES.paddingLow,
    marginBottom: 4,
  },
  text_heading2: {
    fontSize: 20,
    color: "orange",
    fontWeight: "bold",
    marginLeft: SIZES.padding2,
    marginBottom: 4,
  },
  line: {
    height: 1 * em,
    backgroundColor: COLORS.white,
  },
  container: {
    flexGrow: 1,
    marginHorizontal: SIZES.padding4,
    overflow: "hidden",
  },
  cardContainer: {
    flexGrow: 1,
    paddingVertical: SIZES.padding,
    backgroundColor: "#00000055",
    borderColor: "transparent",
    borderWidth: 2,
    borderRadius: SIZES.radius,
  },
  card: {
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    flexDirection: "column",
    fontSize: SIZES.h2,
    color: COLORS.white,
  },
  topheading: {
    paddingTop: SIZES.margin,
    paddingBottom: SIZES.padding,
    fontSize: SIZES.h1,
    letterSpacing: -2,
    color: COLORS.white,
    textAlign: "center",
  },
  category: {
    fontSize: SIZES.h2,
    lineHeight: 20 * 1.5,
    textAlign: "center",
    color: COLORS.white,
  },
  subtitle: {
    color: COLORS.white,
  },
  body: {
    alignItems: "center",
    color: COLORS.white,
  },
  subCategoriesList: {
    paddingHorizontal: SIZES.padding,
    backgroundColor: "red",
  },
  textStyle: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: "bold",
    marginLeft: SIZES.paddingLow,
    marginBottom: 4,
  },
  textStyleBtn: {
    fontSize: 20,
    color: COLORS.white,
    fontWeight: "bold",
    marginBottom: 4 * em,
  },
  button: {
    width: 150,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SIZES.base,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.lightGreen,
  },
});
