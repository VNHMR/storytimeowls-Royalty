import {
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  TouchableOpacity
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Orientation from "react-native-orientation-locker";
import { useNavigation } from "@react-navigation/native";
import { COLORS, icons } from "../../../constants";
import Strings from "../../../services/strings";
import common from "../../../services/common";
import coreService from "../../../services/coreService";
//import { TouchableOpacity } from "react-native-gesture-handler";
import { Image } from "react-native-elements";
import { ScreenHeight } from "react-native-elements/dist/helpers";

const GiftCode = ({ onPrev, navigationScreen }) => {
  console.log("----------------GiftCode ");
  const [email, setEmail] = useState(null);
  const [error, setError] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);
  var [giftCodeRecord, setGiftCodeRecord] = useState();
  const [touched, setTouched] = useState({
    email: false,
  });
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();

  // Function to mask email for placeholder
  const maskEmail = (email) => {
    if (!email) return "Enter your email";
    
    const [localPart, domain] = email.split('@');
    if (!localPart || !domain) return "Enter your email";
    
    // Mask the local part (before @)
    let maskedLocal = localPart.charAt(0); // Keep first character
    for (let i = 1; i < localPart.length; i++) {
      maskedLocal += '*';
    }
    
    // Mask the domain part (after @)
    const domainParts = domain.split('.');
    let maskedDomain = '';
    
    if (domainParts.length >= 2) {
      // Keep first 2 characters of domain name
      const domainName = domainParts[0];
      maskedDomain = domainName.substring(0, 2);
      for (let i = 2; i < domainName.length; i++) {
        maskedDomain += '*';
      }
      // Keep the extension (.com, .org, etc.)
      maskedDomain += '.' + domainParts.slice(1).join('.');
    } else {
      // Fallback if domain structure is unexpected
      maskedDomain = domain;
    }
    
    return `${maskedLocal}@${maskedDomain}`;
  };

  useEffect(() => {
    fetchData();
  }, [email]);

  async function fetchData() {
    const GiftCodeRecord = await common.getAsyncVal("GiftCodeRecord");
    setGiftCodeRecord(GiftCodeRecord);
    validateForm();
  }

  const validateForm = () => {
    let error = {};

    if (!email) {
      error.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      error.email = "Email is invalid.";
    }

    setError(error);
    setIsFormValid(Object.keys(error).length === 0);
  };

  const handleSubmit = async () => {
    if (email.toLowerCase() == giftCodeRecord.ReceiverEmail.toLowerCase()) {
      // redeemGiftSubscription Api call
      console.log("---------------------------------------Email Matched", email);
      await redeemGiftSubscription(email);
      // navigation.navigate("Congratulations");
    } else {
      common.showAlertMsg("ERROR", "Email Mismatched", "warning", 3000);
      //  navigation.navigate("Subscription");
      console.log("Email Mismatched", email);
    }
  };

  // Function to mask email for placeholder
  // const maskEmail = (email) => {
  //   if (!email) return "Enter your email";
    
  //   const [localPart, domain] = email.split('@');
  //   if (!localPart || !domain) return "Enter your email";
    
  //   // Mask the local part (before @)
  //   let maskedLocal = localPart.charAt(0); // Keep first character
  //   for (let i = 1; i < localPart.length; i++) {
  //     maskedLocal += '*';
  //   }
    
  //   // Mask the domain part (after @)
  //   const domainParts = domain.split('.');
  //   let maskedDomain = '';
    
  //   if (domainParts.length >= 2) {
  //     // Keep first 2 characters of domain name
  //     const domainName = domainParts[0];
  //     maskedDomain = domainName.substring(0, 2);
  //     for (let i = 2; i < domainName.length; i++) {
  //       maskedDomain += '*';
  //     }
  //     // Keep the extension (.com, .org, etc.)
  //     maskedDomain += '.' + domainParts.slice(1).join('.');
  //   } else {
  //     // Fallback if domain structure is unexpected
  //     maskedDomain = domain;
  //   }
    
  //   return `${maskedLocal}@${maskedDomain}`;
  // };

  const redeemGiftSubscription = async (email) => {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      await coreService
        .redeemGiftSubscription(
          giftCodeRecord.GiftSubscriptionCode,
          loggedUser.token,
          email,
          loggedUserData.Email,
          loggedUserData.FamilyID,
          giftCodeRecord.ProductDetails
        )
        .then(async (resp) => {
          if ((resp.data.success = true)) {
            const redeemedRecord = resp;
            //  console.log("***************************GiftCodeRecord Redeemed-  ", redeemedRecord);
            //  await common.setAsyncVal("GiftCodeRecord", giftCodeRecord);
            common.showAlertMsg(
              "Congratulations",
              resp.data.message,
              "info",
              3000
            );
            await getFamilyData(loggedUser.token, loggedUserData.FamilyID);
            
          //  if(navigationScreen == "HomeScreen"){
              // await navigation.navigate("ParentHome");
              await navigation.navigate("HomeScreen");
          //   }else
          //  { await navigation.navigate("Congratulations");}
          //   // Orientation.unlockAllOrientations();
          //   //await onNext();
         }
        });
    } catch (err) {
      console.log(err);
    }
  };

  const getFamilyData = async (Token, FamilyID) => {
    try {
      await coreService.getFamily(Token, FamilyID).then(async (res) => {
        const selectedFamilyData = res.data[0];
        console.log("Family Data :" + JSON.stringify(selectedFamilyData));
        //  if (loggedUserData.FamilyID == FamilyID) {
        await common.setAsyncVal("FamilyAdminData", selectedFamilyData);
        //  }
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "GIFTCODE - getFamilyData");
    }
  };

  const isLandscape = width > height;
  const scrollRef = useRef(null);
  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.inner_container}
      enableOnAndroid={true}
      extraScrollHeight={100}
      enableResetScrollToCoords={false}
      keyboardOpeningTime={0}
      // scrollEnabled={isLandscape}
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={isLandscape ? styles.landscape_container : styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              onPrev();
            }}
          >
            <Image source={icons.back_icon2} style={styles.back_icon} />
          </TouchableOpacity>
        </View>
        <View style={!isLandscape ? styles.body : styles.body_landscape}>
          <View style={styles.body_content}>
            <View style={styles.img_container}>
              {icons.signup_img ? (
                <Image style={styles.img} source={icons.signup_img} />
              ) : (
                <ActivityIndicator size={"small"} color={COLORS.progressBar} />
              )}
            </View>
            <Text style={styles.title_head_1}>{Strings.giftCode.title}</Text>
            <Text style={styles.title_head_2}>{Strings.giftCode.subtitle}</Text>
            <Text style={styles.input_title}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder={giftCodeRecord?.ReceiverEmail ? maskEmail(giftCodeRecord.ReceiverEmail) : "Enter your email"}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setTouched((prev) => ({ ...prev, email: true }));
                validateForm();
              }}
              placeholderTextColor={COLORS.placeholderText}
            />
            {touched.email && error.email && (
              <Text style={styles.error}>{error.email}</Text>
            )}
          </View>
          <TouchableOpacity
            style={[!isFormValid ? styles.button : styles.active_button]}
            onPress={handleSubmit}
            disabled={!isFormValid || !email}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default GiftCode;

