import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { Image } from "react-native-elements";
import { icons, COLORS } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import common from "../../services/common";

const GuestReaderSubscription = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const handleCreateFamily = async () => {
    const userData = await common.getAsyncVal("LoggedUserData");
    // Navigate to create family screen
    navigation.navigate("AddFamilyProfile", {
      userItem: userData,
      flag: "ADD",
    }); // Adjust navigation route as needed
  };

  return (
    <View style={styles.container}>
      <View style={styles.desc_container}>
        <View style={styles.img_container}>
          <Image source={icons.books} style={styles.img} />
        </View>

        <Text style={styles.title_head}>
          As a Guest Reader you are not currently subscribed to any plan.
        </Text>

        <Text style={styles.description}>
          But you can create your own family and then purchase a plan to use all
          the functionalities of Storytime Owls.
        </Text>
      </View>

      <View style={styles.button_container}>
        <TouchableOpacity
          style={styles.create_family_button}
          onPress={handleCreateFamily}
        >
          <Text style={styles.create_family_button_text}>Create Family</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default GuestReaderSubscription;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    marginTop: 60,
  },
  desc_container: {
    backgroundColor: COLORS.white,
    paddingTop: 20,
    paddingBottom: 20,
    paddingRight: 12,
    paddingLeft: 12,
    borderRadius: 20,
  },
  img_container: {
    height: 82,
    width: 82,
    borderRadius: 82,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 46,
    alignSelf: "center",
  },
  img: {
    height: 76,
    width: 82,
  },
  title_head: {
    color: "#000000",
    fontSize: 18,
    fontFamily: typography.fontFamilySecondary.bold,
    textAlign: "center",
    marginTop: 20,
    lineHeight: 24,
  },
  description: {
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
    alignSelf: "center",
    lineHeight: 24,
    marginTop: 16,
    fontSize: 14,
    color: COLORS.black,
  },
  h_line: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightBlue4,
    marginTop: 20,
  },
  features_title: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.bold,
    textAlign: "center",
    marginTop: 20,
  },
  features_list: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  feature_item: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  check_icon: {
    height: 20,
    width: 20,
    marginRight: 12,
  },
  feature_text: {
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.black,
    fontSize: 14,
    flex: 1,
  },
  button_container: {
    marginTop: 60,
  },
  create_family_button: {
    height: 56,
    backgroundColor: COLORS.progressBar,
    borderRadius: 12,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  create_family_button_text: {
    color: COLORS.white,
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 16,
  },
});
