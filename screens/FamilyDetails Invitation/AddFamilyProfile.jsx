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
} from "react-native";
import React, { useState, useEffect } from "react";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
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
import BottomSheet from "../../components/BottomSheet";
import SuccessModal from "../../screens/FamilyDetails Invitation/components/SuccessModal";
import AddFamilyDetailsBottomSheet from "../../components/AddFamilyDetailsBottomSheet";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import PurchaseSubscriptionModal from "../Bookshelves/components/PurchaseSubscriptionModal";

const AddFamilyProfile = ({ route }) => {
  
  const navigation = useNavigation();
  const { userItem } = route.params;
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const isFocused = useIsFocused();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [fAdmin, setFAdmin] = useState("");  
//  var [myFamilyData, setMyFamilyData] = useState(route.params);
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);  
  const [token, setToken] = useState();
  const [familyDetails, setFamilyDetails] = useState([]);
  const [familyAdmin, setFamilyAdmin] = useState([]);
  // const { width } = Dimensions.get("window");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const screenHeading = Strings.familyDetailsFlow.familyDetails.text4;
  const [isAvatarSheetVisible, setIsAvatarSheetVisible] = useState(false);
  var [familyData, setFamilyData] = useState({
  //  FamilyID: "",
    FamilyName: "",
    FamilyAvatarID: "",
    PIN: "",
    FamilyAdminID: userData.UserID, // userItem ? userItem.UserID : userData.UserID,
    FirstName: userData.FullName, // userItem ? userItem.FullName : userData.FullName,
    LastName: "",
    Mobile: "",
    Email: userData.Email // userItem ? userItem.Email : userData.Email,
  });
  const [errors, setErrors] = useState({
    name: "",
    email: "",
  });   

  // New: subscription state for purchase modal
    const [selectedSubscription, setSelectedSubscription] = useState(null
      //navSelectedSubscription || null
    );
    const [subscriptionData, setSubscriptionData] = useState([]
      //navSubscriptionData || []
    );
    const [giftCode, setGiftCode] = useState(""); // navGiftCode || 

  useEffect(() => {
     fetchData();
   }, [isFocused]);
 
   async function fetchData() {
     const loggedUser = await common.getAsyncVal("LoggedUser");
     const loggedUserData = await common.getAsyncVal("LoggedUserData");
     console.log("LoggedUserData- ", loggedUserData);
     setLogUser(loggedUser);
     setUserData(loggedUserData);  
     setToken(loggedUser.token);
   }

   const onBack = () => {
    navigation.goBack();
  };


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
   
  const validateFamilyName = (value) => {
    let name = /^[a-zA-Z ']{3,40}$/;                             //   let name = /^[a-zA-Z ']{3,40}( [a-zA-Z ']{3,40})+$/;
    return name.test(value);
  };

   const validateEmail = (value) => {
    let email = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return email.test(value);
  };

  const validateContact = (value) => {
    let no = /^[0-9]\d{9}$/;
    return no.test(value);
  };

   const validatePIN = (value) => {
    let pin = /^[0-9]\d{5}$/;
    console.log("PIN Valid   ", String(value).length);
    return pin.test(value);
  }; 

  const createAlertHandler = (type) => {
    switch (type) {
      case "error":
        common.showAlertMsg(
          "ERROR",
          Strings.invitation.alert.somethingWrong,
          "danger",
          3000
        );
        break;
      case "imageError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.imageError,
          "warning",
          3000
        );
        break;
      case "familyNameError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.familyNameError,
          "warning",
          3000
        );
        break;
      case "familyNameErr":
       common.showAlertMsg(
         "Warning",
         Strings.invitation.alert.familyNameErr,
         "warning",
         3000
       );
       break;
      case "contactError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.contactError,
          "warning",
          3000
        );
        break;      
      case "PINError":
        common.showAlertMsg(
          "Warning",
          Strings.invitation.alert.pinError,
          "warning",
          3000
        );
        break;       
    }
  };

    function validate(familyData) {
      console.log("ADD FAMILY VALIDATION- ", familyData);
    if (!familyData.FamilyName) {
      createAlertHandler("familyNameError");
    } else if (!validateFamilyName(familyData.FamilyName)) {
      createAlertHandler("familyNameErr");
    // } else if (!validateContact(familyData.Mobile)) {
    //   createAlertHandler("contactError");
    } else if (!validatePIN(familyData.PIN)) {
      createAlertHandler("PINError");
    } else if (validatePIN((familyData.PIN).length<6)) {
      createAlertHandler("PINError");
    } else if (!familyData.FamilyAvatarID) {
      createAlertHandler("imageError");
    } else {
      console.log("IMAGEPATH---  ", familyData.FamilyAvatarID);
    //  familyData.FamilyAvatarID = AvatarID;    
        console.log("ADD FAMILY");
        createFamilyData(userData, familyData);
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

  // Handlers for purchase modal
  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };
  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };
  const handleSetGiftCode = (code) => {
    setGiftCode(code);
  };

  const handleContinue = () => {   
    setShowPurchaseModal(true);
  };

  const handleCancel = () => {
    setShowPurchaseModal(false);
    navigation.navigate("HomeScreen");
  };

  const  createUserFamily = async (userData) => {
    try {
      console.log("🚀 ~ createUserFamily ");
      userData.Email = userData.Email.toLowerCase();

      const response = await coreService.createUserFamily(userData, null, null);

      if (response?.data?.success) {
        console.log("User family created successfully");
        const credential = {
          Email: userData.Email,
          Password: userData.Password,
        };
        await submitLogin(credential);
      }
    } catch (error) {
      console.log("🚀 ~ createUserFamily ~ error:", error);

      if (error?.response) {
        const errorMsg =
          error.response?.data?.error || "Unexpected error occurred.";
        if (error.response.status === 409) {
          await common.showCustomMsg(
            "Warning",
            "An account with this email already exists. Please login instead.",
            "warning",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
        } else {
          common.showAlertMsg("ERROR", errorMsg, "warning", 3000);
          await common.showCustomMsg(
            "Caution",
            `${error.message}`,
            "danger",
            3000,
            (ScreenWidth * 9) / 10,
            12,
            "center"
          );
        }
      } else {
        await common.showCustomMsg(
          "Caution!",
          `Network error or unexpected issue occurred!`,
          "danger",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }
    }
  };

  
  const createFamilyData = async (userData, familyData) => {
    try {
      var response = await coreService.createReaderOwnFamily(
        userData,
        familyData,
        token
      );
        if (response?.data?.success) {
        console.log("User family created successfully");
        await cleanUserStorage();        
        await ReloadFamilyData();        
      }
    } catch (error) {
      if (error.response.status !== 200) {
        common.showAlertMsg(
          "ERROR createFamilyData",
          error.response.data.error,
          "warning",
          3000
        );
      }
    }
  };

  var cleanUserStorage = async () => {                                         // logout: Clean all family data
      try {
        await common.removeKey("FamilyDetails");
        await common.removeKey("FamilyAdminData");
        await common.removeKey("FamilyConnections");
        await common.removeKey("SubscriptionCartData", []);
        await common.removeKey("FamilySubscription", []);
        await common.removeKey("FamilyTokens", []);
        // await common.removeKey("ChildrenData");
        // await common.removeKey("LoggedUser");
        // await common.removeKey("LoggedUserData");
        // await common.removeKey("CartData", []);
        
        await cleanBookStorage();
      } catch (err) {
        console.log("Error-", err);
      }
    };

  var cleanBookStorage = async () => {
    await coreService.getAllBooks().then((res) => {
      res.filter(async (obj) => {
        var pagesLocalFolder =
          "file://" +
          RNBackgroundDownloader.directories.documents +
          config.BookPhotos +
          obj.ImagePath +
          "/" +
          obj.Name;
        // console.log(pagesLocalFolder);
        await RNFS.exists(pagesLocalFolder).then((exists) => {
          //console.log("searchin for this", exists);
          if (exists) {
            RNFS.unlink(pagesLocalFolder);
          }
        });
      });
    });
  };
  const ReloadFamilyData = async () => {
    try {
      Keyboard.dismiss();
      console.log("-----------------------token - ", token);
      // await coreService
      //   .submitLogin(credential)
      //   .then((res) => {
      //     console.log("-----------------------submitLogin - ", res.data);
          coreService
            .getLoggedInUserData(token)
            .then(async (resUserData) => {
              console.log("------------------------------LoggedUserData UPDATED- ", resUserData.data);
              await getFamiliesList(token, resUserData.data[0].UserID);
              await getFamilyDetails(
                token,
                resUserData.data[0].FamilyID
              );
              await getFamilyAdmin(
                token,
                resUserData.data[0].FamilyID
              );
              await getDefaultFamilyData(token);
              await getFamilyTokenData(
                token,
                resUserData.data[0].FamilyID
              );
              //SET LOGGED USER
             // common.setAsyncVal("LoggedUser", res.data);
             if(resUserData.data[0]){
               await common.setAsyncVal("LoggedUserData", resUserData.data[0]);
             }
              setShowSuccessModal(true);
              
              await common.showCustomMsg(
                "Upgrade successful",
                `${Strings.notification_msg.BecameAdmin}`,
                "success",
                3000,
                (ScreenWidth * 9) / 10,
                12,
                "center"
              );
            })
            .catch(async (err) => {
              console.log("AUTO LOGIN PROBLEM 1->", err);
              await common.showCustomMsg(
                "Warning!",
                `${Strings.notification_msg.signup_error}`,
                "danger",
                3000,
                (ScreenWidth * 9) / 10,
                12,
                "center"
              );
              //await logout();
            });       
    } catch (error) {
      console.log("AUTO LOGIN PROBLEM 3 ->", error);
      await common.showCustomMsg(
        "Warning!",
        `${Strings.notification_msg.signup_error}`,
        "danger",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
      //await logout();
    }
  };

    const getFamiliesList = async (Token, UserID) => {
      try {
        await coreService.getFamilyList(Token, UserID).then((res) => {
          // setFamilyList(res.data);
          common.setAsyncVal("FamilyConnections", res.data);
        });
      } catch (err) {
        console.log("ERROR LOGIN - getFamiliesList :  " + err);
        common.callWriteLog(err, "LOGIN - getFamiliesList");
      }
    };
  
    const getFamilyDetails = async (Token, FamilyID) => {
      try {
        await coreService.getFamilyDetails(Token, FamilyID).then((res) => {
          common.setAsyncVal("CompleteFamilyDetail", res.data);
          const filteredFamily = res.data.filter((obj) => obj.IsACTIVE == 1);
          setFamilyDetails(res.data);
          common.setAsyncVal("FamilyDetails", filteredFamily);
        });
      } catch (err) {
        console.log("ERROR LOGIN - getFamilyDetails :  " + err);
        common.callWriteLog(err, "LOGIN - getFamilyDetails");
      }
    };
  
    const getDefaultFamilyData = async (Token) => {
      try {
        await coreService.getDefaultFamilyData(Token).then((res) => {
          common.setAsyncVal("DefaultFamilyData", res.data[0]);
        });
      } catch (err) {
        console.log("ERROR LOGIN - DefaultFamilyData :  " + err);
        common.callWriteLog(err, "LOGIN - DefaultFamilyData");
      }
    };
  
    const getFamilyAdmin = async (Token, FamilyID) => {
      try {
        await coreService.getFamily(Token, FamilyID).then((res) => {
          setFamilyAdmin(res.data[0]);
          if (res.data[0]) {
            common.setAsyncVal("FamilyAdminData", res.data[0]);
          }
        });
      } catch (err) {
        console.log("ERROR LOGIN - getFamilyAdmin :" + err);
        common.callWriteLog(err, "LOGIN - getFamilyAdmin");
      }
    };
  
    const getFamilyTokenData = async (token, familyID) => {
      await coreService
        .getSubscribedFamilyTokens(token, familyID)
        .then(async (tokens) => {
          if (tokens.data.length > 0) {
            common.setAsyncVal("FamilyTokens", tokens.data.length);
            console.log(
              "FamilyTokens OF FAMILYID- ",
              familyID + "   " + tokens.data.length
            );
          }
          await coreService
            .getFamilyTokensCountOnSubs(token, familyID)
            .then((count) => {
              if (count.data[0]) {
                //console.log("TOKEN COUNT OF FAMILYID- ", familyID +"   "+JSON.stringify(count.data));
                common.setAsyncVal("FamilySubscription", count.data[0]);
              }
            });
        });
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

  const handleSelectAvatar = async (newAvatarId) => {
    if (newAvatarId) {
      setFamilyData((prev) => ({ ...prev, FamilyAvatarID: newAvatarId }));
      route.params.AvatarID = newAvatarId;
    }
    setIsAvatarSheetVisible(false);
  };

    function renderAvatar() {
          const currentAvatarId = familyData.FamilyAvatarID;
          const hasAvatar = currentAvatarId && currentAvatarId !== "";
          
          return (
            <View style={{ width: "100%", alignItems: "center" }}>
              <View style={styles.profileCard}>
                <TouchableOpacity
                  style={{ alignSelf: "center" }}
                  onPress={() => setIsAvatarSheetVisible(true)}
                >
                  {hasAvatar ? (
                    <Image
                      source={{ uri: userImagePath + currentAvatarId }}
                      style={styles.profileImage}
                    />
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
          <Heading heading={screenHeading} onBack={onBack}/>          
          <View style={styles.containerView}>
          <View>
            {renderAvatar()}            
            <Text style={styles.label}>Full name*</Text>
            <TextInput
              style={[
                styles.input,
                // errors?.name?.length > 0 && styles.errorFocusedInput,
                // !errors.name && styles.focusedInput,
              ]}
              placeholder= "User name"
              defaultValue={userData.FullName}
              editable= {false}
              placeholderTextColor={COLORS.newUI.grey}                   
            />
            {errors?.name && <Text style={styles.error}>{errors.name}</Text>}

            <Text style={styles.label}>Email address*</Text>            
            <View style={styles.inputContainer}>
              {/* Icon inside the input */}
              <Ionicons name='mail-outline' size={20} color="#666" style={styles.icon} />
        
              {/* Actual input */}
              <TextInput
                style={styles.textInputEmail}
                defaultValue={userData.Email}
                editable= {false}
                placeholder="Email address"
                placeholderTextColor={COLORS.newUI.grey}
                // keyboardType="email-address"
                // value={userData.Email}              
                // autoCapitalize="none"
              />
            </View>
            {errors?.name && <Text style={styles.error}>{errors.name}</Text>}
            
            <Text style={styles.label}>Family display name*</Text>
            <TextInput
              style={[
                styles.input,
              //   errors?.email?.length > 0 && styles.errorFocusedInput,
              //  !errors.email && styles.focusedInput,
              ]}
              placeholder="Type your family name"
              placeholderTextColor={COLORS.newUI.grey}
            //  defaultValue={myFamilyData.FamilyName}
              onChangeText={(value) =>
                setFamilyData({ ...familyData, FamilyName: value })
              }            
            />
            {errors.email && <Text style={styles.error}>{errors.email}</Text>}            

            <Text style={styles.label}>Phone number</Text>
            <TextInput
               style={styles.input}
               placeholder="Type your phone number"
               defaultValue={userData.Mobile}
               placeholderTextColor={COLORS.newUI.grey}
               disableFullscreenUI={true}
               textContentType="telephoneNumber"
               maxLength={10}
               keyboardType="phone-pad"
               returnKeyType="done"
               onChangeText={(text) =>{
                 setFamilyData({ ...familyData, Mobile: text });
               }}
             />
           
            {errors?.name && <Text style={styles.error}>{errors.name}</Text>}

            <Text style={styles.label}>Parental code*</Text>
            <TextInput
              style={[
                styles.input,
              //   errors?.name?.length > 0 && styles.errorFocusedInput,
              //  !errors.name && styles.focusedInput,
              ]}
              placeholder="Create your parental code"
              placeholderTextColor={COLORS.newUI.grey}
            //  defaultValue={myFamilyData.PIN}
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={(value) =>
                setFamilyData({ ...familyData, PIN: value })
              }              
            />
            {errors?.name && <Text style={styles.error}>{errors.name}</Text>}               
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
           <BottomSheet
            isVisible={isAvatarSheetVisible}
            onClose={() => setIsAvatarSheetVisible(false)}
           >
            <AddFamilyDetailsBottomSheet
              onSelectAvatar={handleSelectAvatar}
              onGalleryImage={selectFromGallery}
              onCameraImage={cameraLaunch}
              sheetTitle={"Add Family Image"}
              editingAvatar= {null}
            />
          </BottomSheet>
           </View>
           <SuccessModal
             visible={showSuccessModal}
             onContinue={handleContinue}
             onCancel={handleCancel}
           />
           {showPurchaseModal && (
          <PurchaseSubscriptionModal
            visible={showPurchaseModal}
            onClose={() => setShowPurchaseModal(false)}
            navigationScreen={"HomeScreen"}
            selectedSubscription={selectedSubscription}
            subscriptionData={subscriptionData}
            giftCode={giftCode}
            handleSetGiftCode={handleSetGiftCode}
            handleSetSubscriptionData={handleSetSubscriptionData}
            handleSetSelectedSubscription={handleSetSelectedSubscription}
          />
        )}
        </KeyboardAwareScrollView>
        </SafeAreaView>
       
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default AddFamilyProfile;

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
   profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    //marginBottom: 20,
    alignSelf: "center",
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
    alignSelf: "flex-start"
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
  },
  icon: {
    marginRight: 8,
  },
   icon2: {        
    alignSelf: 'flex-end',
    marginBottom: 28,
    marginLeft: isTablet() ? 100 : 20
  },
  textInputEmail: {
    flex: 1,
    fontSize: 16,
  },
   iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
   // backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    // marginBottom: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    shadowColor: '#A0A0A0',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
   // elevation: 5,
  },
  contentContainer: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',    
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
