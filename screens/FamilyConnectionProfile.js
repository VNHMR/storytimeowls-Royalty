import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  FiLogIn,
  Image,
  Button,
  Dimensions,
} from "react-native";
import coreService from "../services/coreService";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import LogoImg from "../assets/images/logo.png";
import HMRImg from "../assets/images/Logo_Small.png";
import styling from "../constants/styling";

const FamilyConnectionProfile = ({ route, navigation }) => {
  const { width } = Dimensions.get("window");
  const [familyData, setFamilyData] = React.useState({
    Name: "",
    Avatar: "",
  });

  // postFamilyData = async (familyData) => {
  //   try {
  //     console.log("Family Data", familyData);
  //     var response = await coreService.postFamilyData(familyData);
  //     console.clear();
  //     const token=response.data.token;
  //     console.log("Response", response.data);

  //     if (response.data.success === true) {
  //       console.log("Success--- ", response.data.message);
  //       navigation.navigate("ProfileManagement");
  //     }
  //   } catch (error) {
  //     if (error.response.status == 401 || error.response.status == 400) {
  //       console.log(error.response.data.error);
  //       alert(error.response.data.error);
  //     }
  //   }
  // };

  // function openCamera() {
  //   return (
  //     <RNCamera
  //       ref={(ref) => {
  //         React.camera = ref;
  //       }}
  //       captureAudio={false}
  //       style={{ flex: 1 }}
  //       type={RNCamera.Constants.Type.back}
  //       androidCameraPermissionOptions={{
  //         title: "Permission to use camera",
  //         message: "We need your permission to use your camera",
  //         buttonPositive: "Ok",
  //         buttonNegative: "Cancel",
  //       }}
  //     />
  //   );
  // }

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
          justifyContent: "flex-start",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={{ marginLeft: SIZES.padding }}
          onPress={() => navigation.goBack()}
        >
          <Image
            source={icons.back_arrow_icon}
            resizeMode="contain"
            style={{
              width: 37 * em,
              height: 37 * em,
             // tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity>
        <Text style={{ ...FONTS.h2, color: COLORS.white, marginLeft: 16 }}>
          Family Connection Profile
        </Text>
      </View>
    );
  }
  function renderFamilyName() {
    return (
      <View style={[styles.container_lable, { width: width }]}>
        <View style={{ margin: 8 }}>
          <View
            style={{
              height: 50,
              width: 50,
              radius: 1,
              alignSelf: "center",
              marginBottom: 16,
            }}
          >
            <TouchableOpacity
              style={{ margin: SIZES.padding, alignSelf: "center" }}
              onPress={() => openCamera()}
            >
              <Image
                source={icons.camera_icon}
                resizeMode="cover"
                style={{
                  width: 40,
                  height: 40,
                  borderColor: COLORS.white,
                  borderWidth: 2,
                  borderRadius: 75,
                  tintColor: COLORS.black,
                  backgroundColor: COLORS.white,
                }}
              />
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.textInput}
            maxLength={40}
            placeholder="Family Display Name"
            placeholderTextColor={COLORS.lightGray4}
            keyboardType="default"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, Name: value })
            }
          />
        </View>
      </View>
    );
  }

  function renderAvatar() {
    return (
      <View style={[styles.container_lable, { width: width }]}>
        <View style={{ margin: 8 }}>
          <Text style={styles.lable}>Family Profile Avatar :</Text>
        </View>
        <View style={{ margin: 8 }}>
          {/* <TouchableOpacity
       style={{ marginLeft: SIZES.padding }}
       onPress={() => openCamera()}
     >
         <Image
           source={icons.camera_icon}
           resizeMode="contain"
           style={{
             width: 20,
             height: 30,
             tintColor: COLORS.white,
           }}
         />
         </TouchableOpacity> */}

          <TextInput
            style={styles.textInput}
            maxLength={40}
            placeholder="Avatar"
            placeholderTextColor={COLORS.lightGray4}
            keyboardType="default"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, FamilyProfileAvatar: value })
            }
          />
        </View>
      </View>
    );
  }
  function renderProfile() {
    return (
      <View style={styling.container}>
        <View>
          <Text style={styles.text}>Family Display Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Name"
            placeholderTextColor={COLORS.lightGray4}
            maxLength={45}
            keyboardType="default"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, Name: value })
            }
          />

          <Text style={styles.text}>Profile Avatar</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Avatar"
            placeholderTextColor={COLORS.lightGray4}
            keyboardType="default"
            onChangeText={(value) =>
              setFamilyData({ ...familyData, Avatar: value })
            }
          />

          <TouchableOpacity
            style={styles.button}
            onPress={
              () => console.log("Family Connection added")
              // postFamilyData(familyData)
            }
          >
            <Text style={styles.text_btn}>Add Family Connection</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  function renderButton() {
    return (
      <View
        style={{
          justifyContent: "center",
          marginBottom: SIZES.padding2,
          alignSelf: "center",
          width: 220 * em,
        }}
      >
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            // validate(familyData);
          }}
        >
          <Text style={styles.text_btn}>Add Family Connection</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
        {renderTitle()}
      </View>

      <View style={[styles.container, { width: width }]}>
        {renderFamilyName()}
      </View>

      <View style={{ marginTop: 16 * hm, marginBottom: 8 * hm }}>
        {renderButton()}
      </View>
    </View>
  );
};

export default FamilyConnectionProfile;

const styles = StyleSheet.create({
  textInput: {
    height: 100 * hm,
    width: 220 * em,
    marginTop: 24 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 8 * em,
    alignSelf: "center",
    borderRadius: SIZES.radiusLow,
  },
  text: {
    marginTop: 20 * hm,
    fontFamily: "Roboto-regular",
    fontSize: 16, //SIZES.font,
    color: COLORS.white,
    textAlign: "left",
  },
  lable: {
    height: 100 * hm,
    width: 150 * em,
    marginTop: 8 * hm,
    color: COLORS.white,
    fontSize: 16,
    // backgroundColor: COLORS.white,
    textAlign: "left",
    justifyContent: "center",
    paddingTop: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radiusLow,
  },
  text_btn: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.white,
    textAlign: "center",
  },
  button: {
    height: 100 * hm,
    width: 220 * em,
    alignSelf: "center",
    justifyContent: "center",
    marginTop: 8 * hm,
    // marginStart:8 * em,
    backgroundColor: COLORS.royalBlue,
    borderRadius: SIZES.radius,
  },
  container: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  container_lable: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    // alignSelf:"center"
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
});
