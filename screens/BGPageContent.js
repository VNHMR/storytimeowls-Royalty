import { CommonActions, useNavigation } from "@react-navigation/native";
import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  FlatList,
  Platform,
  requireNativeComponent,
  ImageBackground
} from "react-native";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "../services/coreService";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import config from "../config.json";
import common from "../services/common";
import { showMessage } from "react-native-flash-message";

export default function BGPageContent({ }) {
    const bookImagePath = config.rapidServerPath + config.BookImagePath;
    const userImagePath = config.rapidServerPath + config.UserImagePath;
    const [familyDetails, setFamilyDetails] = useState([]);
    const [familyDetails2, setFamilyDetails2] = useState([]);
    var [familyAdminData, setFamilyAdminData] = useState([]); 

    useEffect(() => {
      async function fetchData() {
     var allFamilyData = await common.getAsyncVal("FamilyDetails");
   
    const familyData = allFamilyData.filter(
      (allFamilyData) =>
        allFamilyData.IsReader == 1 && allFamilyData.IsACTIVE == 1 && allFamilyData.IsAdmin == 0
    );
    setFamilyDetails(familyData);

    const familyDataCh = allFamilyData.filter(
      (allFamilyData) =>
        allFamilyData.IsChildren == 1 && allFamilyData.IsACTIVE == 1
    );
    setFamilyDetails2(familyDataCh);

  // var adminData = await common.getAsyncVal("FamilyAdminData");
   var adminData = allFamilyData.filter(
    (allFamilyData) =>
      allFamilyData.IsACTIVE == 1 && allFamilyData.IsAdmin == 1
  );
    setFamilyAdminData(adminData);
    }
    fetchData();
  }, []);

  function renderImage(item, marginAll, paddingL, size){

   // console.log("familyAdminData   ", familyAdminData);
  //  console.log("familyDetails2   ", familyDetails2);

    var pic = null, userPhoto ;
    //TODO: Avatar Code is Temporary. We have to update it after Avatar table creation
    if(item.AvatarID != 1 && item.AvatarID != null)
    {
      pic= userImagePath + item.AvatarID;
      userPhoto = {uri: pic} ;
    }
   else
    {  userPhoto = icons.family_icon;
  }
  //  console.log("userPhoto--  ", userPhoto);
//  return userPhoto;
  return (
     <TouchableOpacity
     onPress={() => console.log("User Name", item.FullName) }
     style={{
      ...Platform.select({
        ios: { zIndex: 350 },
        android: { elevation: 350 },
      })
    }}>
        <Image
        source= {userPhoto}
        style={{margin: marginAll, marginLeft: paddingL, width: size, height: size, borderRadius: size/ 2}} 
      /></TouchableOpacity>
)
  }

function renderAvatar(memberList, marginAll, paddingL, size){
    return (
        <View style={{ marginBottom: 120 * hm, alignSelf: "center"
        }}>
        {memberList.map((item, index) => (
       <View key={index}>{renderImage(item, marginAll, paddingL, size)}
       </View>
      ))}
        </View>
      );
}
   var pic= bookImagePath + "OioRB1itOXOut2e6i-dEGYaHESkiu-jxP10N8_mH/Franny Flamingo's Hat Parade/1920X1080/BG/JPG";
   // config.rapidServerPath + "/file/assets/user-photos/" + "MAh5fjoHauvH3inJV4C0iq5q_zF_YdMkY_M5bCtU";
  // console.log("PIC  ",pic);
    return (
        <View
        style={([styles.containerRow], { width: W, height: H }) }
        >
       
        <View
        style={([styles.containerRow])}>
        <ScrollView
         style={
          ([styles.containerCol], { width: W/4, marginHorizontal: 1 * em,  opacity:100 //backgroundColor: 'rgba(0,0,0,0.5)' , 
        })  } >
         {renderAvatar(familyDetails2, 45, 45, 80)}
       </ScrollView>
       <ScrollView
         style={
          ([styles.containerCol], { width: W/3, marginHorizontal: 1 * em, opacity:100 })  } >
         {renderAvatar(familyAdminData, 50, 30, 130)}
       </ScrollView>
       <ScrollView
         style={
          ([styles.containerCol], { width: W/6, marginHorizontal: 4 * em, opacity:100 })  } >
         {renderAvatar(familyDetails2, 50, 20, 60)}
       </ScrollView>
        </View>       
        </View>
      );
}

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
      backgroundColor: COLORS.royalBlue,
      padding: 21 * hm,
      width: 120 * em,
      borderRadius: SIZES.radiusLow,
      alignSelf: "center",
    },
    picker: {
      marginTop: 8 * hm,
      height: 60 * hm,
      width: 250 * em,
      color: COLORS.lightGray4,
      backgroundColor: COLORS.white,
      borderRadius: SIZES.radius,
      alignSelf: "center",
    },
    pickerItem: {
      // width: 220 * em,
      color: COLORS.black,
      backgroundColor: COLORS.white,
      fontFamily: "Roboto-regular",
      fontSize: SIZES.font,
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
      color: COLORS.white,
      textAlign: "center",
      fontWeight: "600",
    },
    text_reg: {
      fontFamily: "Roboto-regular",
      fontSize: SIZES.font,
      color: COLORS.black,
      fontWeight: "900",
    },
    containerRow: {
      // backgroundColor: COLORS.black,
      flex: 1,
      flexDirection: "row",
      flexWrap: "nowrap",
      // width: W,
      // height: H,
      // margin: 0 * em,
      // left: 0 * em,
    },
    containerCol: {
     // backgroundColor: COLORS.black,
      flex: 1,
      flexDirection: "column",
      justifyContent: "flex-start",
      alignItems: "flex-start",
      width: 250 * em,
      height: 500 * hm,
    },
  });
  
// return (
//     <View style={{ marginBottom: 120 * hm 
//     }}>
//     {familyDetails.map((item, index) => (
        
//     <Image
//     source={userPhoto}
   
//     style={{margin: SIZES.radiusLow, marginLeft: SIZES.padding3, width: 80, height: 80, borderRadius: 80/ 2}} 
//   />
//   ))}
//     </View>
//   );


// return (
//     <View style={{ marginBottom: 120 * hm 
//     }}>
//     <Image
//     source={userPhoto}
   
//     style={{marginLeft: SIZES.padding3, width: 80, height: 80, borderRadius: 80/ 2}} 
//   />
//   <Image
//   source={userPhoto}
 
//   style={{margin: SIZES.padding, marginLeft: 180, width: 80, height: 80, borderRadius: 80/ 2}} 
// />
// <Image
// source={userPhoto}

// style={{marginLeft: SIZES.padding3, width: 80, height: 80, borderRadius: 80/ 2}} 
// />
//     </View>
//   );
