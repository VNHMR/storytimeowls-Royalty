import React from "react";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  FlatList,
  PermissionsAndroid,
  Platform,
  Alert,
  Linking
} from "react-native";
import { BackHandler } from "react-native";
import coreService from "../services/coreService";
import common from "../services/common";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H, RW, RH, PR } from "../constants/uivar";
import Searchbar from "../components/Searchbar";
import config from "../config.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  launchCamera,
  launchImageLibrary,
  ImagePicker,
} from "react-native-image-picker";
import {check, request, PERMISSIONS, RESULTS, checkMultiple, requestMultiple,} from 'react-native-permissions';
const OsVer = Platform.constants["Release"];

const AvatarImageUpload = ({ route }) => {
  const { flag } = route.params;
  const { screenName } = route.params;
  const { currAvatar } = route.params;
  const { childItem } = route.params;
  const navigation = useNavigation();
  const [allAvatars, setAllAvatars] = useState();
  var [myFamilyData, setMyFamilyData] = useState();
  const [token, setToken] = useState();
  var [userData, setUserData] = useState([]);
  var [resourcePath, setResourcePath] = useState();
  const [selectedAvatar, setSelectedAvatar] = useState(currAvatar);
  const [showAvatarList, setShowAvatarList] = useState(false);
  //const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  useEffect(() => {
    async function fetchData() {
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setToken(loggedUser.token);
      setUserData(loggedUserData);

      var familyAdminData = await common.getAsyncVal("FamilyAdminData");
      myFamilyData = familyAdminData;
      setMyFamilyData(familyAdminData);

      await coreService.getAllAvatars().then((res) => {
        setAllAvatars(res);
      });

      // To Prevent go back
      // BackHandler.addEventListener('hardwareBackPress', () => true);
      // navigation.goBack(null);
    }
    fetchData();
  }, []);

  function navigateBack(screenName, AvatarID) {
    switch (screenName) {
      case "FamilyProfile":
        navigation.navigate("FamilyProfile", {
          flag: flag,
          userItem: flag == "EDIT" ? myFamilyData : userData,
          AvatarID: AvatarID,
        });
        break;

      case "ChildrenProfile":
        navigation.navigate("ChildrenProfile", {
          childItem: childItem,
          AvatarID: AvatarID,
        });
        break;

      case "UserProfile":
        navigation.navigate("Settings", { AvatarID: AvatarID });
        break;

      case "EditFamilyProfile":
        navigation.navigate("EditFamilyProfile", { AvatarID: AvatarID });
        break;
      default:
        return null;
        break;
    }
  }

  function openAvatarList() {
    const renderItem = ({ item, index }) => {
      // var avatarPath =
      //   Platform.select({ ios: "", android: "file://" }) +
      //   RNBackgroundDownloader.directories.documents +
      //   "/" +
      //   "user-photos/" +
      //   item.AvatarID +
      //   "/" + item.AvatarName+
      //   ".jpg";

      return (
        <View
          style={{
            marginLeft: 2, // backgroundColor:COLORS.primary
          }}
        >
          <TouchableOpacity
            // style={{
            //   paddingRight: SIZES.padding,
            // }}
            onPress={() => {
              setSelectedAvatar(item.AvatarID);
              console.log("screenName- ", screenName);
              navigateBack(screenName, item.AvatarID);
            }}
          >
            <Image
              source={{
                uri: userImagePath + item.AvatarID,
              }}
              resizeMode="cover"
              style={{
                marginHorizontal: 8 * em,
                width: 100 * em,
                height: 100 * em,
                borderRadius: 20,
              }}
            />
          </TouchableOpacity>
        </View>
      );
    };

    return (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, marginTop: SIZES.padding }}>
          <FlatList
            removeClippedSubviews={true}
            data={allAvatars}
            renderItem={renderItem}
            keyExtractor={(item) => `${item.ID}`}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </View>
    );
  }

  const selectFromGallery = async () => {
    var hasStoragePermission = false;
    if (Platform.OS === "android" && OsVer <= 12) {
      const grantedstorage = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        {
          title: "App Gallery Permission",
          message: "App needs access to your gallery ",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );
      if (grantedstorage === PermissionsAndroid.RESULTS.GRANTED) {
        console.log("Gallery permission given");
        hasStoragePermission = true;
      }
    } else if (
      Platform.OS === "android" &&
      OsVer >= 13 &&
      Platform.Version >= 33
    ) {
      hasStoragePermission = true;
    } else if (Platform.OS === "ios") {
      hasStoragePermission = await checkAndRequestPhotoLibraryPermissions();
    }

    if (hasStoragePermission) {
      var options = {
        title: "Select Image",
        customButtons: [
          {
            name: "customOptionKey",
            title: "Choose file from Custom Option",
          },
        ],
        storageOptions: {
          skipBackup: true,
          path: "images",
        },
        maxHeight: 600,
        maxWidth: 400,
      };

      launchImageLibrary(options, (res) => {
        console.log("Response = ", res);
        if (res.didCancel) {
          console.log("User cancelled image picker");
        } else if (res.error) {
          console.log("ImagePicker Error: ", res.error);
        } else if (res.customButton) {
          console.log("User tapped custom button: ", res.customButton);
          //alert(res.customButton);
        } else {
          setResourcePath(res.assets[0]);
          saveImage(res.assets[0]);
        }
      });
    } else {
      console.log("Storage permission denied");
    }
  };

  const cameraLaunch = async () => {
    var hasCameraPermission = false;
    if (Platform.OS === "android" && OsVer <= 12) {
      const grantedcamera = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: "App Camera Permission",
          message: "App needs access to your camera ",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );

      const grantedstorage = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: "App Storage Permission",
          message: "App needs access to your storage ",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );

      if (
        grantedcamera === PermissionsAndroid.RESULTS.GRANTED &&
        grantedstorage === PermissionsAndroid.RESULTS.GRANTED
      ) {
        console.log("Camera & storage permission given");
        //setHasCameraPermission(true);
        hasCameraPermission = true;
      }
    } else if (
      Platform.OS === "android" &&
      OsVer >= 13 &&
      Platform.Version >= 33
    ) {
      const grantedcamera = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: "App Camera Permission",
          message: "App needs access to your camera ",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );
      if (
        grantedcamera === PermissionsAndroid.RESULTS.GRANTED
        // && grantedstorage === PermissionsAndroid.RESULTS.GRANTED            // Not required storage for Android 13+
      ) {
        console.log("Only Camera permission Needed and given");
        //setHasCameraPermission(true);
        hasCameraPermission = true;
      }
    } else if (Platform.OS === "ios") {
      //console.log("Inside Platform.OS ", Platform.OS)
      //setHasCameraPermission(true);
      //hasCameraPermission = true;
      //hasCameraPermission = await cameraLaunchNew();
      hasCameraPermission = await checkAndRequestCameraPermissions();
      //checkAndRequestCameraPermissions();
      //The permission prompt is taken care by react native picker lib itself
      // const { status } = await RNCamera.requestPermissions();
      // if (status === 'AUTHORIZED') {
      //   setHasCameraPermission(true);
      // } else {
      //   Alert.alert('Camera Permission', 'Camera permission is required to use this feature.');
      // }
    }
    if (hasCameraPermission) {
      const options = {
        quality: 1,
        maxWidth: 500,
        maxHeight: 500,
        allowsEditing: false,
        storageOptions: { skipBackup: true },
      };

      launchCamera(options, (res) => {
        // console.log("Response = ", res);
        if (res.didCancel) {
          console.log("User cancelled image picker");
        } else if (res.error) {
          console.log("ImagePicker Error: ", res.error);
        } else if (res.customButton) {
          console.log("User tapped custom button: ", res.customButton);
          //Alert.alert(res.customButton);
        } else {
          // console.log("response", JSON.stringify(res));
          setResourcePath(res.assets[0]);
          saveImage(res.assets[0]);
        }
      });
    } else {
      console.log("Camera permission denied");
    }
  };

  const handlePermission = async (permission, permissionText) => {
    try {
      let status = await check(permission);
      console.log('Camera permission checkL', status);
      if (status === RESULTS.DENIED) {
        // Permission is denied but not blocked, request it
        status = await request(permission);
        console.log('Camera permission request', status);
      }
  
      switch (status) {
        case RESULTS.GRANTED:
          console.log(permissionText + ' Permission granted');
          return true;
  
        case RESULTS.DENIED:
          // Permission denied, inform the user
          Alert.alert(
            permissionText + ' Permission Denied',
            'This app needs access to proceed. Please grant the permission.',
            [{ text: 'OK' }]
          );
          return false;
  
        case RESULTS.BLOCKED:
          // Permission blocked, inform the user and open settings
          Alert.alert(
            permissionText + ' Permission Blocked',
            'This app needs access to proceed. Please go to settings and grant the permission.',
            [
              { text: 'OK' },
              { text: 'Settings', onPress: () => Linking.openSettings() }
            ]
          );
          return false;
  
        case RESULTS.UNAVAILABLE:
          // Permission not available on this device
          Alert.alert(
            permissionText + ' Permission Unavailable',
            'This permission is not available on this device.',
            [{ text: 'OK' }]
          );
          return false;
  
        case RESULTS.LIMITED:
          // Permission granted with limitations (iOS only)
          // Alert.alert(
          //   permissionText + ' Permission Limited',
          //   'Permission granted but with limitations. Please adjust your settings.',
          //   [{ text: 'OK' }]
          // );
          return true;
  
        default:
          console.log('Unknown permission status:', status);
          return false;
      }
    } catch (error) {
      Alert.alert(
        permissionText + ' Permission Error',
        'Error checking/requesting permission. Please adjust your device settings or try later.',
        [{ text: 'OK' }]
      );
      console.error('Error checking/requesting permission:', error);
      return false;
    }
  };

  const checkAndRequestCameraPermissions = async () => {
    const permission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;
  
    const hasPermission = await handlePermission(permission, "Camera");
  
    if (hasPermission) {
      // Launch camera or proceed as needed
      console.log('Camera permission is granted');
      return true;
    } else {
      console.log('Camera permission is not granted or unavailable');
      return false
    }
  };

  const checkAndRequestPhotoLibraryPermissions = async () => {
    const permission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.PHOTO_LIBRARY
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
  
    const hasPermission = await handlePermission(permission, "Photo Library");
  
    if (hasPermission) {
      // Launch camera or proceed as needed
      console.log('Photo Library permission is granted');
      return true;
    } else {
      console.log('Photo Library permission is not granted or unavailable');
      return false
    }
  };

  const checkAndRequestCameraPermissionsOld = async () => {
    let cameraPermission;
    let storagePermission;
  
    if (Platform.OS === 'ios') {
      cameraPermission = PERMISSIONS.IOS.CAMERA;
      //storagePermission = PERMISSIONS.IOS.PHOTO_LIBRARY;
    } 
    else {
      cameraPermission = PERMISSIONS.ANDROID.CAMERA;
      //storagePermission = PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
    }
  
    try {
      const cameraStatus = await check(cameraPermission);
      //const storageStatus = await check(storagePermission);
      //console.log("Camera and Storage Status :", cameraStatus, storageStatus);
      if (cameraStatus !== RESULTS.GRANTED) {
        const cameraRequestResult = await request(cameraPermission);
        console.log("Request Camera Status :", cameraRequestResult);
        if (cameraRequestResult !== RESULTS.GRANTED) {
          Alert.alert('Permission required', 'Camera permission is needed to take pictures.');
          return false;
        }
      }
  
      if (storageStatus !== RESULTS.GRANTED) {
        const storageRequestResult = await request(storagePermission);
        if (storageRequestResult !== RESULTS.GRANTED) {
          Alert.alert('Permission required', 'Storage permission is needed to save pictures.');
          return false;
        }
      }
  
      return true; // All permissions granted
    } catch (error) {
      console.error('Permission check failed: ', error);
      return false;
    }
  };
  async function saveImage(image) {
    var apiResponse = await coreService.saveUserPhoto(token, image);
    let ImagePath = apiResponse.data.uid;
    setSelectedAvatar(ImagePath);

    console.log("IMAGEPATH---  ", ImagePath);
    navigateBack(screenName, ImagePath);
  }

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          // marginTop:32*hm,
          paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
          justifyContent: "flex-start",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={{ marginLeft: SIZES.padding }}
          onPress={() => {
            navigateBack(screenName, currAvatar);
          }}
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
          Select Profile Image
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 50 }}>{renderTitle()}</View>
      <ScrollView style={{ marginTop: SIZES.body1 }}>
        {/* <AvatarList avatarList={allAvatars} /> */}
        {showAvatarList ? <View>{openAvatarList()}</View> : null}
        <View
          style={[
            styles.containerRow,
            { marginVertical: 100 * hm, alignItems: "center" },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: "pink",
                marginRight: 12 * em,
                marginLeft: 150 * em,
              },
            ]}
            onPress={() => {
              setShowAvatarList(true);
            }}
          >
            <Text style={[styles.text]}>Avatar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              { backgroundColor: "aqua", marginHorizontal: 12 * em },
            ]}
            onPress={() => {
              selectFromGallery();
              setShowAvatarList(false);
            }}
          >
            <Text style={styles.text}>Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              { backgroundColor: "yellow", marginHorizontal: 12 * em },
            ]}
            onPress={() => cameraLaunch()}
          >
            <Text style={styles.text}>Camera</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default AvatarImageUpload;

const styles = StyleSheet.create({
  arrow: {
    width: 40 * em,
    height: 60 * hm,
    marginLeft: 16 * em,
    marginTop: 30 * hm,
    tintColor: COLORS.white,
  },
  button: {
    height: 90 * hm,
    marginTop: 20 * hm,
    color: COLORS.black,
    // backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    width: 120 * em,
    borderRadius: SIZES.radiusLow,
    alignSelf: "center",
  },
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.darkBlue,
    textAlign: "center",
    fontWeight: "bold",
  },
  containerRow: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    // width: W,
    // height: H,
    // margin: 0 * em,
    // left: 0 * em,
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 500 * hm,
  },
});
