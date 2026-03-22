import { useEffect, useState } from "react";
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  ImageBackground,
} from "react-native";
//import coreService from "../services/coreService";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import _ from "underscore";
//import AsyncStorage from "@react-native-async-storage/async-storage";
import common from "../services/common";
import config from "../config.json";
import ProfileManagement from "./ProfileManagement";
import HomeBG from "../assets/images/home2960x1440.jpg";
import InstructionFamilyModal from "./InstructionFamilyModal";

const FamilyDetails = ({ navigation }) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [selectedHeader, setSelectedHeader] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [resourcePath, setResourcePath] = useState([]);
  var [userData, setUserData] = useState([]);
  var [AvatarID, setAvatarID] = useState([]);

  const headersData = [
    {
      id: 1,
      Title: "Family Details",
    },
    {
      id: 2,
      Title: "Invitations",
    },
  ];

  useEffect(() => {
    async function fetchData() {
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setAvatarID(loggedUserData.AvatarID);
      setUserData(loggedUserData);
    }
    fetchData();
  }, []);

  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }

  function renderImgButtons() {
    return (
      <View style={{ alignItems: "center" }}>
        <TouchableOpacity
          onPress={() => {
            navigation.navigate("ProfileManagement");
          }}
        >
          <Image
            source={
              // userData.AvatarID == null || userData.AvatarID == "1"  ?
              icons.familyTreeProfiles_icon
              //  : { uri: userImagePath + AvatarID }
            }
            style={{
              width: 120 * em,
              height: 120 * em,
              borderRadius: (120 * em) / 2,
            }}
          />
        </TouchableOpacity>
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("Invitations");
            }}
          >
            <Image
              source={icons.readerInvitations_icon}
              style={{
                width: 120 * em,
                height: 120 * em,
                borderRadius: (120 * em) / 2,
              }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("TokenDetails");
            }}
          >
            <Image
              source={icons.subscriptions_icon}
              style={{
                marginLeft: SIZES.padding4,
                width: 120 * em,
                height: 120 * em,
                borderRadius: (120 * em) / 2,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1, // backgroundColor: COLORS.black
      }}
    >
      <ImageBackground
        source={HomeBG}
        resizeMode="cover"
        style={{
          width: W,
          height: H,
          // borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <View style={{ height: 80 * hm, marginTop: SIZES.radius }}>
          {renderTitle()}
        </View>
        {/* Body Section */}
        <View style={{ marginTop: -12 * em }}>{renderImgButtons()}</View>
      </ImageBackground>
      <InstructionFamilyModal
        ModalClosed={OnModalClosed}
        isVisible={modalVisible}
      />
    </View>
  );

  // OLD FAMILY DETAILS TAB SCREEN CODE
  function renderTitle() {
    // var pic = null,
    //   userPhoto;

    // if (userData.AvatarID != 1 && userData.AvatarID != null) {
    //   pic = userImagePath + userData.AvatarID;
    //   userPhoto = { uri: pic };
    // } else {
    //   userPhoto = icons.user_icon;
    // }
    return (
      <View
        style={{
          flex: 1,
          paddingLeft: SIZES.padding,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          height: 50 * hm,
        }}
      >
        <View
          style={{
            // paddingHorizontal: SIZES.padding,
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
                // tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.white,
              textTransform: "capitalize",
              marginLeft: 16 * hm,
              alignSelf: "center",
              // marginTop: 8 * hm,
              // marginBottom: -8 * hm,
            }}
          >
            Family Details
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            paddingLeft: SIZES.padding,
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "flex-end",
          }}
        >
          <TouchableOpacity
            style={{
              justifyContent: "flex-end",
              marginTop: SIZES.radiusLow,
              marginHorizontal: 8 * em,
              marginRight: 13 * em,
              width: 35,
              height: 35,
              //  marginBottom: 1 * em,
              borderRadius: 35 / 2,
              //  alignSelf: "flex-start",
              backgroundColor: COLORS.white,
              ...Platform.select({
                ios: { zIndex: 350 },
              }),
            }}
            onPress={() => setModalVisible(true)}
          >
            <Image
              source={icons.info_icon}
              style={{
                marginRight: 13 * em,
                width: 35,
                height: 35,
                //  marginBottom: 1 * em,
                borderRadius: 35 / 2,
                tintColor: COLORS.lightBlue,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //   android: { elevation: 300 },
                }),
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  //   function renderHeaders() {
  //     const renderItem = ({ item }) => {
  //       return (
  //         <TouchableOpacity onPress={() => setSelectedHeader(item.id)}>
  //           {selectedHeader == item.id && (
  //             <Text
  //               style={{
  //                 ...FONTS.h2,
  //                 paddingHorizontal: SIZES.padding,
  //                 color: COLORS.white,
  //               }}
  //             >
  //               {item.Title}
  //             </Text>
  //           )}
  //           {selectedHeader != item.id && (
  //             <Text
  //               style={{
  //                 ...FONTS.h2,
  //                 paddingHorizontal: SIZES.padding,
  //                 color: COLORS.lightGray,
  //               }}
  //             >
  //               {item.Title}
  //             </Text>
  //           )}
  //         </TouchableOpacity>
  //       );
  //     };
  //     return (
  //       <FlatList
  //         data={headersData}
  //         showsHorizontalScrollIndicator={false}
  //         renderItem={renderItem}
  //         keyExtractor={(item) => item.id}
  //         horizontal
  //       />
  //     );
  //   }

  //  function listByHeaders(selectedHeader) {
  //     switch (selectedHeader) {
  //       case 1:
  //         return <ProfileManagement />;
  //         break;
  //       case 2:
  //         return (
  //           <View>
  //             <Invitations />
  //           </View>
  //         );
  //         break;

  //       default:
  //         return (
  //           <View>
  //             <ProfileManagement />
  //           </View>
  //         );
  //         break;
  //     }
  //   }

  // return (
  //   <View style={{ flex: 1, backgroundColor: COLORS.black }}>
  //     <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
  //       {renderTitle()}
  //     </View>
  //     {listByHeaders(selectedHeader)}
  //   </View>
  // );
};

export default FamilyDetails;
