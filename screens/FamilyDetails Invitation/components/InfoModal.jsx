import React from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  SafeAreaView,
  Image,
} from "react-native";
import { COLORS, icons } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import Strings from "../../../services/strings";

const InfoModal = ({ setShowInfo, infoPosition }) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  return (
    <SafeAreaView
      style={styles.mainView}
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
            <Image source={icons.familyTree} style={styles.img} />
          </View>
          <ScrollView 
           style={styles.container}
           contentContainerStyle={styles.content}
           showsVerticalScrollIndicator={false}>
           <View style={styles.container}>               
            {/* style={styles.scrollContent} */}
                <View style={styles.modal_container}>
                  {itemsList[0].map((item, index) => (
                    <View style={styles.modal_content} key={index}>
                      <Image source={styles.tickimg} style={styles.tick} />
                      <Text style={styles.hintText}>{item.desc}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.icon_bg}>
                <Image source={icons.reader} style={styles.img}/>
              </View>
                <View style={styles.modal_container}>
                  {itemsList[1].map((item, index) => (
                    <View style={styles.modal_content} key={index}>
                      <Image source={styles.tickimg} style={styles.tick} />
                      <Text style={styles.hintText}>{item.desc}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.icon_bg}>
                <Image source={icons.connectedFamily} style={styles.img}/>
              </View>
                <View style={styles.modal_container}>
                  {itemsList[2].map((item, index) => (
                    <View style={styles.modal_content} key={index}>
                      <Image source={styles.tickimg} style={styles.tick} />
                      <Text style={styles.hintText}>{item.desc}</Text>
                    </View>
                  ))}
                </View>
             </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
};

const infoScreens = [
  Strings.familyDetailsFlow.familyDetails.infoModal.screen1,
  Strings.familyDetailsFlow.familyDetails.infoModal.screen2,
  [Strings.familyDetailsFlow.familyDetails.infoModal.screen3]               // wrapped single value in array
];

const itemsList = infoScreens.map(screen =>
  screen.map(desc => ({ desc }))
);

const styles = StyleSheet.create({
  mainView: {
        flex: 1,
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 100,
      },
  container: {
    flex: 1,
    marginBottom: 8,
  },
  content: {
    padding: 8,
  },
  img: {
    width: 44,
    height: 44,
  },
  tickimg: icons.check_mark_dark,
  
  tick: {    
    width: 13,
    height: 13,
    marginTop: 5
  }, 
  hintText: {
    fontFamily: typography.fontFamilySecondary.medium,
    lineHeight: 22,
    flexShrink: 1,
    flexWrap: "wrap",
    marginBottom: 5,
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
  scrollContent: {
   // flexGrow: 1,
    width: "100%",
    zIndex: 1,
    padding: 8,
  },
  icon_bg: {
    backgroundColor: COLORS.white,
    width: 42,
    height: 42,
    borderRadius: 99,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 8,
  },
  modal_container: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    marginBottom: 12,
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
