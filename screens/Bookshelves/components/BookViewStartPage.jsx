import { CommonActions, useNavigation } from "@react-navigation/native";
import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ImageBackground,
  Platform,
} from "react-native";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../../../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../../../constants";
import { em, hm, W, H } from "../../../constants/uivar";
import config from "../../../config.json";
import common from "../../../services/common";
import { showMessage } from "react-native-flash-message";
import { book_end } from "../../../constants/imagesUrls";
import { BlurView } from "@react-native-community/blur";
import { typography, componentSizes } from "../../../constants/theme/theme";
import { isTablet } from "../../../utils/responsive";

export default function BookViewStartPage({
  createdForAvatar,
  childItem,
  reqItem,
  mode,
  defRecAvatar,
}) {
  // console.log("DEFAULT RECORDING AVATAR-->", defRecAvatar);
  // console.log("CHILD ITEM-->", childItem);
  // console.log("CREATED FOR AVATAR-->", createdForAvatar);
  // console.log("REQUEST ITEM-->", reqItem);

  const bookImagePath = config.rapidServerPath + config.BookImagePath;
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const tablet = isTablet();

  // Get responsive sizes based on device type
  const getResponsiveSizes = () => {
    const deviceType = tablet ? "tablet" : "mobile";
    return {
      bookViewAvatar: componentSizes.bookViewAvatar[deviceType],
    };
  };

  const responsiveSizes = getResponsiveSizes();

  function renderImgButtons() {
    return (
      <View
        style={{
          alignItems: "center",
          width: "70%",
          alignSelf: "center",
          borderRadius: 12,
          overflow: "hidden",
          padding: 16,
        }}
      >
        <BlurView
          style={styles.blur_bg}
          blurType={Platform.OS === "ios" ? "xlight" : "light"}
          blurAmount={3}
        />
        {mode === "Listen" && (
          <View style={{}}>
            {reqItem && (
              <Text
                style={{
                  fontFamily: typography.fontFamily.bold,
                  fontSize: 24,
                  color: COLORS.black,
                  marginBottom: 20,
                }}
              >
                Message from {reqItem?.REQUESTEE}
              </Text>
            )}
          </View>
        )}
        <View style={{ flexDirection: "row" }}>
          {!defRecAvatar || defRecAvatar == null ? (
            <Image
              source={
                (createdForAvatar && createdForAvatar != null) ||
                (reqItem?.REQUESTEE_AVATAR && reqItem?.REQUESTEE_AVATAR != null)
                  ? {
                      uri:
                        userImagePath +
                        (createdForAvatar || reqItem?.REQUESTEE_AVATAR),
                    }
                  : icons.user_icon
              }
              resizeMethod={Platform.OS === "android" ? "scale" : undefined}
              style={{
                width: responsiveSizes.bookViewAvatar.width,
                height: responsiveSizes.bookViewAvatar.height,
                borderRadius: 199,
                resizeMode: "cover",
              }}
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
              resizeMethod={Platform.OS === "android" ? "scale" : undefined}
              style={{
                width: responsiveSizes.bookViewAvatar.width,
                height: responsiveSizes.bookViewAvatar.height,
                resizeMode: "contain",
              }}
            />
          )}

          {(childItem || reqItem) && (
            <Image
              source={
                childItem?.AvatarID !== null ||
                childItem?.AvatarID !== "1" ||
                reqItem?.REQUESTOR_AVATAR !== null ||
                reqItem?.REQUESTOR_AVATAR !== "1"
                  ? {
                      uri:
                        userImagePath +
                        (childItem?.AvatarID || reqItem?.REQUESTOR_AVATAR),
                    }
                  : icons.child3_icon
              }
              resizeMethod={Platform.OS === "android" ? "scale" : undefined}
              style={{
                marginLeft: SIZES.padding4,
                width: responsiveSizes.bookViewAvatar.width,
                height: responsiveSizes.bookViewAvatar.height,
                borderRadius: 199,
                resizeMode: "cover",
              }}
            />
          )}
        </View>
        {mode == "Record" ? (
          <View
            style={{
              marginTop: 24 * hm,
              paddingVertical: 4 * em,
              paddingHorizontal: 24 * em,
              borderRadius: 8,
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "center" }}>
              <Text
                style={{
                  textAlign: "center",
                  fontFamily: typography.fontFamily.bold,
                  fontSize: 20,
                  color: COLORS.black,
                }}
              >
                Record a personal message for{" "}
                {childItem ? childItem.FullName : reqItem.REQUESTOR}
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
                  fontFamily: typography.fontFamilySecondary.medium,
                  lineHeight: 20,
                  color: COLORS.black,
                  fontSize: 16,
                }}
              >
                Example: "I'm excited to read{" "}
                {reqItem?.BookName ? reqItem.BookName : "this book"}, are you
                ready to go?"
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
            borderRadius: 8 * em,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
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
    // <ImageBackground
    //   source={book_end}
    //   style={{ width: W, height: H }}
    //   resizeMode="cover"
    // >
    <>
      {createdForAvatar || createdForAvatar == null ? (
        <View
          style={{
            marginTop: H / 8,
            justifyContent: "center",
            alignSelf: "center",
          }}
        >
          {renderImgButtons()}
        </View>
      ) : (
        <View>{renderText()}</View>
      )}
      {/* </ImageBackground> */}
    </>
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
  blur_bg: {
    backgroundColor: "rgba(235, 247, 255, 0.2)",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    pointerEvents: "none", // Allow touches to pass through
    overflow: "hidden",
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
