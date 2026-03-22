import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Dimensions,
  useWindowDimensions,
} from "react-native";
import {
  scale,
  verticalScale,
  moderateScale,
  isTablet,
} from "../../utils/responsive";
import { ThemedButton } from "../../components/ThemedButton";
import ProgressBar from "../../components/ProgressBar";
import icons, { checkmark, mascot } from "../../constants/icons";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { COLORS } from "../../constants";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { owlGroup } from "../../constants/imagesUrls";
import { TouchableOpacity } from "react-native-gesture-handler";
import coreService from "../../services/coreService";
import common from "../../services/common";
import { useNavigation } from "@react-navigation/native";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import Orientation from "react-native-orientation-locker";

const PinSetup = ({ onNext }) => {
  const [pin, setPin] = useState("");
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef(null);
  const navigation = useNavigation();

  const isLandscape = width > height;

  const handleSetPin = (value) => {
    setPin(value);
  };

  const setUpPin = async () => {
    const familyAdminData = await common.getAsyncVal("FamilyAdminData");
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const userData = await common.getAsyncVal("LoggedUserData");
    const allFamilyData = await common.getAsyncVal("FamilyDetails");
    const token = loggedUser?.token;
    const familyData = {
      FamilyID: allFamilyData[0]?.FamilyID,
      FamilyName: userData.FamilyName,
      FamilyAvatarID: userData.FamilyAvatarID,
      PIN: pin,
      FamilyAdminID: familyAdminData?.FamilyAdminID,
      FirstName: userData.FullName,
      LastName: "",
      Mobile: userData.Mobile,
      Email: userData.Email,
    };
    try {
      const response = await coreService.updateFamily(token, familyData);
      if (response.data.success === true) {
        await common.setAsyncVal("FamilyAdminData", response.data.data);
        if (userData.UserID !== familyData.FamilyAdminID) {
          await coreService
            .updateUserTypesData(
              token,
              userData.UserID,
              familyData.FamilyAdminID,
              familyData.FamilyID
            )
            .then(async (resUserData) => {
              if (resUserData.data.success === true) {
                await common.setAsyncVal(
                  "LoggedUserData",
                  resUserData.data.user
                );
                const familyDetails = allFamilyData.filter(
                  (allFamilyData) =>
                    allFamilyData.MemberUserID !== userData.UserID &&
                    allFamilyData.IsChildren == 0 &&
                    allFamilyData.IsACTIVE == 1
                );
                const newAdminDetails = familyDetails.filter(
                  (x) => x.MemberUserID == familyData.FamilyAdminID
                );
                const respAdminDetails = await coreService.updateFamilyDetails(
                  token,
                  newAdminDetails[0],
                  1
                );
                await coreService.updateRequestAdmin(token, familyData);
                if (respAdminDetails.data.success === true) {
                  await getConnFamList(token, familyData.FamilyAdminID);
                }
              }
            });
          await common.showCustomMsg(
            "Updated",
            "Family Pin Updated Successfully",
            "success",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
          // navigation.navigate("ParentHome");
        }
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
      console.log(`Error: `, error.message);
    }
  };

  const getConnFamList = async (Token, UserID) => {
    try {
      var apiResponse = await coreService.getFamilyList(Token, UserID);
      const familyList = apiResponse.data;
      await common.setAsyncVal("FamilyConnections", familyList);
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const handleFamilySetUp = async () => {
    await setUpPin();
    onNext();
  };

  const handleLater = async () => {
    await setUpPin();
    // if(Strings.HomePageScreenName === "ParentHome"){
    //   Orientation.lockToLandscape();
    // }
    //navigation.navigate("HomeScreen");
    navigation.navigate(Strings.HomePageScreenName);
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.inner_container}
      enableOnAndroid={true}
      extraScrollHeight={100}
      enableResetScrollToCoords={false}
      keyboardOpeningTime={0}
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={
          !isLandscape
            ? !isTablet()
              ? styles.container
              : styles.container_tablet
            : !isTablet()
            ? styles.container_landscape
            : styles.container_landscape_tablet
        }
      >
        <View style={styles.box_container}>
          <Text style={styles.title}>{Strings.pinSetup.title}</Text>
          <Image source={owlGroup} style={styles.image} />
          <Text style={styles.subtitle}>{Strings.pinSetup.subtitle}</Text>
          <View style={styles.description_items}>
            {items.map((_i, indx) => (
              <View key={indx} style={styles.description_item}>
                <Image style={styles.badge} source={icons.check_mark_dark} />
                <Text style={styles.description_text}>{_i.toString()}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.subtitle2}>{Strings.pinSetup.subtitle2}</Text>
        </View>
        <View>
          <Text style={styles.input_title}>{Strings.pinSetup.label1}</Text>
          <TextInput
            style={[styles.input]}
            placeholder={Strings.pinSetup.placeholder1}
            value={pin}
            onChangeText={handleSetPin}
            maxLength={6}
            keyboardType="number-pad"
            placeholderTextColor={COLORS.placeholderText}
          />
          <Text style={styles.label2}>{Strings.pinSetup.label2}</Text>
          <TouchableOpacity
            style={[pin.length !== 6 ? styles.button : styles.active_button]}
            onPress={async () => await handleFamilySetUp()}
            activeOpacity={0.9}
          >
            <Text style={styles.buttonText}>
              {Strings.pinSetup.buttonText1}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[pin.length !== 6 ? styles.button : styles.active_button]}
            onPress={handleLater}
            activeOpacity={0.9}
          >
            <Text style={styles.buttonText}>
              {Strings.pinSetup.buttonText2}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};

const styles = StyleSheet.create({
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  container: {
    flexGrow: 1,
    paddingTop: 16,
    paddingRight: 16,
    paddingLeft: 16,
    paddingBottom: 16,
  },
  container_tablet: {
    flex: 1,
    paddingTop: 70,
    width: "70%",
    // alignItems: "center",
    alignSelf: "center",
  },
  container_landscape: {
    flexGrow: 1,
    paddingTop: 16,
    paddingRight: 16,
    paddingLeft: 16,
    width: "60%",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    flex: 1,
    paddingTop: 60,
    // alignItems: "center",
    width: "60%",
    alignSelf: "center",
  },
  box_container: {
    paddingTop: 16,
    paddingRight: 12,
    paddingBottom: 16,
    paddingLeft: 12,
    backgroundColor: COLORS.white,
    borderRadius: 20,
  },
  title: {
    textAlign: "center",
    fontSize: moderateScale(24),
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
  },
  image: {
    width: 86,
    height: 71,
    marginTop: 12,
    alignSelf: "center",
  },
  subtitle: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.text2,
    marginTop: 12,
    lineHeight: 24,
  },
  subtitle2: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.text2,
    marginTop: 12,
    lineHeight: 24,
  },
  description_items: {
    marginTop: 15,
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
    color: COLORS.text2,
    lineHeight: 20,
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  badge: {
    height: 14,
    width: 13.33,
    marginTop: 3,
  },
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginTop: 16,
    color: "rgba(26, 26, 29, 1)",
  },
  input: {
    height: 56,
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 16,
    marginTop: 5,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  label2: {
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.text2,
    marginTop: 6,
    marginBottom: 30,
  },
  button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgb(168, 208, 237)",
    borderRadius: 12,
    height: 56,
  
    alignItems: "center",

    marginBottom: 16,
  },
  active_button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 12,
    height: 56,
 
    alignItems: "center",

    marginBottom: 16,
  },
  buttonText: {
    color: "#ffffff",
    fontFamily: typography.fontFamilySecondary.semibold,
    fontSize: 16,
  },
});

const items = Strings.pinSetup.description;

export default PinSetup;
