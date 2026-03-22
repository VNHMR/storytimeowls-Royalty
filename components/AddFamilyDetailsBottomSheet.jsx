import {
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
} from "react-native";
import React, { useEffect, useState } from "react";
import { COLORS, icons } from "../constants";
import Strings from "../services/strings";
import { typography } from "../constants/theme/theme";
import Ionicons from "react-native-vector-icons/Ionicons";
import common from "../services/common";
import coreService from "../services/coreService";
import config from "../config.json";
import { em, hm, W, H, RW, RH, PR } from "../constants/uivar";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { ScrollView } from "react-native-gesture-handler";
import { Animated } from "react-native";

const AddFamilyDetailsBottomSheet = ({
  onSelectAvatar,
  onGalleryImage,
  onCameraImage,
  sheetTitle,
  editingAvatar,
}) => {
  const [allAvatars, setAllAvatars] = useState();
  const [myFamilyData, setMyFamilyData] = useState();
  const [token, setToken] = useState();
  const [userData, setUserData] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [scrollY] = useState(new Animated.Value(0));
  const [scrollViewWholeHeight, setScrollViewWholeHeight] = useState(1);
  const [scrollViewVisibleHeight, setScrollViewVisibleHeight] = useState(1);

  useEffect(() => {
    fetchData();
  }, []);

  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const fetchData = async () => {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    setToken(loggedUser.token);
    setUserData(loggedUserData);

    const familyAdminData = await common.getAsyncVal("FamilyAdminData");
    setMyFamilyData(familyAdminData);

    const res = await coreService.getAllAvatars(editingAvatar !== null ? "Child" : "Family");
    if (res) setAllAvatars(res);
  };

  // Calculate scrollbar thumb size and position
  const indicatorSize = scrollViewVisibleHeight * 0.5;
  const scrollableContentHeight =
    scrollViewWholeHeight - scrollViewVisibleHeight;
  const scrollableTrackHeight = scrollViewVisibleHeight - indicatorSize;
  const translateY = scrollY.interpolate({
    inputRange: [0, scrollableContentHeight > 0 ? scrollableContentHeight : 1],
    outputRange: [0, scrollableTrackHeight > 0 ? scrollableTrackHeight : 1],
    extrapolate: "clamp",
  });

  const renderItem = ({ item, index }) => {
    return (
      <TouchableOpacity
        onPress={() => onSelectAvatar && onSelectAvatar(item.AvatarID)}
      >
        <View style={[styles.img_circle, styles.padding]}>
          <Image
            source={{
              uri: userImagePath + item.AvatarID,
            }}
            resizeMode="contain"
            style={{
              width:74,
              height: 74,
              borderRadius: 20,
            }}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.sheet}>
      <View style={styles.horizontal_bar} />
      <Text style={styles.title}>{sheetTitle}</Text>
      <View style={styles.container}>
        <View style={styles.scroll_container}>
          <View style={styles.avatarsGridContainer}>
            <ScrollView
              style={styles.avatarsScrollView}
              contentContainerStyle={styles.avatarsScrollContent}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
              scrollEventThrottle={10}
              onContentSizeChange={(w, h) => setScrollViewWholeHeight(h)}
              onLayout={({
                nativeEvent: {
                  layout: { height },
                },
              }) => setScrollViewVisibleHeight(height)}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                { useNativeDriver: false }
              )}
            >
              <View style={styles.avatarsGrid}>
                {allAvatars &&
                  allAvatars?.map((item, index) => (
                    <View key={`${item.ID}`} style={styles.avatarItemContainer}>
                      {renderItem({ item, index })}
                    </View>
                  ))}
              </View>
            </ScrollView>
          </View>
          {/* Custom vertical scrollbar */}
          <View style={styles.scrollbarTrack}>
            <Animated.View
              style={[
                styles.scrollbarThumb,
                {
                  height: indicatorSize,
                  transform: [{ translateY }],
                },
              ]}
            />
          </View>
        </View>
        <Text style={styles.text}>
          {Strings.addFamilyDetailsBottomSheet.subtitle}
        </Text>
      </View>
      <View style={{ position: "relative" }}>
        <TouchableOpacity
          style={styles.container}
          onPress={() => setShowHint((prev) => !prev)}
        >
          <View style={styles.circle}>
            <Ionicons name="add" color={COLORS.add} size={28} />
          </View>
          <Text style={styles.text}>
            {Strings.addFamilyDetailsBottomSheet.subtitle1}
          </Text>
        </TouchableOpacity>
        {showHint && (
          <View style={styles.hintDialogBox}>
            <TouchableOpacity
              style={styles.hintOption}
              onPress={async () => {
                // setShowHint(false);
                if (onCameraImage) {
                  const avatarId = await onCameraImage();
                  if (avatarId) onSelectAvatar(avatarId);
                }
              }}
            >
              <Image
                style={styles.image}
                resizeMode="contain"
                source={icons.camera}
              />
              <Text style={styles.hintText}>Take a photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.hintOption}
              onPress={async () => {
                setShowHint(false);
                if (onGalleryImage) {
                  const avatarId = await onGalleryImage();
                  if (avatarId) onSelectAvatar(avatarId);
                }
              }}
            >
              <Image
                style={styles.image}
                source={icons.gallery}
                resizeMode="contain"
              />
              <Text style={styles.hintText}>Choose from gallery</Text>
            </TouchableOpacity>
            <View style={styles.triangle} />
          </View>
        )}
      </View>
    </View>
  );
};

