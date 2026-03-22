import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  Platform,
  ImageBackground,
  useWindowDimensions,
  PermissionsAndroid,
  Modal,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Ionicons from "react-native-vector-icons/Ionicons";
import CustomIonicons from "../../components/CustomIonicons";
import { em, hm, W } from "../../constants/uivar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, SIZES, icons, images } from "../../constants";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { typography } from "../../constants/theme/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { isTablet } from "../../utils/responsive";
import Strings from "../../services/strings";
import config from "../../config.json";
import coreService from "../../services/coreService";
import common from "../../services/common";
import Heading from "../../components/Heading";
import DeleteDialog from "../../components/DeleteDialog";
import BottomSheet from "../../components/BottomSheet";
import AddFamilyDetailsBottomSheet from "../../components/AddFamilyDetailsBottomSheet";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";

const OsVer = Platform.constants["Release"];

const AddEditChildProfile = ({ route }) => {
  const today = new Date();
  const [requiredDate, setRequiredDate] = useState(new Date());
  const { mode } = route.params;
  const { childItem } = route.params;
  const { AvatarID } = route.params; // TODO: INVESTIGATE IT's USAGE
  const { ParentScreen } = route.params;
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();
  const scrollRef = useRef(null);
  const isLandscape = width > height;
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [nickNameError, setNickNameError] = useState(false);
  const [fullName, setFullName] = useState(
    mode == "EDIT" ? childItem.FullName : ""
  );
  const [nickName, setNickName] = useState(
    mode == "EDIT" ? childItem.NickName : ""
  );
  const [dob, setDob] = useState(
    mode == "EDIT" ? new Date(childItem.DOB) : null
  );
  const [date, setDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const latestSelectedDateRef = useRef(new Date());
  const [familyAdminData, setFamilyAdminData] = useState([]);
  const [compFamilyDetail, setCompFamilyDetail] = useState([]);
  const [token, setToken] = useState();
  const [familyID, setFamilyID] = useState();
  const [familyName, setFamilyName] = useState();
  const screenHeading =
    mode == "ADD" ? Strings.ChildProfile.title1 : Strings.ChildProfile.title2;
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isAvatarSheetVisible, setIsAvatarSheetVisible] = useState(false);
  const [allAvatars, setAllAvatars] = useState([]);
  const [childData, setChildData] = useState({
    UserID: "",
    Email: "",
    Password: null,
    FullName: "",
    FamilyID: "",
    isActive: 1,
    isReader: 0,
    isChildren: 1,
    Mobile: "",
    UserAge: 0,
    DOB: "",
    AvatarID: "",
    UserSubscriptionID: "",
    UserTypeID: "4",
    VerificationCode: null,
    isVerified: null,
  });

  const [childFamilyData, setChildFamilyData] = useState({
    EMail: "",
    FamilyDetailsID: "",
    MemberUserID: "",
    FullName: "",
    NickName: "",
    FamilyID: "",
    isAdmin: 0,
    isReader: 0,
    isChildren: 1,
    AvatarID: "",
    IsACTIVE: "1",
  });

  useEffect(() => {
    async function fetchData() {
      if (childItem) {
        getChildUserData(childItem.MemberUserID);
      }

      var loggedUser = await common.getAsyncVal("LoggedUser");
      setToken(loggedUser.token);

      var respfamilyData = await common.getAsyncVal("FamilyAdminData");
      setFamilyID(respfamilyData.FamilyID);
      setFamilyName(respfamilyData.FamilyName);
      setFamilyAdminData(respfamilyData);

      var CompFamily = await common.getAsyncVal("CompleteFamilyDetail");
      setCompFamilyDetail(CompFamily);

      // Fetch all available avatars.
      // TODO: Update it later with child avatar API.
      try {
        const res = await coreService.getAllAvatars();
        if (res) setAllAvatars(res);
      } catch (error) {
        console.log("Error fetching avatars:", error);
      }
    }
    fetchData();
  }, []);

  function setAllData(userData, familyDetails) {
    setChildData({
      UserID: userData.UserID,
      Email: userData.Email,
      FullName: userData.FullName,
      FamilyID: userData.FamilyID,
      DOB: userData.DOB,
      Mobile: userData.Mobile,
      UserAge: userData.UserAge,
      AvatarID: AvatarID,
      UserSubscriptionID: userData.UserSubscriptionID,
      UserTypeID: userData.UserTypeID,
      isActive: 1,
      isReader: 0,
      isChildren: 1,
      VerificationCode: userData.VerificationCode,
      isVerified: userData.isVerified,
    });

    setChildFamilyData({
      FamilyDetailsID: familyDetails.FamilyDetailsID,
      MemberUserID: familyDetails.MemberUserID,
      FullName: familyDetails.FullName,
      NickName: familyDetails.NickName,
      FamilyID: familyDetails.FamilyID,
      AvatarID: AvatarID,
      isAdmin: familyDetails.IsAdmin,
      isReader: familyDetails.IsReader,
      isChildren: familyDetails.IsChildren,
      EMail: familyDetails.EMail,
      IsACTIVE: familyDetails.IsACTIVE,
    });
  }

  const formatDate = (date) => {
    if (!date) return "";
    try {
      if (typeof date === "string") {
        // If it's already a string, parse it and format using local date
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
          return date.split("T")[0]; // Fallback for invalid date
        }
        const year = parsedDate.getFullYear();
        const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
        const day = String(parsedDate.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      }
      // Use local date components to avoid timezone shift
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch (e) {
      return "";
    }
  };

  // Helper function to convert date to ISO string while preserving local date
  // This prevents timezone shift issues (e.g., selecting Dec 17 but saving Dec 16)
  const toLocalISOString = (date) => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    // Return as noon UTC to avoid any date shifting across timezones
    return `${year}-${month}-${day}T12:00:00.000Z`;
  };

  const handleDatePickerOpen = () => {
    let initialDate;
    if (dob) {
      initialDate = new Date(dob);
    } else {
      // Default to 5 years ago for children
      initialDate = new Date();
      initialDate.setFullYear(initialDate.getFullYear() - 5);
    }
    setSelectedDate(initialDate);
    latestSelectedDateRef.current = initialDate;
    setShowDatePicker(true);
  };

  const handleDateChange = (event, date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
      // Only update if user confirmed the selection (event.type === "set")
      // Ignore if dismissed (event.type === "dismissed")
      if (event.type === "set" && date) {
        setSelectedDate(date);
        latestSelectedDateRef.current = date;
        setDob(date);
        setChildData((prev) => ({ ...prev, DOB: toLocalISOString(date) }));
      }
    } else if (date) {
      // iOS: update both state and ref to avoid stale closure
      setSelectedDate(date);
      latestSelectedDateRef.current = date;
    }
  };

  const handleDatePickerClose = () => {
    setShowDatePicker(false);
  };

  const handleDatePickerConfirm = () => {
    // Use ref to get the latest value, avoiding stale closure issue
    const finalDate = latestSelectedDateRef.current;
    setDob(finalDate);
    setChildData((prev) => ({ ...prev, DOB: toLocalISOString(finalDate) }));
    setShowDatePicker(false);
  };

  const getChildUserData = async (userId) => {
    try {
      await coreService
        .getUserOnID(userId)
        .then((res) => {
          //setChildData(res.data[0]);
          setAllData(res.data[0], childItem);
          setRequiredDate(new Date(res.data[0].DOB));
          setDob(new Date(res.data[0].DOB)); // Set dob state when editing
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const handleSave = (childData) => {
    if (mode == "ADD") {
      validate(childData);
    } else {
      console.log("--------------------Update--------------------------");
      const avatarToUse = childData.AvatarID || AvatarID;
      childData.AvatarID = avatarToUse;
      validateExisting(childData);
    }
  };

  const handleDeleteChild = async () => {
    try {
      setShowDeleteDialog(false);
      await deleteItem(childItem);
      navigation.navigate("FamilyTreeProfiles");
    } catch (error) {
      console.log(error);
      common.showAlertMsg("ERROR", "Something went wrong", "warning", 3000);
    }
  };

  const getAge = (dateString) => {
    var birthDate = new Date(dateString);
    var age = today.getFullYear() - birthDate.getFullYear();
    var m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    console.log("Child Age ---", age);
    return age;
  };

  const goBack = async () => {
    if (ParentScreen) {
      navigation.navigate("HomeScreen");
    } else {
      navigation.goBack();
    }
  };

  const addActivateChild = async (childData, ImagePath) => {
    try {
      childData.FullName = fullName;
      childData.FamilyID = familyID;
      childData.Email =
        fullName.replace(" ", "") + "@" + familyName.replace(" ", "");
      childData.Mobile = familyAdminData.Mobile;
      childData.UserAge = getAge(childData.DOB);
      childData.AvatarID = ImagePath;

      var childExist = compFamilyDetail.filter(
        (ch) => ch.Email.toLowerCase() === childData.Email.toLowerCase()
      );

      if (childExist.length > 0) {
        // EDIT EXISTING CHILD DATA
        if (childExist[0].IsACTIVE == 1 && childExist[0].IsChildren == 1) {
          common.showAlertMsg(
            "Warning",
            "The child already exists in the Family",
            "warning",
            3000
          );
        } else if (
          childExist[0].IsACTIVE == 0 &&
          childExist[0].IsChildren == 1
        ) {
          // Re-ActivateChild
          childData.UserID = childExist[0].MemberUserID;
          updateChild(childData, childExist[0]);
        }
      } else {
        // ADD NEW CHILD
        // console.log("---------------------- ADD CHILD DATA - ", childData);
        var respUser = await coreService.postRegister(childData);

        if (respUser.data.success === true) {
          console.log("SAVING FAMILY DETAILS :" + respUser.data.user);
          var childFamilyData = {
            MemberUserID: respUser.data.user.UserID,
            EMail: respUser.data.user.Email,
            FullName: fullName,
            NickName: nickName,
            FamilyID: respUser.data.user.FamilyID,
            IsACTIVE: "1",
            isAdmin: 0,
            isReader: 0,
            isChildren: 1,
            AvatarID: respUser.data.user.AvatarID,
          };

          var responseAddFamily = await coreService.createFamilyDetails(
            token,
            childFamilyData
          );
          if (responseAddFamily.data.success === true) {
            console.log(
              "Saved Child Family Data   ---",
              responseAddFamily.data.HM_FamDet
            );
            common.showAlertMsg(
              "Add",
              "Child added successfully.",
              "success",
              3000
            );
            // navigation.goBack();
            await goBack();
          }
        }
      }
    } catch (error) {
      if (error.response.status !== 200) {
        console.log("ERROR-", error.response.data.error);
        common.showAlertMsg(
          "Error",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const updateChild = async (childData, familyData) => {
    try {
      console.log("UPDATING CHILD-");
      var response = await coreService.updateUser(childData, token);
      if (response.data.success === true) {
        const savedChild = response.data.user;

        // Set Child Data For Family Details
        childFamilyData.FullName = fullName;
        childFamilyData.AvatarID = savedChild.AvatarID;
        childFamilyData.NickName = nickName;
        if (familyData) {
          childFamilyData.FamilyDetailsID = familyData.FamilyDetailsID;
          childFamilyData.EMail = familyData.EMail;
          childFamilyData.MemberUserID = familyData.MemberUserID;
          childFamilyData.FamilyID = familyData.FamilyID;
        }
        await updateFamilyDetail(childFamilyData, familyData);
      }
    } catch (error) {
      console.log("------------------------------- catch error - ", error);
      if (error.response.status == 401 || error.response.status == 400) {
        common.showAlertMsg(
          "Error",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const updateFamilyDetail = async (childFamilyData, familyData) => {
    try {
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData
      );
      // childFamilyData.FamilyDetailsID = familyDetailsID;
      if (responseUpdateFamily.data.success === true) {
        if (familyData) {
          common.showAlertMsg("Add", "Child Re-Activated.", "success", 3000);
        } else {
          common.showAlertMsg(
            "Update",
            "Child Data Updated Successfully.",
            "success",
            2000
          );
        }
        navigation.goBack();
        console.log(
          "Updated Child Family Data   ---",
          responseUpdateFamily.data
        );
      }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  const deleteUserReq = async (token, familyID, userID, isChild) => {
    try {
      await coreService
        .updateDelUserReqStatus(token, familyID, userID, isChild)
        .then((res) => {
          console.log("res : " + JSON.stringify(res.data));
        });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const deleteItem = async (item) => {
    try {
      console.log(
        "----------------------------------------INSIDE delete Item   ---",
        item
      );
      (childFamilyData.FamilyDetailsID = item.FamilyDetailsID),
        (childFamilyData.MemberUserID = item.MemberUserID),
        (childFamilyData.FullName = item.FullName),
        (childFamilyData.FamilyID = item.FamilyID),
        (childFamilyData.NickName = item.NickName),
        (childFamilyData.IsACTIVE = 0),
        (childFamilyData.isAdmin = 0),
        (childFamilyData.isReader = item.IsReader),
        (childFamilyData.isChildren = item.IsChildren);

      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData,
        0
      );
      console.log("UPDATED Data   ---", responseUpdateFamily.data);
      if (responseUpdateFamily.data.success === true) {
        console.log("Deleted Data   ---", responseUpdateFamily.data.data);

        await deleteUserReq(
          token,
          childItem.FamilyID,
          childItem.MemberUserID,
          true
        ); // item.IsChildren = true

        console.log(
          "---------------------------After deleteUserReq---------------------"
        );
        await common.showAlertMsg(
          "Updated",
          "Deleted Successfully",
          "success",
          2000
        );
      }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          2000
        );
      }
    }
  };

  const onBack = () => {
    navigation.goBack();
  };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/;
    return name.test(value);
  };

  const validateNickName = (value) => {
    let name = /^[a-zA-Z ']{2,40}$/;
    return name.test(value);
  };

  const validateAge = (dob) => {
    if (!dob || dob === "" || dob === null) {
      return false;
    } else {
      return true;
    }
  };

  function validate(childData) {
    if (!validateName(fullName)) {
      createAlertHandler("nameError");
    } else if (!validateName(fullName)) {
      createAlertHandler("nameErr");
    } else if (!nickName) {
      createAlertHandler("nickNameErr");
    } else if (!validateNickName(nickName)) {
      createAlertHandler("nickNameError");
    } else if (!validateAge(dob)) {
      createAlertHandler("dob");
    } else if (!AvatarID) {
      createAlertHandler("imageError");
    } else {
      // Update childData with current dob before saving
      const updatedChildData = { ...childData, DOB: toLocalISOString(dob) };
      addActivateChild(updatedChildData, updatedChildData.AvatarID);
    }
  }

  function validateExisting(childData) {
    if (!nickName) {
      createAlertHandler("nickNameErr");
    } else if (!validateNickName(nickName)) {
      createAlertHandler("nickNameError");
    } else if (!validateAge(dob)) {
      createAlertHandler("dob");
    } else {
      // Update childData with current dob before updating
      const updatedChildData = {
        ...childData,
        DOB: toLocalISOString(dob),
        UserAge: getAge(dob),
      };

      updateChild(updatedChildData);
    }
  }

  const createAlertHandler = (type) => {
    switch (type) {
      case "unauthorized":
        common.showAlertMsg(
          "ERROR",
          "Sorry... You are not authorized",
          "danger",
          2500
        );
        break;
      case "error":
        common.showAlertMsg("ERROR", "Something went wrong", "danger", 2000);
        break;
      case "imageError":
        common.showAlertMsg(
          "Warning",
          "Please select an image.",
          "warning",
          3000
        );
        break;
      case "userExists":
        common.showAlertMsg(
          "ERROR",
          "User with that Email already exists",
          "danger",
          2000
        );
        break;
      case "nameError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.nameError,
          "warning",
          3000
        );
        break;
      case "nameErr":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.nameErr,
          "warning",
          3000
        );
        break;
      case "nickNameErr":
        common.showAlertMsg(
          "Warning",
          "Please Enter Nick Name.",
          "warning",
          3000
        );
        break;
      case "nickNameError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.nickNameErr,
          "warning",
          3000
        );
        break;
      case "dob":
        common.showAlertMsg(
          "Warning",
          "Please select a date of birth.",
          "warning",
          3000
        );
        break;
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
      const options = {
        title: "Select Image",
        storageOptions: {
          skipBackup: true,
          path: "images",
        },
        maxHeight: 600,
        maxWidth: 400,
      };
      return new Promise((resolve) => {
        launchImageLibrary(options, (res) => {
          if (res.didCancel) {
            resolve(null);
          } else if (res.error) {
            resolve(null);
          } else if (res.assets && res.assets[0]) {
            const avatarId = saveImage(res.assets[0]);
            console.log("Gallery selected avatarId:", avatarId);
            resolve(avatarId);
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

  const handleSelectAvatar = (avatarId) => {
    if (avatarId) {
      setChildData((prev) => ({ ...prev, AvatarID: avatarId }));
      route.params.AvatarID = avatarId;
    }
    setIsAvatarSheetVisible(false);
  };

  function renderAvatar() {
    var selectedImage;
    const currentAvatarId = childData.AvatarID || AvatarID;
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
              <Image
                source={{ uri: userImagePath + currentAvatarId }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.addAvatarCircle}>
                <Image source={icons.user_icon} style={styles.addAvatarIcon} />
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
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="never"
          >
            <Heading heading={screenHeading} onBack={onBack} />
            <View style={styles.containerView}>
              <View style={styles.contentContainer}>
                {renderAvatar()}
                <Text style={styles.input_title}>Full name</Text>
                <TextInput
                  style={[styles.input]}
                  placeholder="Full name"
                  value={fullName}
                  //onChangeText={setFullName}
                  onChangeText={(text) => {
                    setFullName(text);
                  }}
                  editable={mode == "ADD" ? true : false}
                />
                <Text style={styles.input_title}>Nick name*</Text>
                <TextInput
                  style={[
                    styles.input,
                    nickNameError ? styles.errorFocusedInput : null,
                  ]}
                  placeholder="Nick name"
                  value={nickName}
                  onChangeText={(text) => {
                    setNickName(text);
                    //  if (nickNameError) {
                    //    setNickNameError(false);
                    //  }
                  }}
                />
                {/* Date of birth */}
                <Text style={styles.input_title}>Date of birth*</Text>
                <TouchableOpacity
                  style={[styles.input, styles.shadow]}
                  onPress={handleDatePickerOpen}
                >
                  <View style={styles.inputContainerDOB}>
                    <CustomIonicons
                      name="calendar-outline"
                      size={20}
                      color="#666"
                      style={styles.icon}
                    />
                    <Text style={{ fontSize: 14, color: dob ? "#000" : "#999" }}>
                      {dob ? formatDate(dob) : "Select date of birth"}
                    </Text>
                  </View>
                </TouchableOpacity>
                {mode == "EDIT" ? (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => setShowDeleteDialog(true)}
                  >
                    <Text style={styles.deleteText}>Delete profile</Text>
                  </TouchableOpacity>
                ) : (
                  <></>
                )}
                <TouchableOpacity
                  style={styles.btn}
                  onPress={() => {
                    setFullName(fullName.trim());
                    setNickName(nickName.trim());
                    handleSave(childData);
                  }}
                >
                  <Text style={styles.buttonText}>Save details</Text>
                </TouchableOpacity>
              </View>
            </View>
            <DeleteDialog
              visible={showDeleteDialog}
              title="Delete child!"
              description="Are you sure you want to delete this child ?"
              onCancel={() => setShowDeleteDialog(false)}
              onDelete={handleDeleteChild}
            />

            <BottomSheet
              isVisible={isAvatarSheetVisible}
              onClose={() => setIsAvatarSheetVisible(false)}
            >
              <AddFamilyDetailsBottomSheet
                onSelectAvatar={handleSelectAvatar}
                onGalleryImage={selectFromGallery}
                onCameraImage={cameraLaunch}
                sheetTitle={"Add Child's Image"}
              />
            </BottomSheet>
          </KeyboardAwareScrollView>

          {/* Date Picker Modal - iOS only */}
          {showDatePicker && Platform.OS === "ios" && (
            <Modal
              visible={showDatePicker}
              transparent={true}
              animationType="fade"
              onRequestClose={handleDatePickerClose}
            >
              <View style={styles.datePickerOverlay}>
                <View
                  style={[
                    styles.datePickerContainer,
                    { width: isTablet() ? "60%" : "100%" },
                  ]}
                >
                  <View style={styles.datePickerHeader}>
                    <TouchableOpacity onPress={handleDatePickerClose}>
                      <Text style={styles.datePickerCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <Text style={styles.datePickerTitle}>
                      Select Date of Birth
                    </Text>
                    <TouchableOpacity onPress={handleDatePickerConfirm}>
                      <Text style={styles.datePickerDoneText}>Done</Text>
                    </TouchableOpacity>
                  </View>
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="spinner"
                    onChange={handleDateChange}
                    maximumDate={today}
                    minimumDate={new Date(1900, 0, 1)}
                    themeVariant="light"
                  />
                </View>
              </View>
            </Modal>
          )}

          {/* Android Date Picker - Native without modal */}
          {showDatePicker && Platform.OS === "android" && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
              maximumDate={today}
              minimumDate={new Date(1900, 0, 1)}
              textColor="#000000"
              themeVariant="light"
            />
          )}
        </SafeAreaView>

      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default AddEditChildProfile;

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
  icon: {
    height: 48,
    width: 48,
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
    borderRadius: 12,
  },
  buttonText: {
    color: COLORS.newUI.white,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  profileImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: COLORS.newUI.redButton,
    backgroundColor: COLORS.white,
    height: 56,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 12,
  },
  deleteText: {
    color: COLORS.newUI.redButton,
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
    color: "#333",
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

  profileCard: {
    // backgroundColor: COLORS.newUI.white,
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    width: "100%",
    maxWidth: isTablet() ? 600 : "100%",
    alignSelf: "center",
    // marginBottom: 20,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    //marginBottom: 20,
    alignSelf: "center",
  },
  addAvatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 99,
    backgroundColor: COLORS.newUI.white,
    alignItems: "center",
    justifyContent: "center",
    //marginBottom: 20,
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
  inputContainerDOB: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    height: 55,
  },
  datePickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  datePickerContainer: {
    backgroundColor: COLORS.newUI.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    paddingTop: 20,
    alignSelf: "center",
    minHeight: Platform.OS === "android" ? 320 : "auto",
    justifyContent: "flex-start",
  },
  datePickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.newUI.horizontal_bar,
    marginBottom: 10,
  },
  datePickerCancelText: {
    fontSize: 16,
    color: COLORS.newUI.blueButton,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  datePickerTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: "#333",
  },
  datePickerDoneText: {
    fontSize: 16,
    color: COLORS.newUI.blueButton,
    fontFamily: typography.fontFamilySecondary.medium,
  },
});
