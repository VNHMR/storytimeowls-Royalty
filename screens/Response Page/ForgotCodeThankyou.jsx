import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import React from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import { ScrollView } from "react-native-gesture-handler";
import { isTablet } from "../../utils/responsive";
import { typography } from "../../constants/theme/theme";
import { widthPercentageToDP } from "react-native-responsive-screen";
import { useNavigation } from "@react-navigation/native";

const ForgotCodeThankyou = () => {
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();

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
          <View style={styles.icon_head}>
            <View style={styles.icon_container}>
              <Image source={icons.success_icon} style={styles.icon} />
            </View>

            <Text style={styles.text1}>Thank you</Text>
            <Text style={styles.text3}>
              A code associated to this email address{"\n"}has been sent to your
              mail inbox.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.btn}
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate("Buygift");
            }}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </ScrollView>
        </SafeAreaView>
       
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ForgotCodeThankyou;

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
    marginTop: 140,
    justifyContent: "space-between",
    flexGrow: 1,
  },
  inner_container_tablet: {
    width: "70%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    alignSelf: "center",
    gap: 50,
    justifyContent: "center",
    flexGrow: 1,
  },
  inner_container_landscape: {
    width: "60%",
    gap: 10,
    paddingLeft: 16,
    paddingRight: 16,
    paddingTop: 16,
    flexGrow: 1,
    alignSelf: "center",
    justifyContent: "space-evenly",
  },
  inner_container_landscape_tablet: {
    width: "50%",
    justifyContent: "center",
    gap: 40,
    flexGrow: 1,
    paddingLeft: 16,
    paddingRight: 16,
    marginTop: widthPercentageToDP("5%"),
    paddingBottom: 16,
    alignSelf: "center",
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

    color: COLORS.white,
    marginTop: 24,
    fontFamily: typography.fontFamily.bold,
  },
  text2: {
    fontSize: 32,

    color: COLORS.white,
  },
  text3: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.white,
    marginTop: 15,
    textAlign: "center",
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
  btn_tablet: {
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
    marginTop: 70,
  },
  btn_landscape: {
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
  btn_landscape_tablet: {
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
    marginTop: 70,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});
