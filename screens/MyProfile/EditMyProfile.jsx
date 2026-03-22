import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ImageBackground,
  useWindowDimensions,
  Platform,
  PermissionsAndroid,
  Keyboard,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { COLORS, icons } from "../../constants";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import Ionicons from "react-native-vector-icons/Ionicons";
import common from "../../services/common";
import coreService from "../../services/coreService";
import config from "../../config.json";
import Heading from "../../components/Heading";
import BottomSheet from "../../components/BottomSheet";
import AddFamilyDetailsBottomSheet from "../../components/AddFamilyDetailsBottomSheet";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const EditMyProfile = ({ route }) => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  const { userData } = route.params;
  console.log("userData", userData);
  console.log("userData.UserAge", userData?.UserAge);
  const [token, setToken] = useState();
  const [isAvatarSheetVisible, setIsAvatarSheetVisible] = useState(false);
  const [avatarId, setAvatarId] = useState(userData?.AvatarID || null);

  // Form states
  const [fullName, setFullName] = useState(userData?.FullName || "");
  const [email, setEmail] = useState(userData?.Email || "");
  const [phoneNumber, setPhoneNumber] = useState(userData?.Mobile || "");
  const [age, setAge] = useState(
    userData?.UserAge ? userData.UserAge.toString() : ""
  );
  const [nickName, setNickName] = useState("");

  // Error states
  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    age: "",
  });

  // Family data for Nick Name updates
  const [familyDetails, setFamilyDetails] = useState([]);
  const [familyDetailsIDs, setFamilyDetailsIDs] = useState([]);

  // Keyboard state
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Loading state to prevent double-submit
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchToken();
    fetchFamilyData();
  }, []);

  // Keyboard listeners
  useEffect(() => {
    const showListener = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true)
    );
    const hideListener = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false)
    );

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  useEffect(() => {
    if (userData?.UserAge) {
      setAge(userData.UserAge.toString());
    }
  }, [userData]);

  // Initialize Nick Name from familyDetails (like UserProfile.js)
  useEffect(() => {
    if (familyDetails && familyDetails.NickName) {
      setNickName(
        familyDetails.NickName !== "null" && familyDetails.NickName !== null
          ? familyDetails.NickName
          : ""
      );
    }
  }, [familyDetails]);

  // Real-time age validation error display
  useEffect(() => {
    // Set age error for real-time validation
    if (age && age.trim() && !validateAge(age.trim())) {
      setErrors((prev) => ({
        ...prev,
        age: "Please enter a valid age (1-120 years)",
      }));
    } else {
      setErrors((prev) => ({ ...prev, age: "" }));
    }
  }, [age]);

  const fetchToken = async () => {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      setToken(loggedUser.token);
    } catch (error) {
      console.log("Error fetching token:", error);
    }
  };

  const fetchFamilyData = async () => {
    try {
      const allFamilyData = await common.getAsyncVal("FamilyDetails");
      if (allFamilyData && Array.isArray(allFamilyData)) {
        const familyDataCh = allFamilyData.filter(
          (allFamilyData) => allFamilyData.MemberUserID == userData.UserID
        );
        setFamilyDetails(familyDataCh[0] || {});

        const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
        if (connFamilyInfo && Array.isArray(connFamilyInfo)) {
          const familyDetailsID = connFamilyInfo.map(
            ({ FamilyDetailsID }) => FamilyDetailsID
          );
          console.log("familyDetailsID", familyDetailsID);
          setFamilyDetailsIDs(familyDetailsID);
        }
      }
    } catch (error) {
      console.log("Error fetching family data:", error);
      // Set empty defaults to prevent crashes
      setFamilyDetails({});
      setFamilyDetailsIDs([]);
    }
  };

  const getUserPhoto = () => {
    if (avatarId && avatarId != 1 && avatarId != null) {
      const pic = userImagePath + avatarId;
      return { uri: pic };
    } else {
      return icons.user_icon || require("../../assets/icons/user_icon.png");
    }
  };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/;
    return name.test(value);
  };

  const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

  // Phone validation disabled
  // const validatePhone = (value) => {
  //   let phone = /^[0-9]{10}$/;
  //   return phone.test(value);
  // };

  const validateAge = (value) => {
    if (!value || !value.trim()) return true; // Allow empty values
    const ageNum = parseInt(value);
    return !isNaN(ageNum) && ageNum >= 1 && ageNum <= 120;
  };

  const createAlertHandler = (type) => {
    switch (type) {
      case "nameError":
        common.showAlertMsg(
          "Warning",
          "Please enter a valid full name (3-40 characters).",
          "warning",
          3000
        );
        break;
      case "emailError":
        common.showAlertMsg(
          "Warning",
          "Please enter a valid email address.",
          "warning",
          3000
        );
        break;
      // Phone validation disabled
      // case "phoneError":
      //   common.showAlertMsg(
      //     "Warning",
      //     "Please enter a valid 10-digit phone number.",
      //     "warning",
      //     3000
      //   );
      //   break;
      case "ageError":
        common.showAlertMsg(
          "Warning",
          "Please enter a valid age (1-120 years).",
          "warning",
          3000
        );
        break;
      case "imageError":
        common.showAlertMsg(
          "Warning",
          "Please select a profile image.",
          "warning",
          3000
        );
        break;
      case "success":
        common.showAlertMsg(
          "Success",
          "Profile updated successfully!",
          "success",
          3000
        );
        break;
      case "error":
        common.showAlertMsg(
          "Error",
          "Something went wrong. Please try again.",
          "warning",
          3000
        );
        break;
    }
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      if (!Token || !FamilyID) {
        console.log("Missing token or FamilyID for getFamilyDetails");
        return;
      }

      var apiResponse = await coreService.getFamilyDetails(Token, FamilyID);
      if (apiResponse && apiResponse.data) {
        await common.setAsyncVal("CompleteFamilyDetail", apiResponse.data);
        const familyDetails = apiResponse.data.filter(
          (obj) => obj.IsACTIVE == 1
        );
        await common.setAsyncVal("FamilyDetails", familyDetails);
      }
    } catch (err) {
      console.log("ERROR in getFamilyDetails:", err);
      // Don't call callWriteLog if it might cause issues
      // common.callWriteLog(err, "EditMyProfile - FamilyDetails");
    }
  };

  const updateConnFamiliesData = async (userData) => {
    try {
      const famData = {
        // FOR API
        MemberUserID: userData.UserID,
        FamilyDetailsID: familyDetailsIDs,
        NickName: nickName,
        AvatarID: userData.AvatarID,
        EMail: userData.Email,
        // FOR FAMILY DETAILS UPDATION
        FullName: familyDetails.FullName,
        FamilyID: familyDetails.FamilyID,
        isAdmin: familyDetails.IsAdmin,
        isReader: familyDetails.IsReader,
        isChildren: familyDetails.IsChildren,
        IsActive: familyDetails.IsACTIVE,
      };

      const response = await coreService.updateUserConnFamiliesData(
        token,
        famData
      );

      if (response?.status !== 200) {
        createAlertHandler("error");
        return;
      }
      // Refresh family details from server (like UserProfile.js)
      await getFamilyDetails(token, userData.FamilyID);
      common.showAlertMsg(
        "Success",
        "Profile updated successfully!",
        "success",
        3000
      );
      navigation.goBack();
    } catch (error) {
      console.log("Error updating family data:", error);
      createAlertHandler("error");
    }
  };

  const saveProfile = async () => {
    try {
      // Validate token is available
      if (!token) {
        console.log("Token not available yet");
        createAlertHandler("error");
        return;
      }

      // Send complete user object like UserProfile.js does
      const updatedUserData = {
        UserID: userData.UserID,
        Email: email.trim(),
        FullName: fullName.trim(),
        FamilyID: userData.FamilyID,
        DOB: userData.DOB,
        Mobile: phoneNumber.trim(),
        UserAge: age && age.trim() ? age.trim() : null, // Send null if empty
        AvatarID: avatarId,
        UserSubscriptionID: userData.UserSubscriptionID,
        UserTypeID: userData.UserTypeID,
        isActive: userData.isActive,
        isReader: userData.isReader,
        isChildren: userData.isChildren,
        VerificationCode: userData.VerificationCode,
        isVerified: userData.isVerified,
      };

      const response = await coreService.updateUser(updatedUserData, token);

      // Add null checks for response
      if (response && response.data && response.data.success) {
        // Update local storage
        await common.setAsyncVal("LoggedUserData", response.data.user);
        // Update family data with Nick Name
        if (familyDetailsIDs.length > 0) {
          await updateConnFamiliesData(response.data.user);
        } else {
          await getFamilyDetails(token, userData.FamilyID);
          common.showAlertMsg(
            "Success",
            "Profile updated successfully!",
            "success",
            3000
          );
          navigation.goBack();
        }
      } else {
        createAlertHandler("error");
      }
    } catch (error) {
      console.log("Error updating profile:", error);
      createAlertHandler("error");
    }
  };

  const validate = async () => {
    if (!fullName.trim()) {
      createAlertHandler("nameError");
    } else if (!validateName(fullName.trim())) {
      createAlertHandler("nameError");
    } else if (!email.trim()) {
      createAlertHandler("emailError");
    } else if (!validateEmail(email.trim())) {
      createAlertHandler("emailError");
    } else if (age && age.trim() && !validateAge(age.trim())) {
      createAlertHandler("ageError");
    } else if (!avatarId || avatarId === null) {
      createAlertHandler("imageError");
    } else {
      await saveProfile();
    }
  };

  const handleSave = async () => {
    // Prevent double-submit
    Keyboard.dismiss();
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      await validate();
    } finally {
      setIsSaving(false);
    }
  };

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

  const OsVer = Platform.constants && Platform.constants["Release"];

  const selectFromGallery = async () => {
    let hasStoragePermission = false;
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
        hasStoragePermission = true;
      }
    } else if (
      Platform.OS === "android" &&
      OsVer >= 13 &&
      Platform.Version >= 33
    ) {
      hasStoragePermission = true;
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
    }
    setIsAvatarSheetVisible(false);
  };

  const renderAvatar = () => {
    return (
      <View style={{ width: "100%", alignItems: "center" }}>
        <View style={styles.profileCard}>
          <TouchableOpacity
            style={{ alignSelf: "center" }}
            onPress={() => setIsAvatarSheetVisible(true)}
          >
            {avatarId && avatarId != null ? (
              <Image
                source={{ uri: userImagePath + avatarId }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.addAvatarCircle}>
                <Image
                  source={
                    icons.user_icon ||
                    require("../../assets/icons/user_icon.png")
                  }
                  style={styles.addAvatarIcon}
                />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const onBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={
          icons.signup_background ||
          require("../../assets/images/sign-up_bg.jpg")
        }
        resizeMode="cover"
        style={styles.bg_img}
        imageStyle={{
          transform: [{ scale: 1.5 }],
        }}
      >
        <SafeAreaView style={styles.safe_area}>
          <View style={styles.white_overlay} />
          <View
            style={[
              styles.headerContainer,
              !isLandscape
                ? !isTablet()
                  ? styles.headerContainerPortrait
                  : styles.headerContainerTablet
                : !isTablet()
                ? styles.headerContainerLandscape
                : styles.headerContainerLandscapeTablet,
            ]}
          >
            <Heading heading="Edit Your Profile" onBack={onBack} />
          </View>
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
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.containerView}>
              <View style={styles.contentContainer}>
                {renderAvatar()}

                <Text style={styles.input_title}>Full name*</Text>
                <TextInput
                  style={[styles.input, styles.readOnlyInput]}
                  placeholder="Full name"
                  value={fullName}
                  editable={false}
                  onChangeText={(text) => {
                    setFullName(text);
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: "" }));
                    }
                  }}
                />

                <Text style={styles.input_title}>Email address*</Text>
                <View
                  style={[styles.inputContainer, styles.readOnlyInputContainer]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={COLORS.newUI.grey}
                    style={styles.icon}
                  />
                  <TextInput
                    style={[styles.textInputEmail, styles.readOnlyTextInput]}
                    placeholder="Email address"
                    value={email}
                    editable={false}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: "" }));
                      }
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <Text style={styles.input_title}>Phone number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Phone number"
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    // Don't clear phone error immediately - let the useEffect handle validation
                  }}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
                {/* Phone validation disabled */}
                {/* {errors.phoneNumber && <Text style={styles.error}>{errors.phoneNumber}</Text>} */}

                <Text style={styles.input_title}>Age</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.age ? styles.errorFocusedInput : null,
                  ]}
                  placeholder="Age"
                  value={age}
                  onChangeText={(text) => {
                    setAge(text);
                    // Don't clear age error immediately - let the useEffect handle validation
                  }}
                  keyboardType="numeric"
                  maxLength={3}
                />
                {errors.age && <Text style={styles.error}>{errors.age}</Text>}

                <Text style={styles.input_title}>Nick name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nick name"
                  value={nickName}
                  onChangeText={setNickName}
                  maxLength={40}
                />

                <TouchableOpacity
                  style={[styles.btn, isSaving && styles.disabledBtn]}
                  onPress={() => handleSave()}
                  disabled={isSaving}
                >
                  <Text
                    style={[styles.buttonText, isSaving && styles.disabledText]}
                  >
                    {isSaving ? "Saving..." : "Save details"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <BottomSheet
              isVisible={isAvatarSheetVisible}
              onClose={() => setIsAvatarSheetVisible(false)}
            >
              <AddFamilyDetailsBottomSheet
                onSelectAvatar={handleSelectAvatar}
                onGalleryImage={selectFromGallery}
                onCameraImage={cameraLaunch}
                sheetTitle={"Add Profile Image"}
              />
            </BottomSheet>
          </KeyboardAwareScrollView>
        </SafeAreaView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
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
  bg_img: {
    flex: 1,
    width: "100%",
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
  contentContainer: {
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignSelf: "center",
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
  input_title: {
    width: "100%",
    marginBottom: 6,
    fontSize: 14,
    marginTop: 10,
    color: COLORS.newUI.grey,
  },
  input: {
    height: 56,
    backgroundColor: COLORS.newUI.white,
    marginBottom: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    width: "100%",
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
  },
  icon: {
    marginRight: 8,
  },
  textInputEmail: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  errorFocusedInput: {
    borderWidth: 1,
    borderColor: COLORS.errorInputBorderColor,
  },
  error: {
    color: "red",
    fontSize: 14,
    fontFamily: typography.fontFamilySecondary.regular,
    marginBottom: 8,
    textAlign: "left",
    alignSelf: "flex-start",
    width: "100%",
  },
  btn: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 24,
    borderRadius: 12,
  },
  buttonText: {
    color: COLORS.newUI.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  disabledBtn: {
    backgroundColor: "rgb(175, 222, 255)",
    opacity: 0.6,
    borderColor: COLORS.progressBar,
  },
  disabledText: {
    color: COLORS.white,
  },
  readOnlyInput: {
    backgroundColor: "#F8F9FA", // Very light gray, almost off-white
    borderColor: "#E9ECEF", // Subtle border
    color: "#495057", // Dark gray for better readability
  },
  readOnlyInputContainer: {
    backgroundColor: "#F8F9FA", // Very light gray, almost off-white
    borderColor: "#E9ECEF", // Subtle border
  },
  readOnlyTextInput: {
    color: "#495057", // Dark gray for better readability
  },
});

export default EditMyProfile;
