import { useEffect, useState } from "react";
import React, { Component } from "react";
// import Help from "./Help";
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
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
import styling from "../constants/styling";
import _, { VERSION } from "underscore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import common from "../services/common";
//import Invitations from "./Invitations";
import BGPageContent from "./BGPageContent";
import config from "../config.json";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import UserProfile from "./UserProfile";
import SettingsList from "./SettingsList";
import Subscription from "./Subscription";
import Help from "./Help";

const Settings = ({ route, navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [userData, setUserData] = useState([]);
  const [selectedHeader, setSelectedHeader] = useState(1);
  const [resourcePath, setResourcePath] = useState([]);
  var { AvatarID } = route.params;
  var [avatarID, setAvatarID] = useState(AvatarID);

  const headersData = [
    {
      id: 1,
      Title: "User Profile",
    },
    {
      id: 2,
      Title: "Subscription",
    },
    {
      id: 3,
      Title: "Settings",
    },
    {
      id: 4,
      Title: "Help",
    },
  ];

  useEffect(() => {
    async function fetchData() {
    var loggedUserData = await common.getAsyncVal("LoggedUserData");
    AvatarID ? setAvatarID(AvatarID) : setAvatarID(loggedUserData.AvatarID);
    setUserData(loggedUserData);
  }
  fetchData();
}, []);

  function renderTitle() {
    var pic = null,
      userPhoto;

    if (userData.AvatarID != 1 && userData.AvatarID != null) {
      pic = userImagePath + userData.AvatarID;
      userPhoto = { uri: pic };
    } else {
      userPhoto = icons.user_icon;
    }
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
          <Text>{renderHeaders()}</Text>
          {
            <View
              style={{
                marginLeft: SIZES.padding,
                alignSelf: "flex-end",
              }}
            >
              {/*  <TouchableOpacity
              onPress={() => {
                // navigation.navigate("ChildrenList");
                navigation.navigate("UserProfile", {
                  AvatarID: userData.AvatarID,
                });
              }}
            >
              <Image
                source={userPhoto}
                style={{
                  width: 30,
                  height: 30,
                  backgroundColor: COLORS.black,
                  borderRadius: 30 / 2,
                }}
              />
            </TouchableOpacity> */}
            </View>
          }
        </View>
      </View>
    );
  }
  function renderHeaders() {
    const renderItem = ({ item }) => {
      return (
        <TouchableOpacity onPress={() => setSelectedHeader(item.id)}>
          {selectedHeader == item.id && (
            <Text
              style={{
                ...FONTS.h2,
                paddingHorizontal: SIZES.padding,
                color: COLORS.white,
              }}
            >
              {item.Title}
            </Text>
          )}
          {selectedHeader != item.id && (
            <Text
              style={{
                ...FONTS.h2,
                paddingHorizontal: SIZES.padding,
                color: COLORS.lightGray,
              }}
            >
              {item.Title}
            </Text>
          )}
        </TouchableOpacity>
      );
    };
    return (
      <FlatList
        removeClippedSubviews ={true}
        data={headersData}
        showsHorizontalScrollIndicator={false}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
      />
    );
  }

  function listByHeaders(selectedHeader) {
    switch (selectedHeader) {
      case 1:
        return <UserProfile AvatarID={AvatarID} />;
        break;
      case 2:
        return <Subscription />;
        break;
      case 3:
        return <SettingsList />;
        break;
      case 4:
        return <Help />;
        break;         
      default:
        return (
          <View>
            <UserProfile AvatarID={AvatarID} />
          </View>
        );
        break;
    }
  }
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
        {renderTitle()}
      </View>
      {listByHeaders(selectedHeader)}
    </View>
  );
};

export default Settings;