export default AddFamilyDetailsBottomSheet;

const styles = StyleSheet.create({
  sheet: {
    display: "flex",
    flexDirection: "column",
  },
  horizontal_bar: {
    width: 140,
    height: 4,
    borderRadius: 2.5,
    backgroundColor: COLORS.horizontal_bar,
    alignSelf: "center",
  },
  container: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.lightBlue2,
    paddingTop: 24,
    paddingRight: 12,
    paddingBottom: 32,
    paddingLeft: 12,
    marginTop: 25,
  },
  scroll_container: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    // backgroundColor: "red",
  },
  circle: {
    height: 72,
    width: 72,
    borderRadius: 99,
    backgroundColor: COLORS.lightBlue4,
    alignSelf: "center",
    marginTop: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  img_circle: {
    height: 74,
    width: 74,
    borderRadius: 99,
    backgroundColor: COLORS.lightBlue4,
    alignSelf: "center",
    marginTop: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  padding: {
    marginTop: 8,
    marginLeft: 8,
    marginBottom: 8,
    marginRight: 8,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 18,
    color: COLORS.text3,
    textAlign: "center",
    marginTop: 20,
  },
  text: {
    textAlign: "center",
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 14,
    marginTop: 16,
  },
  avatarsGridContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarsScrollView: {
    width: 300,
    maxHeight: 138,
  },
  avatarsScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarItemContainer: {
    width: "33.33%",
    alignItems: "center",
  },
  avatarsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  avatarWrapper: {
    flex: 1 / 3,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 4,
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  image: {
    height: 20,
    width: 20,
  },
  hintDialogBox: {
    position: "absolute",
    bottom: "78%",
    left: "50%",
    transform: [{ translateX: -95 }],
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 100,
  },
  hintOption: {
    flexDirection: "row",
    alignItems: "center",

    borderRadius: 8,
    marginBottom: 12,
  },
  hintText: {
    fontSize: 14,
    marginLeft: 16,
    color: COLORS.text3,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  triangle: {
    position: "absolute",
    left: "50%",
    bottom: -12,
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 12,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#fff",
  },
  scrollbarTrack: {
    width: 8,
    height: 138,
    backgroundColor: "#e0f0ff", // light blue
    borderRadius: 20,

    alignSelf: "center",
    position: "relative",
  },
  scrollbarThumb: {
    width: 8,
    backgroundColor: "rgba(136, 205, 254, 1)", // blue
    borderRadius: 20,
    position: "absolute",
    left: 0,
    top: 0,
  },
});
