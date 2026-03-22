import React, { useEffect, useState } from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  useWindowDimensions,
  Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import Ionicons from "react-native-vector-icons/Ionicons";
import common from "../../services/common";
import Heading from "../../components/Heading";

const HelpScreen = () => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [deviceInfo, setDeviceInfo] = useState({
    resolution: "",
    appVersion: "",
    buildVersion: "",
  });

  useEffect(() => {
    const fetchDeviceInfo = async () => {
      try {
        const resolution = await common.getAsyncVal("RESOLUTION");
        
        setDeviceInfo({
          resolution: resolution || "Unknown",
          appVersion: "7.32.22", // Hardcoded from build.gradle
          buildVersion: "73222", // Hardcoded from build.gradle
        });
      } catch (error) {
        console.log("Error fetching device info:", error);
        setDeviceInfo({
          resolution: "Unknown",
          appVersion: "7.32.22",
          buildVersion: "73222",
        });
      }
    };
    fetchDeviceInfo();
  }, []);

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.signup_background || require("../../assets/images/sign-up_bg.jpg")}
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{
          transform: [{ scale: 1 }],
        }}
      >
        <SafeAreaView style={styles.safe_area}>
        <View style={styles.white_overlay} />
        <View style={[
          styles.headerContainer,
          !isLandscape
            ? !isTablet()
              ? styles.headerContainerPortrait
              : styles.headerContainerTablet
            : !isTablet()
            ? styles.headerContainerLandscape
            : styles.headerContainerLandscapeTablet
        ]}>
          <Heading heading="Help" onBack={() => navigation.goBack()} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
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
          <View style={styles.containerView}>
            {/* Device Information Cards */}
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Device Resolution</Text>
              <Text style={styles.infoValue}>{deviceInfo.resolution}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>App Version</Text>
              <Text style={styles.infoValue}>{deviceInfo.appVersion}</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Build Version</Text>
              <Text style={styles.infoValue}>{deviceInfo.buildVersion}</Text>
            </View>

            {/* Separator Line */}
            <View style={styles.separator} />
          </View>
        </ScrollView>
        </SafeAreaView>
       
      </ImageBackground>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.white_overlay,
    zIndex: 0,
  },
  headerContainer: {
    paddingTop: 20,
    paddingBottom: 10,
  },
  headerContainerPortrait: {
    paddingLeft: 24,
    paddingRight: 16,
  },
  headerContainerTablet: {
    paddingLeft: 24,
    paddingRight: 16,
  },
  headerContainerLandscape: {
    paddingLeft: 20,
    paddingRight: 16,
  },
  headerContainerLandscapeTablet: {
    paddingLeft: 25,
    paddingRight: 16,
  },
  inner_container: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    justifyContent: "flex-start",
    flexGrow: 1,
  },
  inner_container_tablet: {
    width: "70%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    gap: 50,
    alignSelf: "center",
    justifyContent: "center",
    flexGrow: 1,
  },
  inner_container_landscape: {
    width: "80%",
    gap: 15,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "70%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    flexGrow: 1,
    justifyContent: "space-between",
    alignSelf: "center",
  },
  containerView: {
    marginVertical: 24,
    paddingHorizontal: 8,
    flex: 1,
    backgroundColor: COLORS.newUI.blue_background,
    borderRadius: 12,
    zIndex: 0,
    Blur: 20,
  },
  infoCard: {
    backgroundColor: COLORS.newUI.white,
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoTitle: {
    fontSize: 14,
    color: "#666768",
    fontWeight: "400",
    marginBottom: 8,
  },
  infoValue: {
    fontSize: 16,
    color: "#1A1A1D",
    fontWeight: "600",
  },
  separator: {
    height: 2,
    backgroundColor: "rgba(135, 206, 235, 0.8)", // Light blue separator
    marginBottom: 30,
  },
});

export default HelpScreen;
