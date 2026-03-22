import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  Image,
} from "react-native";
import { COLORS, icons } from "../constants";
import Foundation from "react-native-vector-icons/Foundation";
import { typography } from "../constants/theme/theme";
import Strings from "../services/strings";
import { isTablet } from "../utils/responsive";
import common from "../services/common";

const InfoPopoverModal = ({ setShowInfo, infoPosition }) => {
  const [userDetails, setUserDetails] = useState(null);

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const fetchUserDetails = async () => {
    const userDetails = await common.getAsyncVal("LoggedUserData");
    console.log("userDetails", userDetails);
    setUserDetails(userDetails);
  };

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  // Calculate available height from the triangle to the bottom, minus a margin (e.g., 24)
  const availableHeight = height - infoPosition.top - 24;

  return (
    <View
      style={{
        flex: 1,
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 100,
      }}
      pointerEvents="box-none"
    >
      {/* Overlay for closing */}
      <TouchableOpacity
        style={[styles.infoOverlay, { zIndex: 101 }]}
        onPress={() => setShowInfo(false)}
        activeOpacity={1}
        pointerEvents="auto"
      />
      {/* Modal itself */}
      <View
        style={[
          styles.infoPopover,
          {
            top: infoPosition.top,
            zIndex: 102,
          },
        ]}
        pointerEvents="box-none"
      >
        <View
          style={[styles.infoTriangle, { marginRight: isTablet() ? 50 : 30 }]}
        />
        <View
          style={[
            styles.infoPopoverContent,
            {
              width: isLandscape ? "95%" : "90%",
              height: availableHeight,
              maxHeight: availableHeight,
              flex: 1,
              zIndex: 103,
            },
          ]}
          pointerEvents="auto"
        >
          <View style={styles.icon_bg}>
            <Foundation name="info" color={COLORS.progressBar} size={26} />
          </View>
          <ScrollView
            style={[styles.scrollView, { flex: 1 }]}
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <View style={styles.modal_container}>
              {(userDetails?.UserTypeID === "3" ? guestItems : items).map(
                (_i, _indx) => (
                  <View style={styles.modal_content} key={_indx}>
                    <View style={styles.icon_bg2}>
                      <Image
                        source={_i.img}
                        style={[{ width: _i.width, height: _i.height }]}
                      />
                    </View>
                    <Text style={styles.hintText}>{_i.desc}</Text>
                  </View>
                )
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

const items = [
  {
    img: icons.icon_1,
    desc: Strings.homeScreen.infoModal.desc[0],
    width: 13,
    height: 9.8,
  },
  {
    img: icons.icon_2,
    desc: Strings.homeScreen.infoModal.desc[1],
    width: 13,
    height: 13,
  },
  {
    img: icons.icon_3,
    desc: Strings.homeScreen.infoModal.desc[2],
    width: 16,
    height: 16,
  },
  {
    img: icons.icon_4,
    desc: Strings.homeScreen.infoModal.desc[3],
    width: 13,
    height: 12.2,
  },
  {
    img: icons.icon_5,
    desc: Strings.homeScreen.infoModal.desc[4],
    width: 16,
    height: 16,
  },
];

const guestItems = [
  {
    img: icons.icon_1,
    desc: Strings.homeScreen.infoModal.guestDesc[0],
    width: 13,
    height: 9.8,
  },
  {
    img: icons.icon_2,
    desc: Strings.homeScreen.infoModal.guestDesc[1],
    width: 13,
    height: 13,
  },
  {
    img: icons.icon_3,
    desc: Strings.homeScreen.infoModal.guestDesc[2],
    width: 16,
    height: 16,
  },
  {
    img: icons.icon_4,
    desc: Strings.homeScreen.infoModal.guestDesc[3],
    width: 13,
    height: 12.2,
  },
  {
    img: icons.icon_5,
    desc: Strings.homeScreen.infoModal.guestDesc[4],
    width: 16,
    height: 16,
  },
];

export default InfoPopoverModal;

const styles = StyleSheet.create({
  hintText: {
    fontFamily: typography.fontFamilySecondary.medium,
    lineHeight: 22,
    flexShrink: 1,
    flexWrap: "wrap",
    textAlign: "left",
    marginBottom: 15,
    marginLeft: 4,
  },
  infoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 101,
  },
  infoPopover: {
    position: "absolute",
    zIndex: 102,
    width: "100%",
    alignSelf: "center",
    alignItems: "flex-end",
  },
  infoTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 14,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: COLORS.lightBlue4,
    alignSelf: "flex-end",
  },
  infoPopoverContent: {
    backgroundColor: COLORS.lightBlue4,
    borderRadius: 12,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    paddingLeft: 13,

    alignSelf: "center",
  },
  scrollView: {
    // backgroundColor: "blue",
  },
  icon_bg: {
    backgroundColor: COLORS.white,
    width: 42,
    height: 42,
    borderRadius: 99,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  modal_container: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  modal_content: {
    display: "flex",
    flexDirection: "row",
    gap: 6,
  },
  icon_bg2: {
    height: 24,
    width: 24,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
});
