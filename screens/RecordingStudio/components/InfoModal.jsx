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
import { COLORS, icons } from "../../../constants";
import Foundation from "react-native-vector-icons/Foundation";
import { typography } from "../../../constants/theme/theme";
import Strings from "../../../services/strings";

const InfoModal = ({ setShowInfo, infoPosition }) => {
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
            top: infoPosition?.top || 60,
            zIndex: 102,
          },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.infoTriangle} />
        <View
          style={[
            styles.infoPopoverContent,
            {
              width: isLandscape ? "95%" : "90%",
              flex: 1,
              zIndex: 103,
            },
          ]}
          pointerEvents="auto"
        >
          <View style={styles.icon_bg}>
            <Image source={icons.green_bird} style={styles.icon} />
          </View>
          <ScrollView
            style={[styles.scrollView, { flex: 1 }]}
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <View style={styles.modal_container}>
              {items.map((_i, _indx) => (
                <View style={styles.modal_content} key={_indx}>
                  <Image
                    source={_i.img}
                    style={[
                      { width: _i.width, height: _i.height, marginTop: 5 },
                    ]}
                  />

                  <Text style={styles.hintText}>{_i.desc}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

const items = [
  {
    img: icons.check_mark_dark,
    desc: Strings.recordingStudio.infoModal[0],
    width: 13,
    height: 13,
  },
  {
    img: icons.check_mark_dark,
    desc: Strings.recordingStudio.infoModal[1],
    width: 13,
    height: 13,
  },
  {
    img: icons.check_mark_dark,
    desc: Strings.recordingStudio.infoModal[2],
    width: 13,
    height: 13,
  },
];

const styles = StyleSheet.create({
  icon: {
    width: 24,
    height: 24,
  },
  hintText: {
    fontFamily: typography.fontFamilySecondary.medium,
    lineHeight: 22,
    flexShrink: 1,
    flexWrap: "wrap",
    marginBottom: 15,
    marginLeft: 4,
  },
  infoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  infoPopover: {
    position: "absolute",
    zIndex: 9,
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
    marginRight: 30,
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
  scrollView: {},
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

export default InfoModal;
