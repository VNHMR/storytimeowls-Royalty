import React from "react";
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

const BookRecInfoPopoverModal = ({ setShowInfo, infoPosition }) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  return (
    <View
      style={{
        flex: 1,
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 800,  // Must be higher than ImageBackground's zIndex (600) on iOS
        // For mobile: center the modal on screen
        ...(!IS_TABLET && {
          justifyContent: "center",
          alignItems: "center",
        }),
      }}
      pointerEvents="box-none"
    >
      {/* Overlay for closing */}
      <TouchableOpacity
        style={[styles.infoOverlay, { zIndex: 801 }]}
        onPress={() => setShowInfo(false)}
        activeOpacity={1}
        pointerEvents="auto"
      />
      {/* Modal itself */}
      <View
        style={[
          styles.infoPopover,
          { top: infoPosition.top },
          { zIndex: 802 },
        ]}
        pointerEvents="box-none"
      >
        <View
          style={[styles.infoTriangle]}
        />
        <View
          style={[
            styles.infoPopoverContent,
            {
              width: IS_TABLET ? "95%" : "90%",
              zIndex: 803,
            },
          ]}
          pointerEvents="auto"
        >
          <View style={styles.icon_bg}>
            <Image source={icons.green_bird} style={styles.icon_title} />
          </View>
          <View style={styles.modal_container}>
            <View style={styles.modal_content}>
              <View style={styles.row}>
                <Image source={icons.timer} style={styles.icon} />

                <Text style={styles.hintText}>
                  {Strings.homeScreen.infoModal.maxRecordingTime}
                </Text>
              </View>
              <View style={styles.row}>
                <Image source={icons.mic1} style={styles.icon} />

                <Text style={styles.hintText}>
                  {Strings.homeScreen.infoModal.desc2}
                </Text>
              </View>
              <View style={styles.column}>
                <View style={styles.row}>
                  <Image source={icons.play2} style={styles.icon} />

                  <Text style={styles.hintText}>
                    {Strings.homeScreen.infoModal.desc3}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Image source={icons.home4} style={styles.icon} />

                  <Text style={styles.hintText}>
                    {Strings.homeScreen.infoModal.desc4}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Image source={icons.restart} style={styles.icon} />

                  <Text style={styles.hintText}>
                    {Strings.homeScreen.infoModal.desc5}
                  </Text>
                </View>
              </View>
              <View style={styles.column}>
                <View style={styles.row}>
                  <Image source={icons.left} style={styles.icon} />

                  <Text style={styles.hintText}>
                    {Strings.homeScreen.infoModal.desc6}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Image source={icons.right} style={styles.icon} />

                  <Text style={styles.hintText}>
                    {Strings.homeScreen.infoModal.desc7}
                  </Text>
                </View>
              </View>
            </View>
          </View>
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

export default BookRecInfoPopoverModal;

const IS_TABLET = isTablet();

const styles = StyleSheet.create({
  hintText: {
    fontFamily: typography.fontFamilySecondary.medium,
    lineHeight: 22,
    flexShrink: 1,
    flexWrap: "wrap",
    textAlign: "left",
    // marginBottom: 15,
  },
  infoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9,
  },
  infoPopover: {
    position: "absolute",
    zIndex: 9,
    width: isTablet() ? "95%" : "90%",
    alignItems: "flex-end",
    left: IS_TABLET ? 0 : 25,
  },
  infoTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 14,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: COLORS.transparent,
  },
  infoPopoverContent: {
    backgroundColor: COLORS.lightBlue4,
    borderRadius: 10,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    marginTop: -2,
    // minWidth: 220,
  },
  scrollView: {
    // backgroundColor: "blue",
  },
  icon_title: {
    width: 30,
    height: 30,
    resizeMode: "contain",
    backgroundColor: COLORS.transparent,
    borderRadius: 99,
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
    flexDirection: "column",
    gap: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  column: {
    flexDirection: "row",
    gap: 20,
  },
  icon_bg2: {
    height: 24,
    width: 24,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  icon: {
    height: 24,
    width: 24,
    resizeMode: "contain",
  },
});
