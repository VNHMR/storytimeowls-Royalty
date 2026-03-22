import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Keyboard,
  Platform,
  PermissionsAndroid,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Button, Image } from "react-native-elements";
import { ScrollView, TextInput } from "react-native-gesture-handler";
import Ionicons from "react-native-vector-icons/Ionicons";
import { typography } from "../../constants/theme/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import coreService from "../../services/coreService";
import config from "../../config.json";
import common from "../../services/common";
import Strings from "../../services/strings";
import { isTablet } from "../../utils/responsive";
import Heading from "../../components/Heading";
import SelectListModalNew from "./components/SelectListModalNew";
import BottomSheet from "../../components/BottomSheet";
import AddFamilyDetailsBottomSheet from "../../components/AddFamilyDetailsBottomSheet";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import CustomIonicons from "../../components/CustomIonicons";
//import PhoneInput from "react-native-phone-number-input";

const EditFamilyProfile = ({ route }) => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const isFocused = useIsFocused();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [modalVisible, setModalVisible] = useState(false);
  const [currentlySelectedItem, setCurrentlySelectedItem] = useState([]);
  var [familyKeyValuePair, setFamilyKeyValuePair] = useState([]);
  var [fAdmin, setFAdmin] = useState("");
  const [familyDetails, setFamilyDetails] = useState([]);
  var [myFamilyData, setMyFamilyData] = useState(route.params);
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  var [allFamilyData, setAllFamilyData] = useState([]);
  var [connFamily, setConnFamily] = useState([]);
  var [hasReaders, setHasReaders] = useState(false);
  var [isOwnedSubs, setIsOwnedSubs] = useState(false);
  const [token, setToken] = useState();
  //const { FamilyReaders } = route.params;
  const { userItem } = route.params;
  const { AvatarID } = route.params;
  const { flag } = route.params;
  const { ParentScreen } = route.params;
  // const { width } = Dimensions.get("window");
  const [selectedValue, setSelectedValue] = useState([]);
  var [familyData, setFamilyData] = useState({
    FamilyID: "",
    FamilyName: "",
    FamilyAvatarID: "1",
    PIN: "",
    FamilyAdminID: "",
    FirstName: "",
    LastName: "",
    Mobile: "",
    Email: "",
  });
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({
    name: "",
    email: "",
  });
  const screenHeading = Strings.familyDetailsFlow.familyDetails.text5;
  var [mailData, setMailData] = useState({
    ReceiverName: "",
    ReceiverEmail: "",
  });
  const [isAvatarSheetVisible, setIsAvatarSheetVisible] = useState(false);
  const [avatarId, setAvatarId] = useState(AvatarID || null);
  const [isCustomImage, setIsCustomImage] = useState(false); // Track if image is from gallery/camera

  // Add phone input ref and state
  // const phoneInput = React.useRef(null);
  // const [phoneNumber, setPhoneNumber] = useState("");
  // const [countryCode, setCountryCode] = useState("");

  useEffect(() => {
    fetchData();
  }, [isFocused]);

  async function fetchData() {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const loggedUserData = await common.getAsyncVal("LoggedUserData");
    const allFamilyData = await common.getAsyncVal("FamilyDetails");
    const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
    var familyAdminData = await common.getAsyncVal("FamilyAdminData");

    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setAllFamilyData(allFamilyData);
    setConnFamily(connFamilyInfo);
    setMyFamilyData(familyAdminData);
    setToken(loggedUser.token);

    if (isFocused) {
      familyAdminData = await common.getAsyncVal("FamilyAdminData");
      const famSubs = await common.getAsyncVal("FamilySubscription");

      if (
        famSubs &&
        Number(famSubs.UserID) === Number(loggedUserData.UserID) &&
        famSubs.SubscriptionStatus == "Active" &&
        familyAdminData.SubscriptionStatus == "Active" // familyAdmin.SubscriptionStatus is for double check
      ) {
        isOwnedSubs = true;
        setIsOwnedSubs(true);
      } else {
        isOwnedSubs = false;
        setIsOwnedSubs(false);
      }
    }

    const familyDataCh = allFamilyData.filter(
      (allFamilyData) =>
        allFamilyData.MemberUserID !== loggedUserData.UserID &&
        allFamilyData.IsChildren == 0 &&
        allFamilyData.IsACTIVE == 1
    );
    setFamilyDetails(familyDataCh);

    // Reader count is required for authority change permission while using DELETE ACCOUNT.
    // FamilyReaders available, so sending here directly.
    //  if (familyDataCh && familyDataCh.length > 0) {

    //    hasReaders = true;
    //    setHasReaders(true);
    //    setupKeyValue(FamilyReaders);
    //  } else if (familyDataCh && familyDataCh.length > 0) {
    //    await loadFamilyReaders(
    //      familyDataCh,
    //      loggedUserData.FamilyID,
    //      loggedUser.token
    //    );
    //  }

    await loadFamilyReaders(
      familyDataCh,
      loggedUserData.FamilyID,
      loggedUser.token
    );
    console.log("FLAG---   ", flag);
    if (familyAdminData) {
      setFamilyData({
        FamilyID: familyAdminData.FamilyID,
        FamilyName: familyAdminData.FamilyName,
        FamilyAvatarID: familyAdminData.FamilyAvatarID,
        PIN: familyAdminData.PIN,
        FamilyAdminID: familyAdminData.FamilyAdminID,
        FirstName: familyAdminData.FirstName,
        LastName: familyAdminData.LastName,
        Mobile: familyAdminData.Mobile,
        Email: familyAdminData.Email,
      });
      if (!avatarId) setAvatarId(familyAdminData.FamilyAvatarID);
    }
  }

  function setNewFamilyAdmin(selectedItem) {
    console.log("--------------------- setNewFamilyAdmin- ", selectedItem);
    setFAdmin(selectedItem.Value3);
    (familyData.FamilyAdminID = selectedItem.Key),
      (familyData.FirstName = selectedItem.Value3),
      (familyData.Email = selectedItem.Value4);
  }

  const onBack = () => {
    navigation.goBack();
  };

  const goBack = async () => {
    if (ParentScreen) {
      //navigation.navigate("HomeScreen");
      const params = { mode: "ADD", ParentScreen: ParentScreen };
      navigation.navigate("AddEditChildProfile", params);
    } else {
      navigation.navigate("FamilyTreeProfiles");
    }
  };

  // Modal Methods
  function OnModalClosed() {
    console.log("OnModalClosed");
    setModalVisible(false);
  }

  async function loadFamilyReaders(familyDetails, userfamilyID, token) {
    try {
      const familyReaderIDs = familyDetails.map((item) => item.MemberUserID);
      await coreService
        .getFamilyReaderData(familyReaderIDs, userfamilyID, token)
        .then((readerdata) => {
          if (readerdata.data.length > 0) {
            hasReaders = true;
            setHasReaders(true);
            setupKeyValue(readerdata.data);
            console.log(
              "********************* FamilyReaders- ",
              readerdata.data[0]
            );
          } else {
            setHasReaders(false);
            console.log("-----No reader Data--------- ");
          }
        });
    } catch (error) {
      console.log(error);
    }
  }

  // For SelectListModal
  function setupKeyValue(obj) {
    console.log("obj- ", obj);
    var name = [];
    var id = [];
    var pic = [];
    var fullName = [];
    var email = [];

    id = obj.map(function (o) {
      var id = o.MemberUserID ? o.MemberUserID : o.UserID;
      return id;
    });
    name = obj.map(function (o) {
      return o.FullName;
    });
    pic = obj.map(function (o) {
      return o.AvatarID;
    });
    fullName = obj.map(function (o) {
      return o.FullName;
    });
    email = obj.map(function (o) {
      return o.Email;
    });
    const pair = id.map((id, index) => {
      return {
        Key: id,
        Value1: name[index],
        Value2: pic[index],
        Value3: fullName[index],
        Value4: email[index],
      };
    });
    //  console.log("PAIR- ", pair);
    setFamilyKeyValuePair(pair);
  }

  const getConnFamList = async (Token, UserID) => {
    try {
      var apiResponse = await coreService.getFamilyList(Token, UserID);
      const familyList = apiResponse.data;
      await common.setAsyncVal("FamilyConnections", familyList);
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const updateFamilyData = async (familyData) => {
    try {
      console.log("----------------------updateFamilyData - ", familyData);
      if (Object.keys(selectedValue).length > 0) {
        (familyData.FamilyID = selectedValue.FamilyID),
          (familyData.FamilyAdminID = selectedValue.MemberUserID),
          (familyData.FirstName = selectedValue.FullName),
          (familyData.Email = selectedValue.EMail);
      }
      var response = await coreService.updateFamily(logUser.token, familyData);
      if (response.data.success === true) {
        if (userData.UserID != familyData.FamilyAdminID) {
          await coreService
            .updateUserTypesData(
              logUser.token,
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
                var newAdminDetails = familyDetails.filter(
                  (x) => x.MemberUserID == familyData.FamilyAdminID
                );
                var respAdminDetails = await coreService.updateFamilyDetails(
                  logUser.token,
                  newAdminDetails[0],
                  1
                );
                await coreService.updateRequestAdmin(logUser.token, familyData);
                if (respAdminDetails.data.success === true) {
                  // await getFamily(token, familyData.FamilyID);
                  await getConnFamList(logUser.token, familyData.FamilyAdminID);
                }
              }
            });
        }
        // await getFamily(token, familyData.FamilyID);    // First API call on ParentHome Screen
        common.showCustomMsg(
          "Updated",
          "Family Updated Successfully",
          "success",
          3000
        );

        // GO BACK TO PARENT SCREEN
        await goBack();
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showCustomMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const CancelSubscription = () =>
    Alert.alert(
      "Cancel Subscription",
      "You must cancel your subscription first. Do you want to proceed?  ",
      [
        {
          text: "No",
          onPress: () => navigation.navigate("ProfileManagement"),
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => navigation.navigate("TokenDetails"),
          // navigation.navigate("Subscription")
        },
      ]
    );

  // const validateNameField = (name) => {
  //   let newErrors = { ...errors };
  //   if (!name) {
  //     newErrors.name = "Your Full name is required.";
  //   } else if (name.trim().split(" ").length < 2) {
  //     newErrors.name = "Please enter your full name.";
  //   } else if (name.length > 250) {
  //     newErrors.name = "Maximum length should be 250 characters.";
  //   } else {
  //     delete newErrors.name;
  //     //  setMailData({ ...mailData, ReceiverName: name });
  //   }
  //   setErrors(newErrors);
  //   setIsFormValid(Object.keys(errors).length === 0);
  // };

  // const validateEmailField = (email) => {
  //   let newErrors = { ...errors };
  //   if (!email) {
  //     newErrors.email = "Your email is required.";
  //   } else if (!/\S+@\S+\.\S+/.test(email)) {
  //     newErrors.email = "Email is invalid.";
  //   } else {
  //     delete newErrors.email;
  //     //  setMailData({ ...mailData, ReceiverEmail: email });
  //   }
  //   setErrors(newErrors);
  //   setIsFormValid(Object.keys(errors).length === 0);
  // };

  // const handleSetName = (name) => {
  //   console.log("### name", name);
  //   setName(name);
  //   setTouched((prev) => ({ ...prev, name: true }));
  //   validateNameField(name);
  // };
  // const handleSetEmail = (email) => {
  //   console.log("### email", email);
  //   setEmail(email);
  //   setTouched((prev) => ({ ...prev, email: true }));
  //   validateEmailField(email);
  // };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/; //   let name = /^[a-zA-Z ']{1,40}( [a-zA-Z ']{3,40})+$/;
    return name.test(value);
  };

  const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

  const validatePIN = (value) => {
    let pin = /^[0-9]\d{5}$/;
    console.log("PIN Valid   ", String(value).length);
    return pin.test(value);
  };

  const createAlertHandler = (type) => {
    switch (type) {
      case "error":
        common.showCustomMsg(
          "ERROR",
          Strings.invitation.alert.somethingWrong,
          "danger",
          3000
        );
        break;
      case "imageError":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.imageError,
          "warning",
          3000
        );
        break;
      case "emailErrorEmpty":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.emailEmpty,
          "warning",
          3000
        );
        break;
      case "emailError":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.invalidEmail,
          "warning",
          3000
        );
        break;
      case "emailExist":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.emailExist,
          "warning",
          3000
        );
        break;
      // case "nameError":
      //   common.showAlertMsg(
      //     "Warning",
      //     Strings.invitation.alert.nameError,
      //     "warning",
      //     3000
      //   );
      //   break;
      case "familyNameError":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.familyNameError,
          "warning",
          3000
        );
        break;
      case "familyNameErr":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.familyNameErr,
          "warning",
          3000
        );
        break;
      case "contactError":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.contactError,
          "warning",
          3000
        );
        break;
      case "PINError":
        common.showCustomMsg(
          "Warning",
          Strings.invitation.alert.pinError,
          "warning",
          3000
        );
        break;
    }
  };

  function validate(familyData) {
    if (!familyData.FamilyName) {
      createAlertHandler("familyNameError");
    } else if (!validateName(familyData.FamilyName)) {
      createAlertHandler("familyNameErr");
    } else if (!validatePIN(familyData.PIN)) {
      createAlertHandler("PINError");
    } else if (validatePIN(familyData.PIN.length < 6)) {
      createAlertHandler("PINError");
    } else if (!avatarId) {
      console.log("IMAGEPATH ERROR---  ", avatarId);
      createAlertHandler("imageError");
    } else {
      console.log("IMAGEPATH---  ", avatarId);
      familyData.FamilyAvatarID = avatarId;
      console.log("UPDATE- ", familyData);
      updateFamilyData(familyData);
    }
  }

  const saveImage = async (image) => {
    try {
      const apiResponse = await coreService.saveUserPhoto(token, image);
      if (apiResponse && apiResponse.data && apiResponse.data.uid) {
        return apiResponse.data.uid;
      }
      return null;
    } catch (e) {
      console.log("Error uploading image:", e);
      return null;
    }
  };

  const selectFromGallery = async () => {
    let hasStoragePermission = false;

    if (Platform.OS === "android") {
      // Use API level (Platform.Version) instead of OS version string for reliable detection
      if (Platform.Version < 33) {
        // Android 12L and below (API < 33) - need READ_EXTERNAL_STORAGE permission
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
          hasStoragePermission = true;
        }
      } else {
        // Android 13+ (API 33+) - no storage permission needed for media picker
        hasStoragePermission = true;
      }
    } else if (Platform.OS === "ios") {
      hasStoragePermission = true;
    }

    if (hasStoragePermission) {
      const options = { maxHeight: 600, maxWidth: 400 };
      return new Promise((resolve) => {
        launchImageLibrary(options, async (res) => {
          if (res && res.assets && res.assets[0]) {
            const uid = await saveImage(res.assets[0]);
            resolve(uid);
          } else {
            resolve(null);
          }
        });
      });
    } else {
      return null;
    }
  };

  const cameraLaunch = async () => {
    try {
      let hasCameraPermission = true;

      // ✅ Android permission handling
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: "Camera Permission",
            message: "This app needs access to your camera to take photos.",
            buttonPositive: "Allow",
            buttonNegative: "Deny",
          }
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            "Permission Required",
            "Camera permission is required to take photos."
          );
          return null;
        }
      }

      const options = {
        mediaType: "photo",
        cameraType: "back",
        quality: 1,
        maxWidth: 500,
        maxHeight: 500,
        saveToPhotos: false, // IMPORTANT: avoids storage permission
      };

      return await new Promise((resolve) => {
        launchCamera(options, async (response) => {
          // ❌ User cancelled
          if (response.didCancel) {
            console.log("Camera cancelled by user");
            resolve(null);
            return;
          }

          // ❌ Camera error
          if (response.errorCode) {
            console.error(
              "Camera error:",
              response.errorCode,
              response.errorMessage
            );

            Alert.alert(
              "Camera Error",
              response.errorMessage || "Failed to open camera."
            );

            resolve(null);
            return;
          }

          // ✅ Success
          if (response.assets?.length) {
            try {
              const uid = await saveImage(response.assets[0]);
              resolve(uid);
            } catch (err) {
              console.error("Image save failed:", err);
              resolve(null);
            }
          } else {
            resolve(null);
          }
        });
      });
    } catch (error) {
      console.error("Unexpected camera error:", error);
      return null;
    }
  };

  const handleSelectAvatar = (newAvatarId) => {
    if (newAvatarId) {
      setAvatarId(newAvatarId);
      route.params.AvatarID = newAvatarId;
      setIsCustomImage(false); // Preset avatar selected
    }
    setIsAvatarSheetVisible(false);
  };

  // Wrapper for gallery selection - sets custom image flag
  const handleGalleryImage = async () => {
    const uid = await selectFromGallery();
    if (uid) {
      setAvatarId(uid);
      route.params.AvatarID = uid;
      setIsCustomImage(true); // Custom image from gallery
    }
    setIsAvatarSheetVisible(false);
  };

  // Wrapper for camera capture - sets custom image flag
  const handleCameraImage = async () => {
    console.log("handling camera image");
    try {
      const uid = await cameraLaunch();
      if (uid) {
        setAvatarId(uid);
        route.params.AvatarID = uid;
        setIsCustomImage(true); // Custom image from camera
      }
      setIsAvatarSheetVisible(false);
    } catch (error) {
      console.log("Error in handleCameraImage: ", error);
    }
  };

  function renderAvatar() {
    var selectedImage;
    const currentAvatarId = avatarId || AvatarID;
    const hasAvatar = currentAvatarId && currentAvatarId != null;
    if (hasAvatar) {
      selectedImage = { uri: userImagePath + currentAvatarId };
    } else selectedImage = icons.user_icon;

    return (
      <View style={{ width: "100%", alignItems: "center" }}>
        <View style={styles.profileCard}>
          <TouchableOpacity
            style={{ alignSelf: "center" }}
            onPress={() => setIsAvatarSheetVisible(true)}
          >
            {currentAvatarId && currentAvatarId != null ? (
              <View style={styles.profileImageContainer}>
                <Image
                  source={{ uri: userImagePath + currentAvatarId }}
                  style={styles.profileImage}
                />
              </View>
            ) : (
              <View style={styles.addAvatarCircle}>
                <Image source={icons.add_avatar} style={styles.addAvatarIcon} />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={icons.signup_background}
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{
          transform: [{ scale: 1.5 }],
        }}
      >
        <SafeAreaView style={styles.safe_area}>
          <View style={styles.white_overlay} />
          <KeyboardAwareScrollView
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
            enableOnAndroid={true}
            extraScrollHeight={100}
            enableResetScrollToCoords={false}
            keyboardOpeningTime={0}
            // scrollEnabled={isLandscape}
            //   ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Heading heading={screenHeading} onBack={onBack} />
            <View style={styles.containerView}>
              <View>
                {renderAvatar()}
                {/* <TouchableOpacity 
            style={styles.contentContainer}
            onPress={() => setIsAvatarSheetVisible(true)}>
              <View style={styles.iconCircle}>
                 <Image style={styles.iconCircle} resizeMode="contain" 
                  source={
                      avatarId && avatarId != null
                       ? { uri: userImagePath + avatarId }
                       : icons.add_avatar
                    }
                 />                
              </View> 
            </TouchableOpacity> */}
                <Text style={styles.label}>Full name*</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors?.name?.length > 0 && styles.errorFocusedInput,
                    mailData.ReceiverName &&
                      !errors.name &&
                      styles.focusedInput,
                  ]}
                  placeholder={userData.FullName} // "Full name"
                  defaultValue={userData.FirstName}
                  placeholderTextColor={COLORS.black}
                  editable={false}
                  // onChangeText={(value) =>
                  //   setMailData({ ...mailData, ReceiverName: value })
                  // }
                />
                {errors?.name && (
                  <Text style={styles.error}>{errors.name}</Text>
                )}

                <Text style={styles.label}>Email address*</Text>
                <View style={styles.inputContainer}>
                  {/* Icon inside the input */}
                  <CustomIonicons
                    name="mail-outline"
                    size={20}
                    color={COLORS.newUI.grey}
                    style={styles.icon}
                  />

                  {/* Actual input */}
                  <TextInput
                    style={styles.textInputEmail}
                    defaultValue={myFamilyData.Email}
                    editable={false}
                    placeholder={userData.Email}
                    placeholderTextColor= {COLORS.black}
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
              
                  />
                </View>
                {errors?.name && (
                  <Text style={styles.error}>{errors.name}</Text>
                )}

                <Text style={styles.label}>Family display name*</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors?.email?.length > 0 && styles.errorFocusedInput,
                    mailData.ReceiverEmail &&
                      !errors.email &&
                      styles.focusedInput,
                  ]}
                  placeholder="Family name"
                  defaultValue={myFamilyData.FamilyName}
                  placeholderTextColor={COLORS.black}
                  onChangeText={(value) =>
                    setFamilyData({ ...familyData, FamilyName: value })
                  }
                />
                {errors.email && (
                  <Text style={styles.error}>{errors.email}</Text>
                )}

                <Text style={styles.label}>Phone number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Phone number"
                  defaultValue={myFamilyData.Mobile}
                  placeholderTextColor={COLORS.black}
                  disableFullscreenUI={true}
                  textContentType="telephoneNumber"
                  maxLength={10}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                  onChangeText={(text) => {
                    //setPhoneNumber(text);
                    setFamilyData({ ...familyData, Mobile: text });
                  }}
                />
                {/* <PhoneInput
              ref={phoneInput}
              defaultValue={phoneNumber}
              defaultCode="US"
              layout="first"               
              onChangeFormattedText={(text) => {
                setPhoneNumber(text);
                setFamilyData({ ...familyData, Mobile: text });
              }}
              onChangeCountry={(country) => {
                setCountryCode(country.cca2);
              }}
              withDarkTheme={false}
              withShadow={false}
              autoFocus={false}              
              placeholder="Phone number"
              containerStyle={styles.phoneInputContainer}
              textContainerStyle={styles.phoneInputTextContainer}
              textInputStyle={styles.phoneInputTextInput}
              codeTextStyle={styles.phoneInputCodeText}
              flagButtonStyle={styles.phoneInputFlagButton}
              flagStyle={styles.phoneInputFlagStyle}
              countryPickerProps={{
                withFilter: true,
                withFlag: true,
                withCallingCode: true,
                withEmoji: false,
                withCurrency: false,
                withModal: true,
                modalProps: {
                  animationType: "slide",
                  presentationStyle: "formSheet",
                  contentStyle: styles.countryModalContent,
                },
                filterProps: {
                  placeholder: "Search country...",
                  autoFocus: false,
                  style: styles.countrySearchInput,
                  placeholderTextColor: "#999",
                },
                listProps: {
                  showsVerticalScrollIndicator: false,
                  contentContainerStyle: styles.countryListContainer,
                },
                itemStyle: styles.countryItemStyle,
                flagStyle: styles.countryFlagStyle,
                countryNameStyle: styles.countryNameStyle,
                callingCodeStyle: styles.countryCallingCodeStyle,
              }}
              renderDropdownImage={
                <Ionicons name='chevron-down-outline' size={20} color="#666" style={styles.icon} />
                // <Image 
                //   source={icons.dropdown_icon} 
                //   style={styles.dropdownIcon}
                //   resizeMode="contain"
                // />
              }
              renderSeparator={() => (
                <View style={styles.countryCodeSeparator} />
              )}
            /> */}
                {errors?.name && (
                  <Text style={styles.error}>{errors.name}</Text>
                )}

                <Text style={styles.label}>Parental code*</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors?.name?.length > 0 && styles.errorFocusedInput,
                    mailData.ReceiverName &&
                      !errors.name &&
                      styles.focusedInput,
                  ]}
                  placeholder="Parental code"
                  defaultValue={myFamilyData.PIN}
                  placeholderTextColor={COLORS.black}
                  keyboardType="number-pad"
                  maxLength={6}
                  onChangeText={(value) =>
                    setFamilyData({ ...familyData, PIN: value })
                  }
                />
                {errors?.name && (
                  <Text style={styles.error}>{errors.name}</Text>
                )}
                {flag == "EDIT" && hasReaders ? (
                  <View>
                    <Text style={styles.label}>
                      Transfer Family Admin Rights
                    </Text>
                    <View
                      style={[
                        styles.input,
                        errors?.name?.length > 0 && styles.errorFocusedInput,
                        mailData.ReceiverName &&
                          !errors.name &&
                          styles.focusedInput,
                      ]}
                      placeholder="Family admin"
                      defaultValue={myFamilyData.FirstName}
                      onChangeText={(value) => {
                        setMailData({ ...mailData, ReceiverName: value });
                        setFamilyData({ ...familyData, FirstName: value });
                      }}
                    >
                      <View style={styles.inputDD}>
                        <TouchableOpacity
                          onPress={() => {
                            setModalVisible(true);
                            //  isOwnedSubs ? CancelSubscription() : setModalVisible(true);
                          }}
                        >
                          {!fAdmin ? (
                            <Text style={styles.inputDDText}>
                              {myFamilyData.FirstName}
                            </Text>
                          ) : (
                            <Text style={styles.inputDDText}>{fAdmin}</Text>
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.icon2}
                          onPress={() => {
                            setModalVisible(true);
                            //  isOwnedSubs ? CancelSubscription() : setModalVisible(true);
                          }}
                        >
                          <Ionicons
                            name="chevron-down-outline"
                            size={20}
                            color="#666"
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                    {errors?.name && (
                      <Text style={styles.error}>{errors.name}</Text>
                    )}
                  </View>
                ) : null}
              </View>
              <TouchableOpacity
                style={styles.btn}
                activeOpacity={0.9}
                onPress={() => {
                  Keyboard.dismiss();
                  console.log("###FAMILY DATA--- ", familyData);
                  validate(familyData);
                }}
              >
                <Text style={styles.buttonText}>Save details</Text>
              </TouchableOpacity>

              <SelectListModalNew
                ModalClosed={OnModalClosed}
                isVisible={modalVisible}
                item={familyKeyValuePair}
                OnSelectionChanged={setNewFamilyAdmin}
                currentlySelectedItem={currentlySelectedItem}
              />
              <BottomSheet
                isVisible={isAvatarSheetVisible}
                onClose={() => setIsAvatarSheetVisible(false)}
              >
                <AddFamilyDetailsBottomSheet
                  onSelectAvatar={handleSelectAvatar}
                  onGalleryImage={handleGalleryImage}
                  onCameraImage={handleCameraImage}
                  sheetTitle={"Add Family Image"}
                  editingAvatar={null}
                />
              </BottomSheet>
            </View>
          </KeyboardAwareScrollView>
        </SafeAreaView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default EditFamilyProfile;

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.white_overlay,
    zIndex: 0,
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
    paddingLeft: 16,
    paddingRight: 16,
  },
  landscape_container: {
    flexGrow: 1,
    width: "60%",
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
    width: "60%",
    gap: 15,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    alignSelf: "center",
  },
  inner_container_landscape_tablet: {
    width: "50%",
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingTop: 16,
    flexGrow: 1,
    justifyContent: "space-between",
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
    fontFamily: typography.fontFamily.bold,
    color: COLORS.white,
    marginTop: 24,
    textAlign: "center",
  },
  text2: {
    fontSize: 32,
    fontWeight: "700",
    color: COLORS.white,
  },
  text3: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.white,
    marginTop: 10,
    textAlign: "center",
    lineHeight: 24,
  },
  profileCard: {
    // backgroundColor: COLORS.newUI.white,
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    // marginBottom: 20,
  },
  profileImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: "hidden",
    alignSelf: "center",
  },
  profileImage: {
    width: 80,
    height: 80,
    // width: "100%",
    // height: "100%",
    resizeMode: "cover",
  },
  addAvatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 99,
    backgroundColor: COLORS.newUI.white,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  addAvatarIcon: {
    width: 24,
    height: 24,
    padding: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    resizeMode: "contain",
  },
  icon: {
    height: 48,
    width: 48,
  },
  label: {
    fontSize: 14,
    color: "#555",
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginTop: 10,
    color: COLORS.black,
  },
  input: {
    height: 56,
    backgroundColor: COLORS.newUI.white,
    marginBottom: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    borderRadius: 10,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.black,
  },
  inputDDText: {
    color: COLORS.black,
    height: 56,
    width: isTablet() ? 450 : 250,
    marginBottom: 8,
    marginTop: 8,
    borderRadius: 12,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  inputDD: {
    flexDirection: "row",
    color: COLORS.black,
    height: 56,
    //  backgroundColor: COLORS.newUI.white,
    marginBottom: 8,
    marginTop: 8,
    //  paddingLeft: -16,
    borderRadius: 12,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  errorFocusedInput: {
    borderWidth: 1,
    borderColor: COLORS.errorInputBorderColor,
  },
  focusedInput: {
    borderWidth: 1,
    borderColor: COLORS.activeInputBorderColor,
  },
  error: {
    color: "red",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  btn: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 24,
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    borderRadius: 10,
  },
  buttonText: {
    color: COLORS.newUI.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    borderRadius: 10,
    backgroundColor: COLORS.newUI.white,
    paddingHorizontal: 10,
    height: 55,
    marginBottom: 6,
    color: COLORS.black,
  },
  icon: {
    marginRight: 8,
  },
  icon2: {
    alignSelf: "flex-end",
    marginBottom: 28,
    marginLeft: isTablet() ? 100 : 20,
  },
  textInputEmail: {
    flex: 1,
    fontSize: 16,
    color: COLORS.black,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    // backgroundColor: '#fff',
    alignItems: "center",
    justifyContent: "center",
    // marginBottom: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    shadowColor: "#A0A0A0",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    // elevation: 5,
  },
  contentContainer: {
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  containerView: {
    marginVertical: 24,
    paddingHorizontal: 8,
    flex: 1,
    // ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.newUI.blue_background,
    borderRadius: 12,

    zIndex: 0,
    Blur: 20,
  },
  // Phone Number  Dropdown
  phoneInputContainer: {
    width: "100%",
    height: 56,
    backgroundColor: COLORS.newUI.white,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.newUI.borderColor,
    overflow: "hidden",
  },
  phoneInputTextContainer: {
    backgroundColor: "transparent",
    borderWidth: 0,
    paddingLeft: 0,
    paddingRight: 16,
    flex: 1,
  },
  phoneInputTextInput: {
    fontSize: 16,
    color: "#333",
    fontFamily: typography.fontFamilySecondary.regular,
    height: 56,
    paddingVertical: 0,
  },
  phoneInputCodeText: {
    fontSize: 16,
    color: "#666",
    fontFamily: typography.fontFamilySecondary.regular,
    marginLeft: 8,
    marginRight: 8,
  },
  phoneInputFlagButton: {
    width: 80,
    height: 56,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: COLORS.newUI.borderColor,
    flexDirection: "row",
    position: "relative",
  },
  phoneInputFlagStyle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
    overflow: "hidden",
  },
  dropdownIcon: {
    width: 16,
    height: 16,
    marginLeft: 8,
    tintColor: "#666",
  },
  // Country picker dropdown styles
  countryListContainer: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  countryItemStyle: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 99,
  },
  countryFlagStyle: {
    width: 28,
    height: 28,
    borderRadius: 99,
    marginRight: 16,
    overflow: "hidden",
  },
  countryNameStyle: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: "#333",
    flex: 1,
    marginRight: 8,
  },
  countryCallingCodeStyle: {
    fontSize: 15,
    fontFamily: typography.fontFamilySecondary.medium,
    color: "#666",
    textAlign: "right",
    minWidth: 50,
  },
  countryModalContent: {
    backgroundColor: COLORS.newUI.white,
    marginTop: 100,
    marginHorizontal: 16,
    borderRadius: 16,
    maxHeight: "60%",
    width: "50%",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  countryCodeSeparator: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.newUI.borderColor,
    marginHorizontal: 12,
    alignSelf: "center",
  },
  countrySearchInput: {
    height: 48,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e9ecef",
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    marginHorizontal: 20,
    marginVertical: 16,
  },
});
