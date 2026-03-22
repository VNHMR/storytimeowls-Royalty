import { CommonActions, useNavigation } from "@react-navigation/native";
import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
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

export default function BGPageEnd({mode}) { 
  const navigation = useNavigation();

  //   useEffect(async () => {    
  //  }, []);

  function renderText(){
    return(
    <View style={{ alignItems:"center" }}>
      <Text style={styles.textBold}>THE END</Text> 
      {mode=="Record" ?  
      <View style={{backgroundColor:COLORS.white, marginTop: 100 * hm, paddingVertical : 4 * em, paddingHorizontal: 24 * em}}>
      <View style={{flexDirection:"row", justifyContent: "center"}}>
        <Text style={{textAlign: "center", fontWeight: "800", marginRight: 4 * em }}>“Record a personal message to end your story time with your</Text>
        
      </View>
      <View style={{flexDirection:"row", marginTop: 8 * hm, justifyContent: "center"}}>
        <Text style={{textAlign: "center", fontWeight: "800", marginRight: 4 * em }}>little listener and then advance to the next page to upload your narration.”</Text>                
      </View>
    </View>
    : <></>}
    </View>
    )
  }
    return (
        <View style={ { width: W, height: H }} > 
        {renderText()}   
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
    textBold: {
     color:COLORS.white, 
     marginTop: H/3, 
     alignSelf: "center", 
     fontFamily: "Roboto-regular",
     fontSize: 70*em,
     lineHeight: 80*em,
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
    OvalShapeView: {    
      marginTop: 20,
      width: 150,
      height: 150,
     // backgroundColor: '#FF9800',
      borderRadius: 120,
      transform: [{ scaleX: 2 }],
   },
  
  });
  