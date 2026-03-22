import { useEffect, useState } from "react";
import React, { Component } from "react";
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
import _, { VERSION } from "underscore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import common from "../services/common";
import Searchbar from "../components/Searchbar";

const Search = ({ navigation }) => {
  function renderTitle() {
    return (
      <View style={{ flex: 1 }}>
        <View
          style={{
            paddingHorizontal: SIZES.padding,
            flexDirection: "row",
            justifyContent: "space-between",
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

          <View
            style={{
              marginLeft: SIZES.padding,
              alignSelf: "flex-end",
            }}
          >
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("ChildrenList");
              }}
            >
              <Image
                source={icons.child_icon}
                style={{
                  //  marginLeft: SIZES.radius,
                  width: 30,
                  height: 30,
                  backgroundColor: COLORS.black,
                  //  tintColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }
  function renderscreen() {
    return (
      <View style={{ flex: 1 }}>
        {/* <Searchbar
              value={filteredBooks}
              updateSearch={updateSearch}
              onChangeText={onChangeSearch}
              style={{ marginright: 10 * em, width: 250 * em }}
            /> */}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* Header Section */}
      <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
        {renderTitle()}
      </View>
      {renderscreen()}
    </View>
  );
};

export default Search;
