import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ImageBackground,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import _ from "underscore";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, SIZES, icons } from "../../constants";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { isTablet } from "../../utils/responsive";
import { typography } from "../../constants/theme/theme";
import coreService from "../../services/coreService";
import common from "../../services/common";
import config from "../../config.json";
import Strings from "../../services/strings";
import Heading from "../../components/Heading";
import DeleteDialog from "../../components/DeleteDialog";

const ConnectedFamilies = ({}) => { 
  var [adminView, setAdminView] = useState(false);

  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [token, setToken] = useState([]);
  const [userID, setUserID] = useState([]);
  const [familyID, setFamilyID] = useState([]);
  const [loggedUser, setLoggedUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [deviceResolution, setDeviceResolution] = useState(null);
  const [familyData, setFamilyData] = useState([]);
  const [familyList, setFamilyList] = useState([]); // from FamilyDetail API
  const [familyAdminData, setFamilyAdminData] = useState([]); // from Family API    
  const [myFamilyID, setMyFamilyID] = useState();  
  const [otherFamily, setOtherFamily] = useState([]);
  const [childrenList, setChildrenList] = useState([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [familyToDelete, setFamilyToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const screenHeading = Strings.familyDetailsFlow.familyDetails.text3+ " "+ Strings.familyDetailsFlow.familyDetails.text33;
  const userImagePath = config.rapidServerPath + config.UserImagePath;  
  const [childFamilyData, setChildFamilyData] = useState({
    FamilyDetailsID: "",
    MemberUserID: "",
    FullName: "",
    NickName: "",
    FamilyID: "",
    isAdmin: 0,
    isReader: 0,
    isChildren: 0,
    AvatarID: "",
    IsACTIVE: "0",
  });  

    useEffect(() => {
      fetchData();
    }, []);
  
    async function fetchData() {
      const [
        loggedUser,
        loggedUserData,
        resolution,
      ] = await Promise.all([
        common.getAsyncVal("LoggedUser"),
        common.getAsyncVal("LoggedUserData"),
        common.getAsyncVal("RESOLUTION"),     
      ]);
      setLoggedUser(loggedUser);
      setUserData(loggedUserData);
      setToken(loggedUser.token);
      setDeviceResolution(resolution);
  
      await getLoggedInUser();
    }

  useFocusEffect(
     React.useCallback(() => {
       getLoggedInUser();
     }, [])
   ); 

   const getLoggedInUser = async () => {
     try {
       setIsLoading(true);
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
           setLoggedUser(loggedUser);
           setUserData(loggedUserData);
           setFamilyID(loggedUserData.FamilyID);
           setUserID(loggedUserData.UserID);       
           setDeviceResolution(resolution);
           setFamilyAdminData(familyAdminData);
       
       //await getLatestUserData(loggedUser.token);
       if (loggedUserData) {
          if (loggedUserData.UserID == familyAdminData.FamilyAdminID) {
           adminView = true;
           setAdminView(true);
         }
         await callFamilyData(loggedUser.token, loggedUserData);
         console.log("FAMILY LIST- ", otherFamily);
       } else {
         common.showAlertMsg(
           "No Family Found",
            Strings.familyDetailsFlow.familyDetails.text9,
           "warning",
           2000
         );
       }
     } catch (err) {
       console.log("ERROR :" + err);
     } finally {
       setIsLoading(false);
     }
   };
 
  async function callFamilyData(token, loggedUserData) {
   await getFamily(token, loggedUserData.UserID, loggedUserData.FamilyID);
   await getFamilyConnections(token, loggedUserData.UserID, loggedUserData.FamilyID);
   console.log("ADMIN VIEW-  ", adminView);
   await getFamiliesList(token, loggedUserData.UserID, loggedUserData.FamilyID);
   } 
  
  //  const getLatestUserData = async (Token) => {
  //    try {
  //     await coreService.getLoggedInUserData(Token)
  //      .then(async (resUserData) => {
  //      await common.setAsyncVal("LoggedUserData", resUserData.data[0]);
  //      setUserData(resUserData.data[0]);
  //     }
  //  );
  //    } catch (err) {
  //      console.log("ERROR :" + err);
  //    }
  // };
 
   const getFamily = async (Token, UserID, FamilyID) => {
     try {
      await coreService.getFamily(Token, FamilyID)
       .then(async (apiResponse) => {
       setFamilyAdminData(apiResponse.data[0]);
       console.log("FamilyAdminData- ", apiResponse.data[0]);
       await common.setAsyncVal("FamilyAdminData", apiResponse.data[0]);
       if (UserID == apiResponse.data[0].FamilyAdminID) {
         adminView = true;
         setAdminView(true);
       }
     });
     } catch (err) {
       console.log("ERROR :" + err);
     }
   };
 
   const getFamilyConnections = async (Token, UserID, FamilyID) => {
     try {
       var fCMemberItem;
       await coreService.getFamilyConnections(Token, UserID)
       .then((apiResponse) => {
        
       const familyConnections = apiResponse.data;
       console.log("CHILD ITEM- ", familyConnections[0]);
       setFamilyData(familyConnections);
       adminView ? 
       fCMemberItem = familyConnections.filter((familyConnections) => familyConnections.FamilyID != FamilyID)
       :
       fCMemberItem = apiResponse.data;
       setChildrenList(fCMemberItem);
       });
     } catch (err) {
       console.log("ERROR :" + err);
     }
   };
 
  const getFamiliesList = async (Token, UserID, FamilyID) => {
     try {
       await coreService.getFamilyList(Token, UserID)
       .then(async (apiResponse) => {
       const familyList = apiResponse.data;
       setFamilyList(familyList);
       console.log("FamilyConnections- ", familyList);
       if ( familyList && familyList.length>0 ){
          await common.setAsyncVal("FamilyConnections", familyList);
          adminView ? 
          // var newFamily = familyList.filter(
          //   (familyList) => familyList.FamilyID != FamilyID);
          setOtherFamily(familyList.filter((familyList) => familyList.FamilyID != FamilyID))
          :
          setOtherFamily(familyList);
       }
       else {
         setTimeout(() => {
           common.showAlertMsg(
             "No Family Found",
              Strings.familyDetailsFlow.familyDetails.text09,
             "warning",
             3000
           );
 
          // navigation.navigate("MultiStepperFamily");               // Added fix for item 208
         }, 3000);
 
         console.log("Create Reader's Family--  ", userData);
       }
     });
     } catch (err) {
       console.log("ERROR :" + err);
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
  
  const deleteItem = async (item, isFamily ) => {    
      try {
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
          childFamilyData, 0
        );
        if (responseUpdateFamily.data.success === true) {
          console.log( "Deleted Data   ---", responseUpdateFamily.data.data );            
          await deleteUserReq(token, item.FamilyID, userID);     
       
          await common.showAlertMsg(
            "Updated",
            "Family Deleted Successfully",
            "success",
            2000
          );          
        }
        if (responseUpdateFamily.data.success === true && isFamily){         
          await getFamilyConnections(token, userID, familyID);         
          await getFamiliesList(token, userID, familyID);          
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

  // Function to handle family deletion
  const handleDeleteFamily = (family) => {
    setFamilyToDelete(family);
    setShowDeleteDialog(true);
  };

  // Function to confirm family deletion
  const confirmDeleteFamily = async () => {
    if (familyToDelete) {
      try {
        setShowDeleteDialog(false);
        await deleteItem(familyToDelete, true);        
        setFamilyToDelete(null);
      } catch (err) {
        console.log("ERROR in confirmDeleteFamily :" + err);
      }
    }
  };

  // Function to get suitable image for children
  function suitableImage(item) {       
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

  // Function to get suitable family image
  function suitableFamilyImage(item) {   
    var pic = null, userPhoto;
    if (item &&
      item.FamilyAvatarID != 1 &&
      item.FamilyAvatarID != null
    ) {
      pic = userImagePath + item.FamilyAvatarID;
      userPhoto = { uri: pic };
    } else {
      userPhoto = icons.family_icon;
    }
    return userPhoto;
  }

  const onBack = () => {
    navigation.goBack();
  }; 

function FamilyConnReq() {
    var headerData = _.keys(
      _.countBy(otherFamily, function (otherFamily) {
        return otherFamily.FamilyName;
      })
    );

  return (
    <View style={styles.familyConnReqContainer}>
      <View style={styles.familyConnReqContent}>      
       
        {/* Family List */}
        {headerData.map((familyName) => {
          const familyData = _.filter(familyList, (o) => o.FamilyName === familyName)[0];
          const familyKids = _.filter(childrenList, (o) => o.FamilyName === familyName);
          
          return (
            <View 
              key={familyName} 
              style={styles.familyCardContainer}
            >
              {/* Family Header */}
              <View style={styles.familyHeaderContainer}>
                <Text style={styles.familyNameText}>
                  {familyName}
                </Text>
                
                {/* Family Avatar */}
                <Image
                  source={
                    familyData?.FamilyAvatarID
                      ? { uri: userImagePath + familyData.FamilyAvatarID }
                      : suitableFamilyImage()
                  }
                  style={styles.familyAvatarImage}
                />
              </View>

              {/* Kids Section */}
              <View style={styles.kidsSectionContainer}>
                <Text style={styles.kidsHeadingText}>
                  Kids
                </Text>            
                
                <View style={styles.dottedLine} />                
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.kidsCardsContainer}
                  style={styles.kidsScrollView}
                >
                  {familyKids.map((kid, kidIndex) => (
                    <View 
                      key={kidIndex}
                      style={styles.kidCard}
                    >
                      <Image
                        source={
                          (kid.AvatarID == "1" || kid.AvatarID == null)
                            ? suitableImage()
                            : { uri: userImagePath + kid.AvatarID }
                        }
                        resizeMode="cover"
                        style={styles.kidAvatarImage}
                      />
                      <Text style={styles.kidNameText}>
                        {kid.FullName}
                      </Text>
                      <Text style={styles.kidAgeText}>
                        {kid.UserAge ? kid.UserAge + " years" : ""}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>

              {/* Delete Family Button */}
              <TouchableOpacity
                style={styles.deleteFamilyButton}
                onPress={() => {                 
                  handleDeleteFamily(familyData);
                }}
              >
                <Text style={styles.deleteFamilyButtonText}>
                  Delete family
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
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
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.inner_container}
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
            <Heading heading={screenHeading} onBack={onBack} />           
          
            {isLoading ? (
              <View style={styles.greenBirdContainer}>
                <View style={styles.greenBirdCircle}>
                  <Image
                    source={icons.green_bird}
                    style={styles.greenBirdIcon}
                  />
                </View>
              </View>
            ) : otherFamily.length > 0 ? (
              <View>{FamilyConnReq()}</View>
            ) : (
              <View style={styles.noFamilyContainer}>
                <Text style={styles.noFamilyText}>{Strings.familyDetailsFlow.familyDetails.text8}</Text>
                <Text style={styles.noFamilySubText}>{Strings.familyDetailsFlow.familyDetails.text9}</Text>
              </View>
            )}
          </View>
        </ScrollView>
        { !adminView ? 
        <View style= {{margin: 20}} >
           <Text style={styles.bottomText}>{Strings.familyDetailsFlow.familyDetails.text6}</Text>
           <Text style={[styles.bottomText, {marginBottom: 16}]}>{Strings.familyDetailsFlow.familyDetails.text7}</Text>
           <TouchableOpacity
             style={[!isLandscape ? styles.btn_family : styles.btn_family_landscape]}
             activeOpacity={0.8}
             onPress={() => navigation.navigate("AddFamilyProfile", 
                         {
                           userItem: userData,
                           flag: "ADD",
                         //  FamilyReaders: []
                         }
                       )} >
             <Text style={styles.btnText}>Setup family</Text>
          </TouchableOpacity>  
        </View>  
        : <></> 
        }
        </SafeAreaView>
        
      </ImageBackground>

      {/* Delete Family Dialog */}
      <DeleteDialog
        visible={showDeleteDialog}
        title="Delete Family!"
        description="Are you sure you want to delete this family connection?"
        onCancel={() => setShowDeleteDialog(false)}
        onDelete={confirmDeleteFamily}
        cancelText="Cancel"
        deleteText="Delete Family"
      />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
  title: { fontSize: 16, fontFamily: typography.fontFamily.bold, color: COLORS.black, marginBottom: 8, marginTop: 16, alignSelf: "center" },
  bg_img: {
    flex: 1,
    width: "100%",
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "100%",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "100%",
  },
  space: {
    marginTop: 16,
  },
  header: {
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  headContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center"
  },
  editButton: {    
    alignSelf: "flex-end",
    marginTop: 10,
  },
  editImg: {
    width: 15,
    height: 15,
  },
  profileIconContainer: {
    alignItems: "center",
    paddingBottom: 10,
  },
  profileIcon: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: "#f0f8ff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#e3f2fd",
  },
  familyImg: {
    width: 60,
    height: 60,
    borderRadius: 99,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 99,
  },
  fieldsContainer: {
    padding: 12,
  },
  infoContainer: {
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 8,
    marginHorizontal: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoContainerFam: {
    width: isTablet() ? 550 : 250,
  },
  infoContainerCR: {
    width: isTablet() ? 260 : 125,  
    marginHorizontal: 12,   
  },
  infoContainerAge: {
    width: isTablet() ? 545 : 275,
  },
  fieldHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  fieldIcon: {
    marginRight: 10,
  },
  fieldLabel: {
    fontSize: 14,
    color: "#666768",
    fontWeight: "400",
  },
  fieldValue: {
    fontSize: 16,
    color: "#1A1A1D",
    fontWeight: "600",
  },
  userItem: {  
    borderRadius: SIZES.radius,
    padding: SIZES.paddingLow,
  },
  imageInfoContainer: {   
    alignItems: 'center',
  },
  imageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    marginRight: SIZES.margin,
  },
  userImage: {
    width: '100%',
    height: '100%',
  },
  infoFieldsContainer: {
    flex: 1,
    alignItems: "center"
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ageRow: {
    flexDirection: 'row',
  },
  btn_outline: {
    marginTop: 8,   
    marginBottom: 24, 
    borderWidth: 1,
    borderColor: "#38ABFE",
    height: 56,
    width: isTablet() ? 620 : 340,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  buttonText: {
    color: "#38ABFE",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  icon: {
    color: "#38ABFE",
    marginRight: 8
  },
  btnView: {
    flexDirection: "row", 
    alignItems: "center"
  },
  horizontal_line: {
    borderBottomWidth: 1,
    borderColor: COLORS.placeholderText,
    borderStyle: "dashed",
    marginTop: 24,
    marginBottom: 24,
  },
  btn_family: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  btn_family_landscape: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
   btnText: { ...FONTS.h3_1, color: COLORS.white },
   bottomText: { 
       fontSize: isTablet() ? 18 : 16, 
       fontFamily: typography.fontFamilySecondary.semibold, 
       color: COLORS.black, 
       alignSelf: "center",
       textAlign: "center",
       paddingHorizontal: isTablet() ? 40 : 20,
     },
  // FamilyConnReq styles
  familyConnReqContainer: {
    flex: 1,
    marginTop: 24
  },
  familyConnReqContent: {
    paddingHorizontal: SIZES.paddingLow,
  },
  familyCardContainer: {
    backgroundColor: "#EBF7FF",
    borderRadius: 12,
    padding: isTablet() ? 32 : 20,
    marginBottom: 20,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    maxWidth: isTablet() ? 800 : "100%",
    alignSelf: "center",
    width: "100%",
  },
  familyHeaderContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  familyNameText: {
    ...FONTS.h2_1,
    color: "#1A1A1D",
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
    fontFamily: "Inter",
  },
  familyAvatarImage: {
    width: isTablet() ? 120 : 100,
    height: isTablet() ? 120 : 100,
    borderRadius: isTablet() ? 60 : 50,
    marginBottom: 16,
  },
  kidsSectionContainer: {
    marginBottom: 24,
  },
  kidsHeadingText: {
    ...FONTS.h3,
    color: COLORS.darkGray,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  dottedLine: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightBlue,
    borderStyle: 'dashed',
    marginBottom: 16,
    marginHorizontal: 20,
  },
  kidsScrollView: {
    width: '100%',
  },
  kidsCardsContainer: {
    flexDirection: 'row',
    paddingHorizontal: isTablet() ? 20 : 16,
    gap: isTablet() ? 16 : 12,
    alignItems: 'center',
  },
  kidCard: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: isTablet() ? 16 : 12,
    borderRadius: 12,
    minWidth: isTablet() ? 170 : 151.5,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  kidAvatarImage: {
    width: isTablet() ? 100 : 80,
    height: isTablet() ? 100 : 80,
    borderRadius: isTablet() ? 50 : 40,
    marginBottom: 8,
  },
  kidNameText: {
    ...FONTS.body3,
    color: COLORS.darkGray,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  kidAgeText: {
    ...FONTS.body4,
    color: COLORS.darkGray,
    textAlign: "center",
  },
  deleteFamilyButton: {
    backgroundColor: "#FF4747",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteFamilyButtonText: {
    ...FONTS.body3,
    color: COLORS.white,
    fontWeight: "bold",
    textAlign: "center",
  },
  noFamilyContainer: {
    alignItems: "center",    
    paddingTop: isTablet() ? 150 : 50,
  },
  noFamilyText: {
    fontSize: isTablet() ? 18 : 16,
    color: COLORS.placeholderText,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  noFamilySubText: {
    fontSize: isTablet() ? 14 : 12,
    paddingTop: isTablet() ? 20 : 10,
    color: COLORS.placeholderText,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  greenBirdContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 0,
  },
  greenBirdCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  greenBirdIcon: {
    width: 56,
    height: 42,
    resizeMode: "contain",
  },
});

export default ConnectedFamilies;
