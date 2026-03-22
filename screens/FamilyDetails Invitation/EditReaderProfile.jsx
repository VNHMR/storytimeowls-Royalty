import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import { Image } from "react-native-elements";
import { TextInput } from "react-native-gesture-handler";
import { typography } from "../../constants/theme/theme";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import coreService from "../../services/coreService";
import config from "../../config.json";
import common from "../../services/common";
import Strings from "../../services/strings";
import { isTablet } from "../../utils/responsive";
import Heading from "../../components/Heading";
import DeleteDialog from "../../components/DeleteDialog";

const EditReaderProfile = ({ route }) => {
  var [adminView, setAdminView] = useState(false);
  var [isAdminSelected, setIsAdminSelected] = useState(false);
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const { userItem } = route.params;
  const [token, setToken] = useState();
  //const [familyAdminData, setFamilyAdminData] = useState([]);
  const screenHeading = Strings.familyDetailsFlow.familyDetails.title1;  
  const userImagePath = config.rapidServerPath + config.UserImagePath;

  // UI state for reader profile form
  const fullName = userItem.FullName;
  var [nickName, setNickName] = useState(userItem.NickName && userItem.NickName != "null" ? userItem.NickName : "");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [nickNameError, setNickNameError] = useState(false);  
  const [readerFamilyData, setReaderFamilyData] = useState({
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
          if (userItem) { 
            getReaderUserData(userItem.MemberUserID);
          }    
          const [
                       loggedUser,
                       loggedUserData,
                       resolution,
                       familyAdminData
                     ] = await Promise.all([
                       common.getAsyncVal("LoggedUser"),
                       common.getAsyncVal("LoggedUserData"),
                       common.getAsyncVal("RESOLUTION"),   
                       common.getAsyncVal("FamilyAdminData")
                     ]);
          setToken(loggedUser.token);
        
          if(loggedUserData.UserID == familyAdminData.FamilyAdminID){              
               adminView = true;
               setAdminView(true);
          }    
          
          if( userItem.MemberUserID == familyAdminData.FamilyAdminID){
             isAdminSelected = true,
             setIsAdminSelected(true);
          }
        }
        fetchData();
      }, []);
 
    const getReaderUserData = async (userId) => {
        try {
          await coreService.getUserOnID(userId)
            .then((res) => {
              setAllData(res.data[0], userItem);              
            })
            .catch((err) => console.log(err));
        } catch (err) {
          console.log("ERROR :" + err);
        }
      };

    function setAllData(readerUserData, familyDetails) {
    setReaderFamilyData({
      FamilyDetailsID: familyDetails.FamilyDetailsID,
      MemberUserID: familyDetails.MemberUserID,
      FullName: familyDetails.FullName,
      NickName: nickName,
      FamilyID: familyDetails.FamilyID,
      AvatarID: readerUserData.AvatarID,
      isAdmin: familyDetails.IsAdmin,
      isReader: familyDetails.IsReader,
      isChildren: familyDetails.IsChildren,
      EMail: familyDetails.EMail,
      IsActive: familyDetails.IsACTIVE,
    });
  }
  
  const updateFamilyDetail = async (readerFamilyData) => {
    try {
      (readerFamilyData.NickName = nickName);
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token, readerFamilyData );
      if (responseUpdateFamily.data.success === true) {        
          common.showAlertMsg(
            "Update",
            "Data Updated Successfully.",
            "success",
            2000
          );      
        console.log(
          "Updated Family Data   ---",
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

  const handleDeleteReader = async () => {
    try {
      console.log("-------------------------------handleDeleteReader - ", userItem);      
      deleteItem(userItem);  
    //  setShowDeleteDialog(false);    
    } catch (error) {
      console.log(error);
      common.showAlertMsg("ERROR", Strings.invitation.alert.somethingWrong, "warning", 3000);
    }
  };

  const deleteUserReq = async (token, familyID, userID, isChild) => {
        try {      
          await coreService.updateDelUserReqStatus(token, familyID, userID, isChild)
          .then((res) => {
            console.log("res : " + JSON.stringify(res.data));
          });
       
        } catch (err) {
          console.log("ERROR :" + err);
        }
  };   
  
  const deleteItem = async (item) => {
    try {         
      (readerFamilyData.FamilyDetailsID = item.FamilyDetailsID),
        (readerFamilyData.MemberUserID = item.MemberUserID),
        (readerFamilyData.FullName = item.FullName),
        (readerFamilyData.FamilyID = item.FamilyID),
        (readerFamilyData.NickName = item.NickName),
        (readerFamilyData.IsACTIVE = 0),
        (readerFamilyData.isAdmin = 0),
        (readerFamilyData.isReader = item.IsReader),
        (readerFamilyData.isChildren = item.IsChildren);
         
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token, readerFamilyData, 0 );
        console.log( "UPDATED Data   ---", responseUpdateFamily.data );
      if (responseUpdateFamily.data.success === true) {
        console.log( "Deleted Data   ---", responseUpdateFamily.data.data );
        await deleteUserReq(token, item.FamilyID, item.MemberUserID);
      
      console.log("---------------------------After deleteUserReq---------------------");
        await common.showAlertMsg(
          "Updated",
          "Deleted Successfully",
          "success",
          2000
        );          
        //await getFamilyDetails(loggedUser.token, userData.FamilyID);
        navigation.navigate('FamilyTreeProfiles');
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
   
   const onBack = async() => {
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
   
  const validateNickName = (value) => {
    // Single word, alphabetic only, at least 3 characters
    const pattern = /^[A-Za-z ']{3,40}$/;
    return pattern.test(value.trim());
  };

  const createAlertHandler = (type) => {
     switch (type) {         
       case "nickNameErr":
         common.showAlertMsg(
           "Warning",
           Strings.invitation.alert.nickNameError,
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
     }
   };

  async function validate() {
    if (!nickName) {
      createAlertHandler("nickNameErr");
    } else if (!validateNickName(nickName)) {
      createAlertHandler("nickNameError");
    } else {
      setNickNameError(false);
        await updateFamilyDetail(readerFamilyData); 
        await onBack();   
    }
  }

  function suitableImage(item){   
      var pic = null, userPhoto;
    if (
      item.AvatarID != 1 &&
      item.AvatarID != null
    ) {
      pic = userImagePath + item.AvatarID;
      userPhoto = { uri: pic };
    } else {
      userPhoto = icons.user_icon;
    }
     return userPhoto;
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
          <Heading heading={screenHeading} onBack={onBack}/>          
          <View style={styles.containerView}>
            <View style={styles.contentContainer}>
              <View style={styles.iconCircle}>
                <Image
                  resizeMode="cover"
                  source={suitableImage(userItem)}
                  style={styles.profileImage}
                />
              </View>

              <Text style={styles.input_title}>Full name</Text>
              <TextInput
                style={[styles.input, ]}
                value={fullName}
                editable={false}
              />

              <Text style={styles.input_title}>Nick name*</Text>
              <TextInput
                style={[styles.input, nickNameError ? styles.errorFocusedInput : null]}
                placeholder="Nick name"
                value={nickName}
                onChangeText={(text) => {
                  setNickName(text);
                  if (nickNameError) {
                    setNickNameError(false);
                  }
                }}
              />   
              {adminView && !isAdminSelected ? 
              <TouchableOpacity style={styles.deleteButton} onPress={() => setShowDeleteDialog(true)}>                 
                <Text style={styles.deleteText}>Delete profile</Text>
              </TouchableOpacity>
              : <></>
              }
              <TouchableOpacity style={styles.btn} 
               onPress={() => 
                 {validate()}}
                 >
                <Text style={styles.buttonText}>Save details</Text>
              </TouchableOpacity>
            </View>
           </View>
          <DeleteDialog
            visible={showDeleteDialog}
            title="Delete reader!"
            description="Are you sure you want to delete this reader ?"           
            onCancel={() => setShowDeleteDialog(false)}
            onDelete={handleDeleteReader}
          />
        </KeyboardAwareScrollView>
        </SafeAreaView>
       
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default EditReaderProfile;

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
    alignSelf: 'flex-end',
    marginBottom: 28,
    marginLeft: isTablet() ? 100 : 20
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
});
