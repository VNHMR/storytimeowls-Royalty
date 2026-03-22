import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  Button,
  ScrollView,
  Switch,
} from "react-native";
import coreService from "../services/coreService";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
import styling from "../constants/styling";
import _ from "underscore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import common from "../services/common";
import { backgroundColor } from "react-native/Libraries/Components/View/ReactNativeStyleAttributes";

var token;
const NotificationSettings = ({ navigation }) => {
  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
          justifyContent: "flex-start",
          alignItems: "center",
          // backgroundColor:"red"
        }}
      >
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
        <Text style={{ ...FONTS.h2, color: COLORS.white, marginLeft: 16 }}>
          Settings
        </Text>
      </View>
    );
  }
  function renderFamilyConnectionsList() {
    const [emailNBP, setEmailNBP] = useState(false);
    const [emailWRAR, setEmailWRAR] = useState(false);
    const [emailBATWL, setEmailBATWL] = useState(false);
    const [emailMLR, setEmailMLR] = useState(false);
    const [emailChangeAll, setEmailChangeall] = useState(false);

    const changeEmailNBP = (value) => {
      setEmailNBP(value);
      setEmailChangeall(false);
    };
    const changeEmailWRAR = (value) => {
      setEmailWRAR(value);
      setEmailChangeall(false);
    };
    const changeEmailBATWL = (value) => {
      setEmailBATWL(value);
      setEmailChangeall(false);
    };
    const changeEmailMLR = (value) => {
      setEmailMLR(value);
      setEmailChangeall(false);
    };
    const EmailchangeAll = (value) => {
      setEmailBATWL(value);
      setEmailWRAR(value);
      setEmailNBP(value);
      setEmailMLR(value);
      setEmailChangeall(value);
    };
    const familyConnections = [
      {
        title: "New Book Purchased",
        emailSwitchValue: emailNBP,
        toggleEmail: changeEmailNBP,
      },
      {
        title: "When Requested As Reader",
        emailSwitchValue: emailWRAR,
        toggleEmail: changeEmailWRAR,
      },
      {
        title: "Books Added to Wishlist",
        emailSwitchValue: emailBATWL,
        toggleEmail: changeEmailBATWL,
      },
      {
        title: "My Little Readers",
        emailSwitchValue: emailMLR,
        toggleEmail: changeEmailMLR,
      },
    ];

    return (
      <>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              paddingVertical: SIZES.padding,
              color: COLORS.white,
              fontSize: SIZES.h2,
            }}
          >
            Family Connections
          </Text>
        </View>
        <View style={{ height: 1.5, backgroundColor: COLORS.lightGray }} />
        <View style={{ flex: 1, flexDirection: "row" }}>
          <Text
            style={{
              paddingVertical: SIZES.padding,
              paddingLeft: SIZES.padding,
              color: COLORS.white,
              fontSize: SIZES.h4,
            }}
          >
            Set All Family Notifications The Same
          </Text>
          <Switch
            value={emailChangeAll}
            onValueChange={EmailchangeAll}
            style={{ marginLeft: SIZES.margin3 + 2 }}
          />
          <Switch style={{ marginLeft: SIZES.padding3 }} />
        </View>
        <View style={{ height: 1.5, backgroundColor: COLORS.lightGray }} />
        {familyConnections.map(
          ({ title, emailSwitchValue, toggleEmail }, index) => (
            <View key={index}>
              <View
                style={{
                  flex: 1,
                  //paddingHorizontal: SIZES.paddingLow,
                  flexDirection: "row",
                  // backgroundColor: "red",
                }}
              >
                <View
                  style={{
                    paddingVertical: SIZES.padding,
                    flex: 1,
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: COLORS.white, fontSize: SIZES.h3 }}>
                    {title}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    //paddingHorizontal: SIZES.paddingLow,
                    flexDirection: "row",
                  }}
                >
                  <Switch
                    value={emailSwitchValue}
                    onValueChange={toggleEmail}
                    style={{ marginLeft: SIZES.padding4 }}
                  />
                  <Switch style={{ marginLeft: SIZES.padding3 }} />
                </View>
              </View>
              <View
                style={{ height: 0.5, backgroundColor: COLORS.lightGray }}
              />
            </View>
          )
        )}
      </>
    );
  }
  function renderPrimaryFamilyList() {
    const [emailNBP, setEmailNBP] = useState(false);
    const [emailWRAR, setEmailWRAR] = useState(false);
    const [emailBATWL, setEmailBATWL] = useState(false);
    const [emailMLR, setEmailMLR] = useState(false);
    const changeEmailNBP = (value) => {
      setEmailNBP(value);
    };
    const changeEmailWRAR = (value) => {
      setEmailWRAR(value);
    };
    const changeEmailBATWL = (value) => {
      setEmailBATWL(value);
    };
    const changeEmailMLR = (value) => {
      setEmailMLR(value);
    };

    const primaryFamily = [
      {
        title: "New Book Purchased",
        emailSwitchValue: emailNBP,
        toggleEmail: changeEmailNBP,
      },
      {
        title: "When Requested As Reader",
        emailSwitchValue: emailWRAR,
        toggleEmail: changeEmailWRAR,
      },
      {
        title: "Books Added to Wishlist",
        emailSwitchValue: emailBATWL,
        toggleEmail: changeEmailBATWL,
      },
      {
        title: "My Little Readers",
        emailSwitchValue: emailMLR,
        toggleEmail: changeEmailMLR,
      },
    ];
    return (
      <>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-between",
            // backgroundColor:"red"
          }}
        >
          <Text style={{ color: COLORS.white, fontSize: SIZES.h2 }}>
            Primary Family
          </Text>

          <Text
            style={{
              color: COLORS.white,
              fontSize: SIZES.h2,
              marginLeft: SIZES.padding4 + 40,
            }}
          >
            Email
          </Text>
          <Text
            style={{
              color: COLORS.white,
              fontSize: SIZES.h2,
              marginRight: SIZES.padding4,
            }}
          >
            Push
          </Text>
        </View>
        <View style={{ height: 1.5, backgroundColor: COLORS.lightGray }} />
        {primaryFamily.map(
          ({ title, emailSwitchValue, toggleEmail }, index) => (
            <View key={index}>
              <View
                style={{
                  flex: 1,
                  //paddingHorizontal: SIZES.paddingLow,
                  flexDirection: "row",
                  // backgroundColor: "red",
                }}
              >
                <View
                  style={{
                    paddingVertical: SIZES.textFont,
                    flex: 1,
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: COLORS.white, fontSize: SIZES.h3 }}>
                    {title}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    //paddingHorizontal: SIZES.paddingLow,
                    flexDirection: "row",
                  }}
                >
                  <Switch
                    value={emailSwitchValue}
                    onValueChange={toggleEmail}
                    style={{ marginLeft: SIZES.padding4 }}
                  />
                  <Switch style={{ marginLeft: SIZES.padding3 }} />
                </View>
              </View>
              <View
                style={{ height: 0.5, backgroundColor: COLORS.lightGray }}
              />
            </View>
          )
        )}
      </>
    );
  }
  function renderMarketingPreferences() {
    const [emailNewBooks, setEmailNewBooks] = useState(false);
    const [emailDealsAndUpdates, setEmailDealsAndUpdates] = useState(false);

    const changeEmailDeals = (value) => {
      setEmailDealsAndUpdates(value);
    };

    const changeEmailNewBooks = (value) => {
      setEmailNewBooks(value);
    };

    const marketingPreferences = [
      {
        title: "New Book are added to the Bookstore",
        toggleEmail: changeEmailNewBooks,
        emailSwitchValue: emailNewBooks,
      },
      {
        title: "Deals and Updates",
        toggleEmail: changeEmailDeals,
        emailSwitchValue: emailDealsAndUpdates,
      },
    ];
    return (
      <>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              paddingVertical: SIZES.padding,
              color: COLORS.white,
              fontSize: SIZES.h2,
            }}
          >
            Marketing Preferences
          </Text>
        </View>
        <View style={{ height: 1.5, backgroundColor: COLORS.lightGray }} />

        {marketingPreferences.map(
          ({ title, emailSwitchValue, toggleEmail }, index) => (
            <View key={index}>
              <View
                style={{
                  flex: 1,
                  //paddingHorizontal: SIZES.paddingLow,
                  flexDirection: "row",
                  // backgroundColor: "red",
                }}
              >
                <View
                  style={{
                    paddingVertical: SIZES.padding,
                    flex: 1,
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: COLORS.white, fontSize: SIZES.h3 }}>
                    {title}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    //paddingHorizontal: SIZES.paddingLow,
                    flexDirection: "row",
                  }}
                >
                  <Switch
                    value={emailSwitchValue}
                    onValueChange={toggleEmail}
                    style={{ marginLeft: SIZES.padding4 }}
                  />
                  <Switch style={{ marginLeft: SIZES.padding3 }} />
                </View>
              </View>
              <View
                style={{ height: 0.5, backgroundColor: COLORS.lightGray }}
              />
            </View>
          )
        )}
      </>
    );
  }
  function renderUserDetails() {
    return (
      <View
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          flex: 1,
          marginTop: SIZES.padding,
        }}
      >
        <View
          style={{
            marginTop: SIZES.padding,
            borderWidth: SIZES.base - 6,
            borderRadius: SIZES.radiusLow,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "black",
          }}
        >
          <Image source={icons.family_icon} />
          <Text
            style={{
              color: COLORS.white,
            }}
          >
            Username
          </Text>
        </View>
      </View>
    );
  }
  function rendercart() {
    return (
      <View
        style={{
          flex: 2,
          paddingLeft: SIZES.font,
          flexDirection: "column",
          marginTop: SIZES.padding4,
        }}
      >
        <TouchableOpacity
          style={{
            marginLeft: SIZES.base,
            marginRight: SIZES.base,
            backgroundColor: COLORS.black,
            // ...Platform.select({
            //   ios: { zIndex: 350 },
            //   android: { elevation: 300 },
            // }),
          }}
          onPress={() =>
            common.showAlertMsg(
              "Sorry!!!",
              "Cart is Under-Construction...  ;-)",
              "info",
              3000
            )
          }
        >
          <Image
            source={icons.cart_icon}
            resizeMode="cover"
            style={{
              width: 30,
              height: 30,
              backgroundColor: COLORS.black,
              tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity>
      </View>
    );
  }
  function renderPage() {
    return (
      <View
        style={{
          flex: 1,
          // paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
          justifyContent: "space-around",
          alignItems: "center",
          // backgroundColor: "orange",
        }}
      >
        <View style={{ flex: 2 }}>{renderUserDetails()}</View>
        <ScrollView>
          {renderPrimaryFamilyList()}
          <View style={{ height: 3, backgroundColor: COLORS.lightGray }} />
          {renderFamilyConnectionsList()}
          <View style={{ height: 3, backgroundColor: COLORS.lightGray }} />
          {renderMarketingPreferences()}
        </ScrollView>
        <View style={{ flex: 2 }}>{rendercart()}</View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* Header Section */}
      <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
        {renderTitle()}
      </View>
      {/* Body Section */}
      {renderPage()}
    </View>
  );
};

export default NotificationSettings;
