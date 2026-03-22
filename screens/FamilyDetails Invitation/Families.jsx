import React, { useEffect, useState } from "react";
import {
  View,
  ImageBackground,
  StyleSheet,
  Text,
  Image,
  ScrollView,
  useWindowDimensions,
  Pressable,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { isTablet } from "../../utils/responsive";
import { typography } from "../../constants/theme/theme";
import { COLORS, FONTS, icons } from "../../constants";
import InfoModal from "./components/InfoModal";
import { useNavigation } from "@react-navigation/native";
import Strings from "../../services/strings";
import Headers from "../../components/Headers";
import common from "../../services/common";
import DeleteInvitationDialog from "../../components/DeleteInvitationDialog";


const Families = () => {
  const [deviceResolution, setDeviceResolution] = useState(null);
  const [familyDialogVisible, setFamilyDialogVisible] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [infoPosition, setInfoPosition] = useState({ top: 60 });
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();
  const screenHeading = Strings.familyDetailsFlow.familyDetails.title;

  var [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [loggedUser, loggedUserData, resolution] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
      common.getAsyncVal("RESOLUTION"),
    ]);
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setDeviceResolution(resolution);

    if(loggedUserData.UserTypeID == "1" || loggedUserData.UserTypeID == "2"){              
        setIsAdmin(true);
      }     
  }

  const onBack = () => {
    navigation.goBack();
  };

    // Handle cancel dialog close
  const handleCancel = () => {
    setFamilyDialogVisible(false);   
  }; 

  // Handle continue confirmation
  const handleContinue = () => {
      setFamilyDialogVisible(false);   
      navigation.navigate("AddFamilyProfile", 
        {
          userItem: userData,
          flag: "ADD",
        //  FamilyReaders: []
        }
      );
  };

  // Handler to be called from Header's info icon
  const handleInfo = (event) => {
    // event.nativeEvent.layout.y + event.nativeEvent.layout.height + offset
    if (event && event.nativeEvent && event.nativeEvent.layout) {
      setInfoPosition({
        top: event.nativeEvent.layout.y + event.nativeEvent.layout.height + 5,
      });
    }
    setShowInfo(true);
  };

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
            <Headers
              heading={screenHeading}
              onBack={onBack}
              onInfo={handleInfo}
            />
            <View style={styles.space}>             
              <View style={styles.item}>
                  <Pressable
                    style={styles.iconBackground}
                    onPress={() => {      
                      console.log("FamilyTreeProfiles- ", isAdmin);             
                      if (isAdmin) {
                        navigation.navigate('FamilyTreeProfiles');
                      } else {
                        setFamilyDialogVisible(true);
                      }
                    }}
                  >
                    <Image
                      source={icons.familyTree}
                      style={styles.icon}
                      resizeMode="contain"
                      resizeMethod="resize"
                    />
                  </Pressable>
                   <Text style={[styles.headerText, styles.bottomText]}>
                    {Strings.familyDetailsFlow.familyDetails.text1}</Text>
                    <Text style={[styles.headerText, styles.bottomText2]}>
                    {Strings.familyDetailsFlow.familyDetails.text11}</Text>
                </View>
                <View style={styles.item}>
                  <Pressable
                    style={styles.iconBackground}
                    onPress={() => {                    
                     navigation.navigate("ReaderInvitations");
                    }}
                  >
                    <Image
                      source={icons.reader}
                      style={styles.icon}
                      resizeMode="contain"
                      resizeMethod="resize"
                    />
                  </Pressable>
                   <Text style={[styles.headerText, styles.bottomText]}>
                    {Strings.familyDetailsFlow.familyDetails.text2}</Text>
                    <Text style={[styles.headerText, styles.bottomText2]}>
                    {Strings.familyDetailsFlow.familyDetails.text22}</Text>
                </View>
                <View style={styles.item}>
                  <Pressable
                    style={styles.iconBackground}
                    onPress={() => {                    
                      navigation.navigate("ConnectedFamilies");
                    }}
                  >
                    <Image
                      source={icons.connectedFamily}
                      style={styles.icon}
                      resizeMode="contain"
                      resizeMethod="resize"
                    />
                  </Pressable>
                  <Text style={[styles.headerText, styles.bottomText]}>
                    {Strings.familyDetailsFlow.familyDetails.text3}</Text>
                    <Text style={[styles.headerText, styles.bottomText2]}>
                    {Strings.familyDetailsFlow.familyDetails.text33}</Text>
                </View>
            </View>
            {showInfo && (
              <InfoModal
                setShowInfo={setShowInfo}
                infoPosition={infoPosition}
              />
            )}
            <DeleteInvitationDialog                                    // Used for non-admin profile
              visible={familyDialogVisible}
              onClose={handleCancel}
              onConfirm={handleContinue}              
              actionType="familyCreation"
            />
          </View>
        </ScrollView>
        </SafeAreaView>
       
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default Families;
const styles = StyleSheet.create({
  safe_area: {
    flex: 1,
  },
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
    backgroundColor: COLORS.newUI.white_overlay,
    zIndex: 0,
  },
  container_main: {
    flex: 1,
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
    width: "70%",
    alignItems: "center",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    alignItems: "center",
    width: "60%",
    alignSelf: "center",
  },
  space: {
    marginTop: 16,
  },
  h_line: {
    height: 1,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.h_d_line,
    width: "100%",
    marginTop: 20,
  },
  btnText: { ...FONTS.h3_1, color: COLORS.white },
  bottomText: {
    alignSelf: "center",
    marginTop: 8,
    // fontSize: 16,
    // fontFamily: typography.fontFamilySecondary.semibold,
    // color: COLORS.black,
   // marginBottom: 16,   
  },
    bottomText2: {  
   marginBottom: 16,
   alignSelf: "center",
  },
  headerText: {
    color: COLORS.black,
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    letterSpacing: 1,
  },
  item: {
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    width: 92,
    height: 75,
  },
  iconBackground: {
    marginTop: 20,
    width: 88,
    height: 88,
    borderRadius: 32,
    backgroundColor: COLORS.newUI.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
