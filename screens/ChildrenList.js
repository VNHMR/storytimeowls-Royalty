import React from "react";
import { useEffect, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  ScrollView,
} from "react-native";
import coreService from "../services/coreService";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
import styling from "../constants/styling";
import _ from "underscore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import common from "../services/common";
import config from "../config.json";

var token;
const ChildrenList = ({ route, navigation }) => {
  const isFocused = useIsFocused();
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [familyData, setFamilyData] = useState([]); // from FamilyDetail API
  const [familyAdminData, setFamilyAdminData] = useState([]);
  const [loggedUser, setLoggedUser] = useState([]);
  const [childItem, setChildItem] = useState([]);
  const [adminView, setAdminView] = useState(false);
  const [nickName, setNickName] = useState();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [childFamilyData, setChildFamilyData] = useState({
    FamilyDetailsID: "",
    MemberUserID: "",
    FullName: "",
    NickName: "",
    FamilyID: "",
    isAdmin: 0,
    isReader: 0,
    isChildren: 1,
    AvatarID: "",
    isActive: "1",
  });

  useEffect(() => {
    function fetchData() {
      if(isFocused) 
      {    
          getLoggedInUser();

          // To Prevent go back
          // BackHandler.addEventListener('hardwareBackPress', () => true);
          //navigation.goBack(null);
      }
    }
    fetchData();
  }, [isFocused]);

  var loggedUserData = [];

  const getLoggedInUser = async () => {
    try {
      var loggedUser = await common.getAsyncVal("LoggedUser"); 
      loggedUserData = await common.getAsyncVal("LoggedUserData"); 

      token = loggedUser.token;
     
      setLoggedUser(loggedUser);
    
      if (loggedUserData.FamilyID) {
      
        getFamilyDetails(
          loggedUser.token,
          loggedUserData.FamilyID,
          loggedUserData.UserID
        );
        
      } else {
        common.showAlertMsg("Warning", "Please create family or join other family by requesting invite.", "warning", 3000 );
      }
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  getFamilyDetails = async (Token, FamilyID, userID) => {
    try {
      var apiResponse = await coreService.getFamilyDetails(Token, FamilyID);
      const familyDetails = apiResponse.data;
      setFamilyData(familyDetails);
      

      const childItems = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
      );
     
      setChildItem(childItems);

      // Family Admin Data
      var adminData = await common.getAsyncVal("FamilyAdminData");
      setFamilyAdminData(adminData);
     
      if (userID == adminData.FamilyAdminID) {
        setAdminView(true);
      }
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const deleteItemById = (id) => {
   
    const filteredData = childItem.filter((obj) => obj.MemberUserID !== id);
   
    setChildItem(filteredData);
  };

  deleteChild = async (item) => {
    try {
      (childFamilyData.FamilyDetailsID = item.FamilyDetailsID),
        (childFamilyData.MemberUserID = item.MemberUserID),
        (childFamilyData.FullName = item.FullName),
        (childFamilyData.FamilyID = item.FamilyID),
        (childFamilyData.AvatarID = item.AvatarID),
        (childFamilyData.NickName = item.NickName),
        (childFamilyData.isActive = "0"),
        (childFamilyData.isAdmin = 0),
        (childFamilyData.isReader = 0),
        (childFamilyData.isChildren = 1);

      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData
      );
      if (responseUpdateFamily.data.success === true) {
        
        deleteItemById(item.MemberUserID);
        common.showAlertMsg("Success", "Child Deleted successfully.", "Success", 3000 );
      }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg("Warning", error.response.data.error, "warning", 3000 );
      }
    }
  };


  updateChildNickName = async (item) => {
    try {
      (childFamilyData.FamilyDetailsID = item.FamilyDetailsID),
        (childFamilyData.MemberUserID = item.MemberUserID),
        (childFamilyData.FullName = item.FullName),
        (childFamilyData.FamilyID = item.FamilyID),
        (childFamilyData.AvatarID = item.AvatarID),
        (childFamilyData.NickName = nickName),
        (childFamilyData.isActive = "1"),
        (childFamilyData.isAdmin = 0),
        (childFamilyData.isReader = 0),
        (childFamilyData.isChildren = 1);

     
      var responseUpdateFamily = await coreService.updateFamilyDetails(
        token,
        childFamilyData
      );
      if (responseUpdateFamily.data.success === true) {
        setSelectedIndex(null);
      
        getFamilyDetails(token, childFamilyData.FamilyID);
        
        // console.log(
        //   "Updated Child Family Data   ---",
        //   responseUpdateFamily.data.data
        // );
        common.showAlertMsg("Success", "Child Name Updated successfully.", "Success", 3000 );
      }
    } catch (error) {
      if (error.response.status !== 200) {
        console.log(error.response.data.error);
        alert(error.response.data.error);
      }
    }
  };

  function renderTitle() {
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: SIZES.paddingLow,
          flexDirection: "row",
          justifyContent: "flex-start",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={{ marginLeft: SIZES.padding }}
          onPress={() => navigation.goBack()}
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
          Children List
        </Text>
      </View>
    );
  }

  function renderChildrenProfiles(nameArray) {
    var pic = null, userPhoto;
    const renderChild = ({ item, index }) => {
     
      if(item.AvatarID != 1 && item.AvatarID != null)
      {
        pic= userImagePath + item.AvatarID;
         userPhoto = {uri: pic} ;
      }
     else
     { 
      userPhoto = icons.child3_icon;
     }
      
      return (
        <View key={index} style={{ marginLeft: 8, paddingTop: 0 * em }}>
          <TouchableOpacity
            style={{
              marginLeft: 8,
              paddingRight: SIZES.padding,
            }}
            onPress={() => {
              navigation.navigate("ChildrenHome", { childData: item, AvatarID: item.AvatarID });
             
            }}
          >
            <Image
             source={userPhoto}
              style={{
                marginLeft: SIZES.paddingLow,
                width: 80,
                height: 80,
                borderRadius: 80/2,
              }}
            />
          </TouchableOpacity>
          {/* Child Name */}
          <View style={{ marginLeft: SIZES.margin3, alignSelf: "center" }}>
           
              <Text
                style={{
                  marginTop: SIZES.radius,
                  paddingRight: SIZES.padding,
                  ...FONTS.h3,
                  color: COLORS.white,
                }}
                numberOfLines={1}
              >
                {item.NickName}
              </Text>
           
          </View>
          {adminView ? (
            <View
              style={{
                marginLeft: SIZES.margin2,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => {
                 navigation.navigate("ChildrenProfile", {childItem: item, AvatarID: item.AvatarID});
                }}
              >
                <Image
                  source={icons.edit_icon}
                  style={{
                    width: 30,
                    height: 30,
                    margin: 10,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  deleteChild(item, index);
                }}
              >
                <Image
                  source={icons.delete_icon}
                  style={{
                    marginLeft: SIZES.base,
                    width: 30,
                    height: 30,
                    tintColor: COLORS.white,
                  }}
                />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      );
    };
    return (
      <View style={{ flex: 1 }}>
        <View
          style={{
            justifyContent: "center",
            padding: SIZES.paddingLow,
          }}
        >
          
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              marginTop: SIZES.paddingLow,
              height: 160,
            }}
          >
            {adminView ? (
              <TouchableOpacity
                style={{
                  marginRight: SIZES.margin3,
                  marginLeft: SIZES.margin3,
                  alignSelf: "center",
                }}
                onPress={() =>
                 { 
                   navigation.navigate("ChildrenProfile", { childItem: "", AvatarID: null })
                   
                 }
                }
              >
                <Image
                  source={icons.add_icon}
                  resizeMode="contain"
                  style={{
                    tintColor: COLORS.white,
                    width: 50,
                    height: 50,
                  }}
                />
              </TouchableOpacity>
            ) : null}
            <FlatList
              removeClippedSubviews ={true}
              data={nameArray}
              renderItem={renderChild}
              keyExtractor={(item) => item.FamilyDetailsID}
              horizontal
              showsHorizontalScrollIndicator={false}
            />
          </View>
        </View>
      </View>
    );
  }


  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{ height: 50, marginTop: SIZES.radiusLow }}>
        {renderTitle()}
      </View>
      <ScrollView style={{ marginTop: SIZES.radiusLow }}>
        
          <View>{renderChildrenProfiles(childItem)}</View>
       
      </ScrollView>
    </View>
  );
};

export default ChildrenList;
