import React, { useRef, useState, useEffect } from "react";
import { Text } from "react-native-elements";
import { icons, COLORS } from "../constants";
import {
  StyleSheet,
  TouchableHighlight,
  View,
  TouchableOpacity,
  Pressable,
  useWindowDimensions,
  ScrollView,
  ActivityIndicator,
  Image, // Use native Image for local assets - fixes iOS rendering issue
} from "react-native";
import Orientation from "react-native-orientation-locker";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ImageBackground } from "react-native";
import { BlurView } from "@react-native-community/blur";
import VideoPlayerComponent from "../components/VideoPlayerComponent";
import { useNavigation } from "@react-navigation/native";
import Strings from "../services/strings";
import { typography } from "../constants/theme/theme";
import { isTablet } from "../utils/responsive";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import config from "../config.json";
import RNFS from "react-native-fs";
import common from "../services/common";
import coreService from "../services/coreService";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { SafeAreaView } from "react-native-safe-area-context";


const WelcomePage = ({ navigation }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [isLoading, setLoading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const videoRef = useRef(null);

  const handleSetPlaying = (play) => {
    setIsPlaying(play);
  };
  const handleNext = () => {
    resetVideo().then(() => {
      navigation.navigate("UserType");
    });
  };
  const handleSetLoading = (value) => {
    setLoading(value);
  };
  const resetVideo = async () => {
    setIsPlaying(false);
    await new Promise((resolve) => {
      setTimeout(() => {
        videoRef.current?.seek(0);
        videoRef.current?.pause(); // Ensure video is paused
        resolve();
      }, 0);
    });
  };

  return (
    // <SafeAreaProvider>
    // <View style={{ flex: 1 }}>
      <ImageBackground
        source={icons.background}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={[
            !isLandscape
              ? !isTablet()
                ? styles.inner_container
                : styles.inner_container_tablet
              : !isTablet()
              ? styles.inner_container_landscape
              : styles.inner_container_landscape_tablet,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={!isTablet() ? styles.icon_bg : styles.icon_bg_tablet}>
            {icons.new_logo_md ? (
              <Image 
                source={icons.new_logo_md} 
                style={styles.icon} 
                resizeMode="contain"
              />
            ) : (
              <ActivityIndicator size={"small"} color={COLORS.progressBar} />
            )}
          </View>
          <View>
            <Text style={styles.title}>{Strings.welcome?.title}</Text>
          </View>
          <View style={styles.img_container}>
            <BlurView
              style={styles.blur_bg}
              blurType="light"
              blurAmount={6}
              reducedTransparencyFallbackColor="white"
            />

            <View style={styles.blur_bg_container}>
              <View
                style={
                  !isLandscape
                    ? !isTablet()
                      ? styles.video_player
                      : styles.video_player_tablet
                    : !isTablet()
                    ? styles.video_player_landscape
                    : styles.video_player__landscape_tablet
                }
              >
                <VideoPlayerComponent
                  isFullscreen={isFullscreen}
                  setIsFullscreen={setIsFullscreen}
                  isPlaying={isPlaying}
                  videoRef={videoRef}
                  handleSetPlaying={handleSetPlaying}
                  isLoading={isLoading}
                  handleSetLoading={handleSetLoading}
                />
              </View>
              <View style={styles.description_container}>
                <Text style={styles.description_title}>
                  {Strings.welcome.content_title}
                </Text>
                <View style={styles.description_items}>
                  {items.map((_i, indx) => (
                    <View key={indx} style={styles.description_item}>
                      <Image style={styles.badge} source={icons.bullet_icon} />
                      <Text style={styles.description_text}>
                        {_i.toString()}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
          <TouchableOpacity
            style={styles.btn}
            activeOpacity={0.9}
            onPress={() => {
              handleNext();
            }}
          >
            <Text style={styles.buttonText}>Next</Text>
          </TouchableOpacity>
        </ScrollView>
        </SafeAreaView>
      </ImageBackground>
    // </View>
    // </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
  },
  inner_container_tablet: {
    flexGrow: 1,
    width: "70%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
    alignSelf: "center",
  },
  inner_container_landscape: {
    flexGrow: 1,
    width: "60%",
    alignItems: "center",
    paddingLeft: 16,
    alignSelf: "center",
    paddingRight: 16,
  },
  inner_container_landscape_tablet: {
    flexGrow: 1,
    width: "70%",
    alignItems: "center",
    paddingLeft: 16,
    alignSelf: "center",
    paddingRight: 16,
  },
  icon_bg: {
    backgroundColor: "#ffffff",
    width: 55,
    height: 50,
    borderRadius: 12,
    marginTop: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  icon_bg_tablet: {
    backgroundColor: "#ffffff",
    width: 55,
    height: 50,
    borderRadius: 12,
    marginTop: 70,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    height: 40,
    width: 44,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  title: {
    fontSize: 36,
    color: "#ffffff",
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    marginTop: 12,
  },
  img_container: {
    width: "100%",
    borderRadius: 16,
    marginTop: 24,
    paddingTop: 20,
    paddingRight: 16,
    paddingBottom: 20,
    paddingLeft: 16,
    overflow: "hidden",
  },
  img_container_landscape: {
    width: "60%",
    borderRadius: 20,
    marginTop: 24,
    paddingTop: 20,
    paddingRight: 16,
    paddingBottom: 20,
    paddingLeft: 16,
    overflow: "hidden",
  },
  blur_bg: {
    backgroundColor: "rgba(11, 15, 18, 0.5)",
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  blur_bg_container: {
    flexDirection: "column",
    backgroundColor: COLORS.transparent,
  },

  video_player: {
    width: "100%",
    height: "auto",

    borderRadius: 12,
    justifyContent: "center",
    backgroundColor: "transparent",
    alignItems: "center",
    overflow: "hidden",
  },
  video_player_tablet: {
    width: "100%",
    height: "auto",
    borderRadius: 12,
    justifyContent: "center",
    backgroundColor: "transparent",
    alignItems: "center",
    overflow: "hidden",
  },
  video_player_landscape: {
    width: "100%",
    height: "auto",
    borderRadius: 12,
    justifyContent: "center",
    backgroundColor: "transparent",
    alignItems: "center",
    overflow: "hidden",
  },
  video_player__landscape_tablet: {
    width: "100%",
    height: "auto",
    borderRadius: 12,
    justifyContent: "center",
    backgroundColor: "transparent",
    alignItems: "center",
    overflow: "hidden",
  },
  description_container: {
    display: "flex",
    justifyContent: "flex-start",
    flexDirection: "column",
  },
  badge: {
    height: 13.33,
    width: 13.33,
    marginTop: 3,
  },
  description_title: {
    color: COLORS.white,
    fontFamily: typography.fontFamily.bold,
    fontSize: 18,
    marginTop: 18,
  },
  description: {
    display: "flex",
    flexDirection: "column",
    rowGap: 4,
    marginTop: 8,
  },
  description_items: {
    marginTop: 12,
    display: "flex",
    rowGap: 7,
  },
  description_item: {
    color: COLORS.white,
    display: "flex",
    flexDirection: "row",
    columnGap: 10,
  },
  description_text: {
    flex: 1,
    color: COLORS.white,
    lineHeight: 20,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  btn: {
    marginVertical: 8,
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: 270,
    height: 50,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    borderRadius: 12,
    marginTop: 28,
    marginBottom: 20,
  },
  btn_landscape: {
    marginVertical: 8,
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: 270,
    height: 50,
    width: "60%",
    alignItems: "center",
    justifyContent: "center",
    maxheight: 56,
    borderRadius: 12,
    marginTop: 50,
    marginBottom: 20,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  download_progress_container: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  download_progress_text: {
    color: COLORS.white,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
    marginBottom: 8,
  },
  progress_bar_container: {
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progress_bar: {
    height: "100%",
    backgroundColor: COLORS.progressBar,
    borderRadius: 3,
  },
  refresh_button: {
    marginTop: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  refresh_button_text: {
    color: COLORS.white,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.6)",
    zIndex: 1,
  },
});

const items = Strings.welcome.items;
export default WelcomePage;
