import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  ScrollView,
} from "react-native";
import coreService from "../services/coreService";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import common from "../services/common";
import config from "../config.json";
import Subscription from "./Subscription";

const TokenDetails = ({ route, navigation }) => {
 
  useEffect(() => {
    async function fetchData() {

    var loggedUserData = await common.getAsyncVal("LoggedUserData");    
    //setUserData(loggedUserData);
  }
  fetchData();
}, []);

  function renderTitle() {   
    return (
      <View style={{ flex: 1 }}>
        <View
          style={{
            paddingHorizontal: SIZES.padding,
            flexDirection: "row",
            justifyContent: "flex-start",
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
              //  tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
          <Text
          style={{
            ...FONTS.h2,
            color: COLORS.white,
            textTransform: "capitalize",
            marginLeft: 16 * hm,
            alignSelf: "center"
          }}
        >
          Token Details
        </Text>
        </View>
      </View>
    );
  }
 
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
        {renderTitle()}
      </View>
      <ScrollView>
        <Subscription />
      </ScrollView>
    </View>
  );
};

export default TokenDetails;
