import { CommonActions, useNavigation } from "@react-navigation/native";
import React from "react";
import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import config from "../config.json";
import common from "../services/common";
import { showMessage } from "react-native-flash-message";

export default function BGPageChild({
  createdForAvatar,
  childItem,
  reqItem,
  mode,
  defRecAvatar,
}) {
  const bookImagePath = config.rapidServerPath + config.BookImagePath;
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  useEffect(() => {}, [createdForAvatar]);

  function renderImgButtons() {
    return (
      <View style={{ alignItems: "center" }}>
        {/* <Image
                source={   
                  childData.AvatarID == null || childData.AvatarID == "1"
                    ? icons.child3_icon
                    : { uri: userImagePath + childData.AvatarID }
                }
                style={{
                 // marginTop: 4 * em,
                 width: 120 * em,
                 height: 120 * em,     
                 // backgroundColor: COLORS.royalBlue,
                  borderRadius: 120 / 2,
                }}
              />  */}

        <View style={{ flexDirection: "row" }}>
          {!defRecAvatar ? (
            <Image
              source={
                createdForAvatar
                  ? { uri: userImagePath + createdForAvatar }
                  : icons.male2_user_icon
              }
              style={{
                // marginTop: SIZES.radius,
                width: 200 * em,
                height: 200 * em,
                // backgroundColor: COLORS.royalBlue,
                borderRadius: (200 * em) / 2,

                //   marginTop: 20,
                //   width: 150,
                //   height: 150,
                //  // backgroundColor: '#FF9800',
                //   borderRadius: 100,
                //   transform: [{ scaleX: 2 }],
              }}
              // resizeMode="cover"
            />
          ) : (
            <Image
              source={
                defRecAvatar == "GPa"
                  ? icons.GPa_icon
                  : defRecAvatar == "GMa"
                  ? icons.GMa_icon
                  : defRecAvatar == "Dad"
                  ? icons.Dad_icon
                  : icons.Mom_icon
              }
              style={{
                width: 200 * em,
                height: 200 * em,
                borderRadius: (200 * em) / 2,
              }}
            />
          )}

          {childItem ? (
            <Image
              source={
                childItem.AvatarID == null || childItem.AvatarID == "1"
                  ? icons.child3_icon
                  : { uri: userImagePath + childItem.AvatarID }
              }
              style={{
                marginLeft: SIZES.padding4,
                width: 200 * em,
                height: 200 * em,
                // backgroundColor: COLORS.lightBlue,
                borderRadius: (200 * em) / 2,

                //   marginLeft: 20,
                //   width: 150,
                //   height: 150,
                //  // backgroundColor: '#FF9800',
                //   borderRadius: 100,
                //   transform: [{ scaleY: 2 }],
              }}
            />
          ) : (
            <Image
              source={
                !reqItem || // For Sample Default recording ParentView
                reqItem.REQUESTOR_AVATAR == null ||
                reqItem.REQUESTOR_AVATAR == "1"
                  ? icons.child3_icon
                  : { uri: userImagePath + reqItem.REQUESTOR_AVATAR }
              }
              style={{
                marginLeft: SIZES.padding4,
                width: 200 * em,
                height: 200 * em,
                borderRadius: (200 * em) / 2,
              }}
            />
          )}
        </View>
        {mode == "Record" ? (
          <View
            style={{
              backgroundColor: COLORS.white,
              marginTop: 24 * hm,
              paddingVertical: 4 * em,
              paddingHorizontal: 24 * em,
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "center" }}>
              <Text
                style={{
                  textAlign: "center",
                  fontWeight: "800",
                  marginRight: 4 * em,
                }}
              >
                RECORD A PERSONAL MESSAGE TO
              </Text>
              <Text
                style={{
                  textAlign: "center",
                  fontSize: 20,
                  fontWeight: "bold",
                  marginTop: -8 * hm,
                }}
              >
                {childItem ? childItem.Name : reqItem.REQUESTOR}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                marginTop: 8 * hm,
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  textAlign: "center",
                  fontWeight: "800",
                  marginRight: 4 * em,
                }}
              >
                Example: "I'm excited to read {reqItem.BookName}, are you ready
                to go?"
              </Text>
            </View>
          </View>
        ) : (
          <></>
        )}
      </View>
    );
  }

  function renderText() {
    return (
      <View style={{ alignItems: "center" }}>
        <Text style={styles.textBold}>THE END</Text>
        <View
          style={{
            backgroundColor: COLORS.white,
            marginTop: 100 * hm,
            paddingVertical: 4 * em,
            paddingHorizontal: 24 * em,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "center" }}>
            <Text
              style={{
                textAlign: "center",
                fontWeight: "800",
                marginRight: 4 * em,
              }}
            >
              “Record a personal message to end your story time with your
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              marginTop: 8 * hm,
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                textAlign: "center",
                fontWeight: "800",
                marginRight: 4 * em,
              }}
            >
              little listener and then advance to the next page to upload your
              narration.”
            </Text>
          </View>
        </View>
      </View>
    );
  }
  function renderAvatar(memberList, marginAll, paddingL, size) {
    return (
      <View style={{ marginBottom: 120 * hm, alignSelf: "center" }}>
        {memberList.map((item, index) => (
          <View key={index}>
            {renderImage(item, marginAll, paddingL, size)}
          </View>
        ))}
      </View>
    );
  }
  // var pic= bookImagePath + "OioRB1itOXOut2e6i-dEGYaHESkiu-jxP10N8_mH/Franny Flamingo's Hat Parade/1920X1080/BG/JPG";
  // config.rapidServerPath + "/file/assets/user-photos/" + "MAh5fjoHauvH3inJV4C0iq5q_zF_YdMkY_M5bCtU";
  // console.log("PIC  ",pic);
  return (
    <View style={{ width: W, height: H }}>
      {createdForAvatar || createdForAvatar == null ? (
        <View
          style={{
            marginTop: H / 5,
            justifyContent: "center",
            alignSelf: "center",
          }}
        >
          {renderImgButtons()}
        </View>
      ) : (
        <View>{renderText()}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  arrow: {
    width: 40 * em,
    height: 60 * hm,
    marginLeft: 16 * em,
    marginTop: 30 * hm,
    tintColor: COLORS.white,
  },
  button: {
    height: 90 * hm,
    marginTop: 20 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    width: 120 * em,
    borderRadius: SIZES.radiusLow,
    alignSelf: "center",
  },
  picker: {
    marginTop: 8 * hm,
    height: 60 * hm,
    width: 250 * em,
    color: COLORS.lightGray4,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    alignSelf: "center",
  },
  pickerItem: {
    // width: 220 * em,
    color: COLORS.black,
    backgroundColor: COLORS.white,
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
  },
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  textBold: {
    color: COLORS.white,
    marginTop: H / 3,
    alignSelf: "center",
    fontFamily: "Roboto-regular",
    fontSize: 70 * em,
    lineHeight: 80 * em,
  },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "600",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.black,
    fontWeight: "900",
  },
  containerRow: {
    // backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    // width: W,
    // height: H,
    // margin: 0 * em,
    // left: 0 * em,
  },
  containerCol: {
    // backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 500 * hm,
  },
  OvalShapeView: {
    marginTop: 20,
    width: 150,
    height: 150,
    // backgroundColor: '#FF9800',
    borderRadius: 120,
    transform: [{ scaleX: 2 }],
  },
});