const styles = StyleSheet.create({
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flex: 1,
  },
  landscape_container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flex: 1,
    width: "60%",
    alignSelf: "center",
  },
  header: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    paddingLeft: 8,
  },
  title_head: {
    fontSize: 24,
    fontWeight: "700",
    color: "rgba(26, 26, 29, 1)",
    textAlign: "center",
    lineHeight: 32,
  },
  back_icon: {
    height: 24,
    width: 24,
    marginTop: 4,
  },
  title_head_1: {
    color: "#000000",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  title_head_2: {
    color: "#000000",
    fontSize: 16,
    textAlign: "center",
    marginTop: 8,
  },
  body: {
    display: "flex",
    flexGrow: 1,
    flexDirection: "column",
    marginTop: 100,
    justifyContent: "space-between",
  },
  body_landscape: {
    display: "flex",
    flexGrow: 1,
    flexDirection: "column",
    marginTop: 50,
    justifyContent: "space-between",
  },
  img_container: {
    height: 82,
    width: 82,
    borderRadius: 82,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    alignSelf: "center",
  },
  img: {
    height: 60,
    width: 60,
  },
  body_content: {},
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 10,
    marginTop: 20,
    color: "rgba(26, 26, 29, 1)",
  },
  input: {
    height: 56,
    backgroundColor: "#ffffff",
    marginBottom: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  error: {
    color: "red",
    fontSize: 16,
  },
  hint_text: {
    color: "#666666",
    fontSize: 14,
    marginTop: 4,
    marginBottom: 8,
    fontStyle: "italic",
  },
  button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(195, 230, 255, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 16,
    marginBottom: 12,
  },
  active_button: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 16,
    marginBottom: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 16,
  },
});
