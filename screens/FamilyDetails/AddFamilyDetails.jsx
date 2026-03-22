import {
  StyleSheet,
  Text,
  Touchable,
  useWindowDimensions,
  View,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  Modal,
  Alert,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { isTablet } from "../../utils/responsive";
import { useNavigation, useRoute } from "@react-navigation/native";
import { typography } from "../../constants/theme/theme";
import Strings from "../../services/strings";
import { COLORS, icons } from "../../constants";
import { Image } from "react-native-elements";
import { TextInput } from "react-native-gesture-handler";
import AntDesign from "react-native-vector-icons/AntDesign";
import Feather from "react-native-vector-icons/Feather";
import common from "../../services/common";
import config from "../../config.json";
import { em, hm, W } from "../../constants/uivar";
import BottomSheet from "../../components/BottomSheet";
import AddFamilyDetailsBottomSheet from "../../components/AddFamilyDetailsBottomSheet";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import coreService from "../../services/coreService";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import Orientation from "react-native-orientation-locker";
import DateTimePicker from "@react-native-community/datetimepicker";

const OsVer = Platform.constants["Release"];

const AddFamilyDetails = ({
  familyName,
  avatarId,
  children,
  edit,
  setEdit,
  showChildren,
  setShowChildren,
  setChildren,
  setAvatarId,
  setFamilyName,
  onNext,
  isCustomImage,
  setIsCustomImage,
  childCustomImages,
  setChildCustomImages,
}) => {
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef(null);
  const isLandscape = width > height;
  const navigation = useNavigation();
  const [token, setToken] = useState();
  const tokenRef = useRef();
  const [errors, setErrors] = useState([]);
  const [familyNameError, setFamilyNameError] = useState("");
  const [familyImageError, setFamilyImageError] = useState("");
  const [myFamilyData, setMyFamilyData] = useState();
  const [familyDetails, setFamilyDetails] = useState();
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [editingAvatar, setEditingAvatar] = useState(null);
  const [showSkipDialog, setShowSkipDialog] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editingChildIndex, setEditingChildIndex] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const latestSelectedDateRef = useRef(new Date());
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  useEffect(() => {
    fetchData();
  }, []);

  // Show children section when in edit mode and children exist
  useEffect(() => {
    if (edit && children && children.length > 0) {
      setShowChildren(true);
    }
  }, [edit, children]);

  // Debug selectedDate changes
  useEffect(() => {
    console.log("selectedDate changed to:", selectedDate);
  }, [selectedDate]);

  const fetchData = async () => {
    const familyAdminData = await common.getAsyncVal("FamilyAdminData");
    setMyFamilyData(familyAdminData);
    const loggedUser = await common.getAsyncVal("LoggedUser");
    setToken(loggedUser.token);
    tokenRef.current = loggedUser.token;
    const res = await coreService.getFamilyDetails(
      loggedUser.token,
      familyAdminData.FamilyID
    );
    setFamilyDetails(res.data);
    console.log("🚀 ~ fetchData ~ res.data:", res.data);
  };
  const handleSkip = () => {
    setShowSkipDialog(true);
  };

  const confirmSkip = () => {
    setShowSkipDialog(false);
    //navigation.navigate("HomeScreen");
    // if (Strings.HomePageScreenName === "ParentHome") {
    //   Orientation.lockToLandscape();
    // }
    navigation.navigate(Strings.HomePageScreenName);
  };

  const handleAddChild = () => {
    setShowChildren(true);
    setChildren((prev) => [
      ...prev,
      {
        name: "",
        nickname: "",
        avatarId: "",
        MemberUserID: "",
        dateOfBirth: "",
      },
    ]);
    setErrors((prev) => [...prev, { name: "", image: "", dateOfBirth: "" }]);
  };

  const handleChildChange = (index, field, value) => {
    setChildren((prev) =>
      prev.map((child, i) =>
        i === index
          ? {
              ...child,
              [field]: value,
              ...(field === "name" ? { nickname: value } : {}),
            }
          : child
      )
    );
    setErrors((prev) =>
      prev.map((err, i) => (i === index ? { ...err, [field]: "" } : err))
    );
  };

  // Helper function to convert date to ISO string while preserving local date
  // This prevents timezone shift issues
  const toLocalISOString = (date) => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    // Return as noon UTC to avoid any date shifting across timezones
    return `${year}-${month}-${day}T12:00:00.000Z`;
  };

  // Convert UI DOB (usually `YYYY-MM-DD`, but may be an ISO string) to the
  // ISO datetime format expected by the API call.
  // NOTE: UI continues to store `children[].dateOfBirth` as `YYYY-MM-DD`.
  const getDobForApi = (dobValue) => {
    if (!dobValue) return null;
    // If backend returns an ISO string, normalize to date-only first.
    const dateOnly =
      typeof dobValue === "string" ? dobValue.split("T")[0] : null;

    if (dateOnly && /^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
      // Parse at noon local time to avoid timezone shifting when calling getFullYear().
      const parsed = new Date(`${dateOnly}T12:00:00`);
      if (!isNaN(parsed.getTime())) return toLocalISOString(parsed);
      return null;
    }

    if (dobValue instanceof Date && !isNaN(dobValue.getTime())) {
      return toLocalISOString(dobValue);
    }

    return null;
  };

  // Helper function to format date for display using local date components
  const formatDateLocal = (date) => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleDatePickerOpen = (childIndex) => {
    setEditingChildIndex(childIndex);
    const child = children[childIndex];
    let initialDate;
    if (child && child.dateOfBirth) {
      // If child already has a date, set it as the selected date
      console.log("Setting existing date:", child.dateOfBirth);
      initialDate = new Date(child.dateOfBirth);
    } else {
      // Default to 5 years ago for children
      initialDate = new Date();
      initialDate.setFullYear(initialDate.getFullYear() - 5);
      console.log("Setting default date:", initialDate);
    }
    setSelectedDate(initialDate);
    latestSelectedDateRef.current = initialDate;
    setShowDatePicker(true);
  };

  const handleDateChange = (event, date) => {
    console.log("Date change event:", event.type, "Selected date:", date);

    if (Platform.OS === "android") {
      setShowDatePicker(false);
      // Only update if user confirmed the selection (event.type === "set")
      // Ignore if dismissed (event.type === "dismissed")
      if (event.type === "set" && date) {
        setSelectedDate(date);
        latestSelectedDateRef.current = date;
        const formattedDate = formatDateLocal(date); // Use local date formatting
        console.log("Formatted date:", formattedDate);
        handleChildChange(editingChildIndex, "dateOfBirth", formattedDate);
      }
      setEditingChildIndex(null);
    } else if (date) {
      // iOS: update both state and ref to avoid stale closure
      setSelectedDate(date);
      latestSelectedDateRef.current = date;
    }
  };

  const handleDatePickerClose = () => {
    setShowDatePicker(false);
    setEditingChildIndex(null);
  };

  const handleChildAvatarSelect = (childIdx, avatarId) => {
    setChildren((prev) =>
      prev.map((child, idx) =>
        idx === childIdx ? { ...child, avatarId } : child
      )
    );
  };

  const handleRemoveChild = (index) => {
    setChildren((prev) => prev.filter((_, i) => i !== index));
    setErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const updateChildrenData = async (
    name,
    avatarId,
    MemberUserID,
    dateOfBirth
  ) => {
    const userData = {
      Email: String(
        name.replace(" ", "") + "@" + myFamilyData.FamilyName.replace(" ", "")
      ),
      Password: "",
      FullName: name,
      UserTypeID: "4",
      FamilyID: myFamilyData?.FamilyID,
      AvatarID: avatarId,
      isActive: 1,
      isReader: 0,
      isChildren: 1,
      Mobile: "",
      isAdmin: 0,
      UserAge: null,
      // Convert DOB ONLY for API call. UI remains `YYYY-MM-DD`.
      DOB: getDobForApi(dateOfBirth),
      UserID: MemberUserID,
    };

    const childDetails = familyDetails?.find(
      (ch) => ch.MemberUserID === userData.UserID
    );
    const childExist = familyDetails?.filter(
      (ch) => ch.Email.toLowerCase() === childDetails?.Email.toLowerCase()
    );

    try {
      const respUser = await await coreService.updateUser(userData, token);
      console.log("🚀 ~ updateChildrenData ~ respUser:", respUser.data);
      if (respUser.data.success === true) {
        // const savedChild = respUser.data.user;
        let childFamilyData = {
          MemberUserID: userData.UserID,
          EMail: userData.Email,
          FullName: userData.FullName,
          NickName: userData.FullName,
          FamilyID: userData.FamilyID,
          IsACTIVE: 1,
          isAdmin: 0,
          isReader: 0,
          isChildren: 1,
          AvatarID: userData.AvatarID,
          FamilyDetailsID: childExist[0] ? childDetails?.FamilyDetailsID : "",
        };

        await updateFamilyDetail(childFamilyData, childExist[0]);
      }
      return respUser;
    } catch (error) {
      console.error("Error updating child:", error);
      return null;
    }
  };

  const sendChildrenData = async (name, avatarId, dateOfBirth) => {
    const userData = {
      Email: String(
        name.replace(" ", "") + "@" + myFamilyData.FamilyName.replace(" ", "")
      ),
      Password: "",
      FullName: name,
      UserTypeID: "4",
      FamilyID: myFamilyData?.FamilyID,
      AvatarID: avatarId,
      isActive: 1,
      isReader: 0,
      isChildren: 1,
      Mobile: "",
      isAdmin: 0,
      UserAge: null,
      // Convert DOB ONLY for API call. UI remains `YYYY-MM-DD`.
      DOB: getDobForApi(dateOfBirth),
    };

    try {
      const respUser = await coreService.postRegister(userData);
      if (respUser.data.success === true) {
        // console.log("SAVING FAMILY DETAILS :" + nickName);
        var childFamilyData = {
          MemberUserID: respUser.data.user.UserID,
          EMail: respUser.data.user.Email,
          FullName: respUser.data.user.FullName,
          NickName: respUser.data.user.FullName,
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
        }
      }
      return respUser;
    } catch (error) {
      if (error.status === 409) {
        common.showCustomMsg(
          "Duplicate Child",
          "Please give unique name to your child.",
          "warning",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      } else console.error("Error registering child:", error);
      return null;
    }
  };

  const updateFamilyDetail = async (childFamilyData, familyData) => {
    try {
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData
      );
      // childFamilyData.FamilyDetailsID = familyDetailsID;
      // if (responseUpdateFamily.data.success === true) {
      //   if (familyData) {
      //     common.showAlertMsg(
      //       "Add",
      //       "Child Added Successfully.",
      //       "success",
      //       3000
      //     );
      //   } else {
      //     common.showAlertMsg(
      //       "Update",
      //       "Child Data Updated Successfully.",
      //       "success",
      //       2000
      //     );
      //   }
      //   console.log(
      //     "Updated Child Family Data   ---",
      //     responseUpdateFamily.data.data
      //   );
      // }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          4000
        );
        console.log(
          "Error in updating child family details",
          error.response.data.error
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

  const handleDelete = async (child, idx) => {
    try {
      console.log("🚀 ~ handleDelete ~ child:", child);
      const childDetails = familyDetails?.find(
        (ch) => ch.MemberUserID === child.MemberUserID
      );
      console.log("🚀 ~ handleDelete ~ childDetails:", childDetails);

      if (child?.MemberUserID !== "") {
        childDetails.IsACTIVE = 0;
        // childDetails.IsACTIVE = 0;
        var responseUpdateFamily = await coreService.updateFamilyDetails(
          token,
          childDetails,
          0
        );
        if (responseUpdateFamily.data.success === true) {
          console.log("Deleted Data   ---", responseUpdateFamily.data.data);
          common.showAlertMsg(
            "Success",
            "Deleted Child Successfully",
            "success",
            4000
          );
        }
      }
      handleRemoveChild(idx);
    } catch (error) {
      console.log(error.message);
    }
  };

  const validateName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/;
    return name.test(value);
  };

  const validateFamilyName = (value) => {
    if (!value || value.trim() === "") {
      return false;
    }
    return validateName(value.trim());
  };

  const validateAge = (dob) => {
    if (!dob || dob === "" || dob === null) {
      return false;
    } else {
      return true;
    }
  };

  const createAlertHandler = (type) => {
    console.log("createAlertHandler called with type:", type);
    switch (type) {
      case "error":
        common.showAlertMsg(
          "ERROR",
          Strings.invitation?.alert?.somethingWrong || "Something went wrong",
          "danger",
          3000
        );
        break;
      case "imageError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation?.alert?.imageError || "Please select an image.",
          "warning",
          3000
        );
        break;
      case "childImageError":
        common.showAlertMsg(
          "Warning",
          "Please select a child image.",
          "warning",
          3000
        );
        break;
      case "familyNameError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation?.alert?.familyNameError ||
            "Family name is required.",
          "warning",
          3000
        );
        break;
      case "familyNameErr":
        common.showAlertMsg(
          "Warning",
          Strings.invitation?.alert?.familyNameErr ||
            "Family name must be 3-40 characters and contain only letters, spaces, and apostrophes.",
          "warning",
          3000
        );
        break;
      case "nameError":
        common.showAlertMsg(
          "Warning",
          "Please Enter Child Name",
          "warning",
          3000
        );
        break;
      case "nameErr":
        common.showAlertMsg(
          "Warning",
          Strings.invitation?.alert?.nameErr ||
            "Name must be 3-40 characters and contain only letters, spaces, and apostrophes.",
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
      default:
        console.log("Unknown alert type:", type);
        break;
    }
  };

  const handleSubmit = async () => {
    // Validate family name
    if (!familyName || familyName.trim() === "") {
      console.log("Family name validation failed - empty");
      setFamilyNameError("Family name is required.");
      createAlertHandler("familyNameError");
      return;
    } else if (!validateFamilyName(familyName)) {
      console.log("Family name validation failed - invalid format");
      setFamilyNameError(
        "Family name must be 3-40 characters and contain only letters, spaces, and apostrophes."
      );
      createAlertHandler("familyNameErr");
      return;
    } else {
      setFamilyNameError("");
    }

    // Validate family image
    if (!avatarId) {
      console.log("Family image validation failed");
      setFamilyImageError("Family image is required.");
      createAlertHandler("imageError");
      return;
    } else {
      setFamilyImageError("");
    }

    // Validate children if any are added
    setEdit(false);
    let hasError = false;

    // Check for duplicate child names (case-insensitive, trimmed)
    const nameCounts = {};
    if (children && children.length > 0) {
      children.forEach((child) => {
        const name = child.name.trim().toLowerCase();
        if (name) {
          nameCounts[name] = (nameCounts[name] || 0) + 1;
        }
      });

      const newErrors = children.map((child) => {
        const err = { name: "", image: "", dateOfBirth: "" };
        const trimmedName = child.name.trim();
        if (!trimmedName) {
          err.name = "Children name is required.";
          hasError = true;
        } else if (!validateName(trimmedName)) {
          err.name =
            "Name must be 3-40 characters and contain only letters, spaces, and apostrophes.";
          hasError = true;
        }
        // Date of Birth validation: must be present and valid date
        if (!validateAge(child.dateOfBirth)) {
          err.dateOfBirth = "Date of Birth is required.";
          hasError = true;
        } else {
          // Validate date format (YYYY-MM-DD)
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          if (!dateRegex.test(child.dateOfBirth)) {
            err.dateOfBirth = "Please enter date in YYYY-MM-DD format.";
            hasError = true;
          } else {
            // Validate if it's a valid date
            const date = new Date(child.dateOfBirth + "T12:00:00"); // Parse at noon to avoid timezone issues
            if (isNaN(date.getTime())) {
              err.dateOfBirth = "Please enter a valid date.";
              hasError = true;
            } else {
              // Compare using local date components to avoid timezone issues
              const year = date.getFullYear();
              const month = String(date.getMonth() + 1).padStart(2, "0");
              const day = String(date.getDate()).padStart(2, "0");
              const reconstructedDate = `${year}-${month}-${day}`;
              if (reconstructedDate !== child.dateOfBirth) {
                err.dateOfBirth = "Please enter a valid date.";
                hasError = true;
              }
            }
          }
        }
        // Image validation: must be present for each child
        if (!child.avatarId) {
          err.image = "Child image is required.";
          hasError = true;
        }
        // Duplicate name check
        if (trimmedName && nameCounts[trimmedName.toLowerCase()] > 1) {
          err.name = "Please create unique child name.";
          hasError = true;
        }
        return err;
      });
      setErrors(newErrors);

      // Show alerts for validation errors (show only one alert, prioritizing in order)
      if (hasError) {
        // Check for name errors first
        const nameErrors = newErrors.filter((err) => err.name);
        if (nameErrors.length > 0) {
          if (
            nameErrors.some((err) => err.name === "Children name is required.")
          ) {
            createAlertHandler("nameError");
            return;
          } else if (
            nameErrors.some((err) => err.name.includes("3-40 characters"))
          ) {
            createAlertHandler("nameErr");
            return;
          }
        }

        // Check for date of birth errors
        const dobErrors = newErrors.filter((err) => err.dateOfBirth);
        if (dobErrors.length > 0) {
          createAlertHandler("dob");
          return;
        }

        // Check for image errors
        const imageErrors = newErrors.filter((err) => err.image);
        if (imageErrors.length > 0) {
          createAlertHandler("childImageError");
          return;
        }

        return;
      }

      if (Object.values(nameCounts).some((count) => count > 1)) {
        // Don't show notification, let individual error messages display
        // The validation will still prevent submission
      }
    }

    if (!hasError) {
      const updatedFamilyData = {
        ...myFamilyData,
        FamilyName: familyName,
        FamilyAvatarID: avatarId,
      };
      try {
        const familyResponse = await coreService.updateFamily(
          token,
          updatedFamilyData
        );

        // Call sendChildrenData for each child and collect responses
        let allChildrenSuccess = true;

        const familyAdminData = await common.getAsyncVal("FamilyAdminData");
        const familyDetailsResponse = await coreService.getFamilyDetails(
          token,
          familyAdminData.FamilyID
        );
        const inActiveChildDetails = familyDetailsResponse.data.filter(
          (_mem) => _mem?.IsChildren === 1 && _mem?.IsACTIVE === 0
        );
        const inActiveCommonChildDetails = inActiveChildDetails
          .filter((_mem) =>
            children.some(
              (ch) =>
                ch.name &&
                _mem.FullName &&
                ch.name.trim().toLowerCase() ===
                  _mem.FullName.trim().toLowerCase()
            )
          )
          .map((_mem) => {
            const ch = children.find(
              (child) =>
                child.name &&
                _mem.FullName &&
                child.name.trim().toLowerCase() ===
                  _mem.FullName.trim().toLowerCase()
            );
            return {
              name: ch?.name || _mem.FullName || "",
              avatarId: ch?.avatarId || "",
              nickname: ch?.name || _mem.FullName || "",
              MemberUserID: _mem.MemberUserID,
              dateOfBirth: ch?.dateOfBirth || "",
            };
          });

        // Remove all records of inActiveCommonChildDetails from children based on matching name
        const filteredChildren = children.filter(
          (child) =>
            !inActiveCommonChildDetails.some(
              (inactive) =>
                child.name &&
                inactive.name &&
                child.name.trim().toLowerCase() ===
                  inactive.name.trim().toLowerCase()
            )
        );

        // Separate children based on MemberUserID
        const childrenWithMemberUserID = filteredChildren.filter(
          (child) => child.MemberUserID !== ""
        );
        const childrenWithoutMemberUserID = filteredChildren
          .filter((child) => child.MemberUserID === "")
          .map(({ MemberUserID, ...rest }) => rest);

        console.log(
          "🚀 ~ handleSubmit ~ childrenWithoutMemberUserID:",
          childrenWithoutMemberUserID
        );

        // Combine childrenWithMemberUserID and inActiveCommonChildDetails
        const combinedChildrenToUpdate = [
          ...childrenWithMemberUserID,
          ...inActiveCommonChildDetails,
        ];

        console.log(
          "🚀 ~ handleSubmit ~ combinedChildrenToUpdate:",
          combinedChildrenToUpdate
        );

        for (const child of combinedChildrenToUpdate) {
          const updateChildResponse = await updateChildrenData(
            child.name,
            child.avatarId,
            child.MemberUserID,
            child.dateOfBirth
          );
          if (
            !updateChildResponse ||
            !updateChildResponse.data ||
            !updateChildResponse.data.success
          ) {
            allChildrenSuccess = false;
          }
        }

        for (const child of childrenWithoutMemberUserID) {
          const childResponse = await sendChildrenData(
            child.name,
            child.avatarId,
            child.dateOfBirth
          );

          if (
            !childResponse ||
            !childResponse.data ||
            !childResponse.data.success
          ) {
            allChildrenSuccess = false;
          }
        }

        // Show notification based on familyResponse and child responses
        if (
          familyResponse &&
          familyResponse.data.success &&
          allChildrenSuccess
        ) {
          common.showCustomMsg(
            "Success",
            "Family details and children added successfully.",
            "success",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
          onNext();
        }
      } catch (error) {
        console.error("Error updating family details:", error.message);
        common.showCustomMsg(
          "Warning!",
          "An error occurred while updating family details.",
          "danger",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }
    }
  };

  const clearImageErrors = () => {
    setFamilyImageError("");
    setErrors((prev) =>
      prev.map((err) => ({ ...err, image: "", dateOfBirth: "" }))
    );
  };

  const handleSelectAvatar = (id) => {
    if (editingAvatar === null) {
      setAvatarId(id);
      setFamilyImageError(""); // Clear family image error
      setIsCustomImage(false); // Preset avatar selected, not custom
    } else {
      setChildren((prev) =>
        prev.map((child, idx) =>
          idx === editingAvatar ? { ...child, avatarId: id } : child
        )
      );
      // Clear child image error for the specific child
      setErrors((prev) =>
        prev.map((err, idx) =>
          idx === editingAvatar ? { ...err, image: "" } : err
        )
      );
      // Mark this child's image as NOT custom (preset avatar)
      setChildCustomImages((prev) => ({ ...prev, [editingAvatar]: false }));
    }
    setIsSheetVisible(false);
    setEditingAvatar(null);
  };

  const saveImage = async (image) => {
    try {
      console.log("Uploading image with token:", tokenRef.current);
      const apiResponse = await coreService.saveUserPhoto(
        tokenRef.current,
        image
      );
      console.log("saveUserPhoto apiResponse:", apiResponse);
      if (apiResponse && apiResponse.data && apiResponse.data.uid) {
        console.log("Received avatarId:", apiResponse.data.uid);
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
      hasStoragePermission = true; // Assume permission for demo; implement check if needed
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

  // Wrapper for gallery selection - handles everything directly
  const handleGalleryImage = async () => {
    const uid = await selectFromGallery();
    if (uid) {
      if (editingAvatar === null) {
        // Family avatar
        setAvatarId(uid);
        setFamilyImageError("");
        setIsCustomImage(true); // Mark as custom AFTER setting avatarId
      } else {
        // Child avatar
        setChildren((prev) =>
          prev.map((child, idx) =>
            idx === editingAvatar ? { ...child, avatarId: uid } : child
          )
        );
        setErrors((prev) =>
          prev.map((err, idx) =>
            idx === editingAvatar ? { ...err, image: "" } : err
          )
        );
        setChildCustomImages((prev) => ({ ...prev, [editingAvatar]: true }));
      }
      // Close the sheet
      setIsSheetVisible(false);
      setEditingAvatar(null);
    }
    // Return null so bottom sheet doesn't call onSelectAvatar
    return null;
  };

  // Wrapper for camera capture - handles everything directly
  const handleCameraImage = async () => {
    const uid = await cameraLaunch();
    if (uid) {
      if (editingAvatar === null) {
        // Family avatar
        setAvatarId(uid);
        setFamilyImageError("");
        setIsCustomImage(true); // Mark as custom AFTER setting avatarId
      } else {
        // Child avatar
        setChildren((prev) =>
          prev.map((child, idx) =>
            idx === editingAvatar ? { ...child, avatarId: uid } : child
          )
        );
        setErrors((prev) =>
          prev.map((err, idx) =>
            idx === editingAvatar ? { ...err, image: "" } : err
          )
        );
        setChildCustomImages((prev) => ({ ...prev, [editingAvatar]: true }));
      }
      // Close the sheet
      setIsSheetVisible(false);
      setEditingAvatar(null);
    }
    // Return null so bottom sheet doesn't call onSelectAvatar
    return null;
  };

  return (
    <>
      <ConfirmationDialog
        visible={showSkipDialog}
        title="Are you sure you want to skip?"
        description={
          "You've added a family image and some details, skipping now will discard this information."
        }
        onContinue={confirmSkip}
        onCancel={() => setShowSkipDialog(false)}
      />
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
        {/* Main Content */}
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
          <View>
            <Text style={styles.skip} onPress={handleSkip}>
              Skip
            </Text>
            <Text style={styles.heading}>{Strings.addFamilyDetails.title}</Text>
            <View style={styles.avatarContainer}>
              <TouchableOpacity
                onPress={() => {
                  setIsSheetVisible(true);
                  setEditingAvatar(null);
                }}
              >
                {avatarId ? (
                  <View style={styles.avatarWrapper}>
                    <View style={styles.imageClipContainer}>
                      <Image
                        style={[
                          styles.available_image,
                          {
                            width: isCustomImage ? 90 : 85,
                            height: isCustomImage ? 90 : 85,
                          },
                        ]}
                        source={{ uri: userImagePath + avatarId }}
                        resizeMode={isCustomImage ? "cover" : "contain"}
                      />
                    </View>
                    <View style={styles.edit_inner}>
                      <AntDesign
                        name="edit"
                        size={12}
                        color={COLORS.edit}
                        style={{ marginTop: 3 }}
                      />
                      <Text style={styles.editImageText}>Edit Image</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.addAvatarCircle}>
                    <Image
                      style={styles.addAvatarIcon}
                      source={icons.add_avatar}
                    />
                  </View>
                )}
              </TouchableOpacity>
            </View>
            {familyImageError ? (
              <Text style={styles.error}>{familyImageError}</Text>
            ) : null}
            <BottomSheet
              isVisible={isSheetVisible}
              onClose={() => {
                setIsSheetVisible(false);
                setEditingAvatar(null);
              }}
            >
              <AddFamilyDetailsBottomSheet
                onSelectAvatar={handleSelectAvatar}
                onGalleryImage={handleGalleryImage}
                onCameraImage={handleCameraImage}
                sheetTitle={
                  editingAvatar === null
                    ? "Add Family Image"
                    : "Add Child's Image"
                }
                editingAvatar={editingAvatar}
              />
            </BottomSheet>
            <Text style={styles.input_title}>
              {Strings.addFamilyDetails.label1}
            </Text>
            <TextInput
              style={[styles.input]}
              placeholder={Strings.addFamilyDetails.placeholder1}
              placeholderTextColor={COLORS.placeholderText}
              value={familyName}
              onChangeText={(val) => {
                setFamilyName(val);
                if (familyNameError) setFamilyNameError("");
                clearImageErrors();
              }}
            />
            {familyNameError ? (
              <Text style={styles.error}>{familyNameError}</Text>
            ) : null}
            <View style={styles.horizontal_line} />
            {showChildren && children.length > 0 && (
              <View>
                <Text style={styles.title}>Add Children</Text>
                {children.map((child, idx) => (
                  <View style={styles.child_details} key={idx}>
                    <View style={styles.head}>
                      <View style={styles.inner_head}>
                        <View style={styles.childAvatarContainer}>
                          <TouchableOpacity
                            onPress={() => {
                              setIsSheetVisible(true);
                              setEditingAvatar(idx);
                            }}
                          >
                            {child.avatarId ? (
                              <View style={styles.avatarWrapper}>
                                <View style={styles.childImageClipContainer}>
                                  <Image
                                    style={styles.child_available_image}
                                    source={{
                                      uri: userImagePath + child.avatarId,
                                    }}
                                    resizeMode={
                                      childCustomImages[idx]
                                        ? "cover"
                                        : "contain"
                                    }
                                  />
                                </View>
                                <View style={styles.edit_inner}>
                                  <AntDesign
                                    name="edit"
                                    size={12}
                                    color={COLORS.edit}
                                    style={{ marginTop: 3 }}
                                  />
                                  <Text
                                    style={styles.editImageText}
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                  >
                                    Edit Image
                                  </Text>
                                </View>
                              </View>
                            ) : (
                              <View style={styles.childAddAvatarCircle}>
                                <Image
                                  style={styles.addAvatarIcon}
                                  source={icons.add_avatar}
                                />
                              </View>
                            )}
                          </TouchableOpacity>
                        </View>
                      </View>

                      <TouchableOpacity
                        onPress={() => handleDelete(child, idx)}
                      >
                        <Feather name="x" color="#000" size={24} />
                      </TouchableOpacity>
                    </View>
                    {errors[idx]?.image ? (
                      <Text style={[styles.error, { textAlign: "center" }]}>
                        {errors[idx].image}
                      </Text>
                    ) : null}
                    <Text style={styles.input_title}>Name*</Text>
                    <TextInput
                      style={[styles.input]}
                      placeholder={"Name"}
                      placeholderTextColor={COLORS.placeholderText}
                      value={child.name}
                      onChangeText={(val) =>
                        handleChildChange(idx, "name", val)
                      }
                    />
                    {errors[idx]?.name ? (
                      <Text style={styles.error}>{errors[idx].name}</Text>
                    ) : null}
                    <Text style={styles.input_title}>Date of Birth*</Text>
                    <TouchableOpacity
                      style={[styles.input, styles.dateInput]}
                      onPress={() => handleDatePickerOpen(idx)}
                    >
                      <Text
                        style={[
                          styles.dateInputText,
                          !child.dateOfBirth && styles.placeholderText,
                        ]}
                      >
                        {child.dateOfBirth || "Select Date of Birth"}
                      </Text>
                    </TouchableOpacity>
                    {errors[idx]?.dateOfBirth ? (
                      <Text style={styles.error}>
                        {errors[idx].dateOfBirth}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            )}
            <TouchableOpacity
              style={styles.addButton}
              activeOpacity={0.8}
              onPress={handleAddChild}
            >
              <AntDesign name="plus" color={COLORS.progressBar} size={24} />
              <Text style={styles.addButtonText}>
                {Strings.addFamilyDetails.addText}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.active_button]}
            onPress={() => {
              console.log("Button pressed - calling handleSubmit");
              handleSubmit();
            }}
          >
            <Text style={styles.buttonText}>
              {Strings.addFamilyDetails.buttonText}
            </Text>
          </TouchableOpacity>
        </View>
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
                <Text style={styles.datePickerTitle}>Select Date of Birth</Text>
                <TouchableOpacity
                  onPress={() => {
                    // Use ref to get the latest value, avoiding stale closure issue
                    const finalDate = latestSelectedDateRef.current;
                    if (finalDate) {
                      const formattedDate = formatDateLocal(finalDate);
                      handleChildChange(
                        editingChildIndex,
                        "dateOfBirth",
                        formattedDate
                      );
                    }
                    handleDatePickerClose();
                  }}
                >
                  <Text style={styles.datePickerDoneText}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="spinner"
                onChange={handleDateChange}
                maximumDate={new Date()}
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
          maximumDate={new Date()}
          minimumDate={new Date(1900, 0, 1)}
          textColor="#000000"
          themeVariant="light"
        />
      )}
    </>
  );
};

export default AddFamilyDetails;

const styles = StyleSheet.create({
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  container: {
    flexGrow: 1,
    justifyContent: "space-between",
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
  skip: {
    fontFamily: typography.fontFamilySecondary.regular,
    alignSelf: "flex-end",
  },
  heading: {
    textAlign: "center",
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    fontSize: 24,
    marginTop: 24,
  },
  // Family avatar container
  avatarContainer: {
    alignSelf: "center",
    marginTop: 24,
    marginBottom: 16,
    alignItems: "center",
  },
  // Wrapper for avatar with edit text
  avatarWrapper: {
    alignItems: "center",
  },
  // Clipping container for family image - THIS IS THE KEY!
  imageClipContainer: {
    width: 90,
    height: 90,
    borderRadius: 50, // Exactly half for perfect circle
    overflow: "hidden", // Clips the image to circle
    backgroundColor: COLORS.white,
    alignItems: "center",
  },
  // Family avatar image
  available_image: {
    // width: 85,
    // height: 85,
  },
  // Add avatar circle (when no image selected)
  addAvatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },
  // Add avatar icon
  addAvatarIcon: {
    width: 32,
    height: 32,
    resizeMode: "contain",
  },
  // Edit text row
  edit_inner: {
    flexDirection: "row",
    columnGap: 4,
    marginTop: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  editImageText: {
    fontSize: 12,
    fontFamily: typography.fontFamilySecondary.regular,
    textAlign: "center",
  },
  // Child avatar container
  childAvatarContainer: {
    alignSelf: "center",
    marginLeft: 24,
    alignItems: "center",
  },
  // Clipping container for child image
  childImageClipContainer: {
    width: 80,
    height: 80,
    borderRadius: 40, // Exactly half for perfect circle
    overflow: "hidden", // Clips the image to circle
    backgroundColor: COLORS.white,
  },
  // Child avatar image
  child_available_image: {
    width: 80,
    height: 80,
  },
  // Child add avatar circle
  childAddAvatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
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
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 40,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.progressBar,
    borderRadius: 8,
    marginTop: 16,
  },
  active_button: {
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 32,
    marginBottom: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  addIcon: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  addButtonText: {
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.progressBar,
  },
  horizontal_line: {
    borderBottomWidth: 1,
    borderColor: COLORS.placeholderText,
    borderStyle: "dashed",
    marginTop: 24,
    marginBottom: 24,
  },
  child_details: {
    backgroundColor: COLORS.lightBlue4,
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: COLORS.progressBar,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    fontSize: 16,
    color: COLORS.black,
  },
  head: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  inner_head: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    color: "red",
    marginBottom: 4,
    marginLeft: 2,
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    marginTop: 8,
  },
  requiredText: {
    fontSize: 12,
    color: COLORS.error,
    marginTop: 8,
    marginLeft: 2,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  dateInput: {
    justifyContent: "center",
  },
  dateInputText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.text2,
  },
  placeholderText: {
    color: COLORS.placeholderText,
  },
  datePickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  datePickerContainer: {
    backgroundColor: COLORS.white,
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
    borderBottomColor: COLORS.lightGray,
    marginBottom: 10,
  },
  datePickerCancelText: {
    fontSize: 16,
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  datePickerTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
  },
  datePickerDoneText: {
    fontSize: 16,
    color: COLORS.progressBar,
    fontFamily: typography.fontFamilySecondary.medium,
  },
  androidDatePicker: {
    height: 200,
    width: "100%",
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 10,
  },
});
