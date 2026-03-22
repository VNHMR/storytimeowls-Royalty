import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import React from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Orientation from "react-native-orientation-locker";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import { ScrollView } from "react-native-gesture-handler";
import Strings from "../../services/strings";
import { useNavigation } from "@react-navigation/native";
import { isTablet } from "../../utils/responsive";
import { typography } from "../../constants/theme/theme";

const Congratulations = () => {
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();

  const handleSkip = () => {
    //navigation.navigate("HomeScreen");
    // if(Strings.HomePageScreenName === "ParentHome"){
    //   Orientation.lockToLandscape();
    // }
    navigation.navigate(Strings.HomePageScreenName);
    // Orientation.unlockAllOrientations();
  };

  const isLandscape = width > height;
  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.thankyou_bg}
        resizeMode="cover"
        style={styles.bg_img}
      >
        <SafeAreaView style={styles.safe_area}>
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
          //   scrollEnabled={isLandscape}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.skip_container}>
            <Pressable
              onPress={() => {
                handleSkip();
              }}
            >
              <Text style={styles.skip}>Skip</Text>
            </Pressable>
          </View>
          <View style={styles.icon_head}>
            <View style={styles.icon_container}>
              <Image source={icons.success_icon} style={styles.icon} />
            </View>

            <Text style={styles.text1}>{Strings.congratulations.title}</Text>
            <Text style={styles.text3}>{Strings.congratulations.subtitle}</Text>
          </View>
          <TouchableOpacity
            style={styles.btn}
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate("MultiStepperFamily");
            }}
          >
            <Text style={styles.buttonText}>
              {Strings.congratulations.buttonText}
            </Text>
          </TouchableOpacity>
        </ScrollView>
        </SafeAreaView>
        
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default Congratulations;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  scroll_inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  container: {
    flexGrow: 1,
    width: "100%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
  },
  landscape_container: {
    flexGrow: 1,
    width: "60%",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 16,
  },
  icon_head: {
    display: "flex",
    alignItems: "center",
  },
  inner_container: {
    width: "100%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,

    justifyContent: "space-between",
    flexGrow: 1,
  },
  inner_container_tablet: {
    width: "70%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    justifyContent: "space-between",
    flexGrow: 1,
  },
  inner_container_landscape: {
    width: "60%",
    gap: 15,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    flexGrow: 1,
    justifyContent: "space-between",
  },
  inner_container_landscape_tablet: {
    width: "50%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    alignSelf: "center",
    flexGrow: 1,
    justifyContent: "space-between",
  },
  skip_container: {
    marginTop: 10,
  },
  skip: {
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.white,
    alignSelf: "flex-end",
  },
  icon_container: {
    height: 88,
    width: 88,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  text1: {
    fontSize: 32,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
    marginTop: 24,
  },
  text2: {
    fontSize: 32,

    color: COLORS.white,
  },
  text3: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.white,
    marginTop: 15,
  },
  icon: {
    height: 48,
    width: 48,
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
    marginBottom: 24,
    borderRadius: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});
