import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Keyboard,
  useWindowDimensions,
  TouchableOpacity,
  TextInput,
  Pressable,
  TouchableWithoutFeedback,
  TouchableWithoutFeedbackComponent,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Button, Image } from "react-native-elements";
import React, { useState, useEffect, useRef } from "react";
import Icon from "react-native-vector-icons/Feather";
import { Linking } from "react-native";
import coreService from "../../services/coreService";
import common from "../../services/common";
import ParentalControlMathChallengeModal from "../../screens/ParentalControlMathChallengeModal";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { useNavigation, useRoute } from "@react-navigation/native";
import config from "../../config.json";
import { KeyboardAvoidingView } from "react-native";
import { Platform } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import { isTablet } from "../../utils/responsive";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";
import CheckBox from "@react-native-community/checkbox";
import { greenBird2 } from "../../constants/imagesUrls";

const CreateNewFamilyPin = () => {
  const scrollRef = useRef(null);
  const { width, height } = useWindowDimensions();
  const [errors, setErrors] = useState({
    pin: "",
    confirmPin: "",
  });
  const [focusedInput, setFocusedInput] = useState({
    pin: false,
    confirmPin: false,
  });
  const [showPin, setShowPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);
  const [touched, setTouched] = useState({
    pin: false,
    confirmPin: false,
  });

  const navigation = useNavigation();
  const route = useRoute();
  const { childDetails } = route.params;
  const receiverEmail = route.params?.ReceiverEmail;
  const isLandscape = width > height;

  useEffect(() => {
    validatePinField();
  }, [pin, confirmPin]);

  const handleSetPin = (pin) => {
    setPin(pin);
    setTouched((prev) => ({ ...prev, pin: true }));
    validatePinField();
  };

  const handleSetConfirmPin = (confirmPin) => {
    setConfirmPin(confirmPin);
    setTouched((prev) => ({ ...prev, confirmPin: true }));
    validatePinField();
  };

  const validatePinField = () => {
    let newErrors = { ...errors };

    // Validate pin - only show errors if field has been touched
    if (touched.pin) {
      if (!pin || pin.trim() === "") {
        newErrors.pin = "Your PIN is required.";
      } else {
        const pinValue = pin.trim();
        if (pinValue.length < 6) {
          newErrors.pin = "PIN must be 6 digits long.";
        } else if (pinValue.length > 6) {
          newErrors.pin = "PIN must be no more than 6 digits long.";
        } else if (!/^\d+$/.test(pinValue)) {
          newErrors.pin = "PIN must contain only numbers.";
        } else {
          delete newErrors.pin;
        }
      }
    }

    // Validate confirm pin - only show errors if field has been touched
    if (touched.confirmPin) {
      if (!confirmPin || confirmPin.trim() === "") {
        newErrors.confirmPin = "Please confirm your PIN.";
      } else if (pin !== confirmPin) {
        newErrors.confirmPin = "PIN mismatched.";
      } else {
        delete newErrors.confirmPin;
      }
    }

    setErrors(newErrors);
    // Check if form is valid by ensuring no errors exist and both fields have been touched
    const hasErrors = Object.keys(newErrors).length > 0;
    const bothFieldsTouched = touched.pin && touched.confirmPin;
    setIsFormValid(!hasErrors && bothFieldsTouched);
  };

  const changeFamilyPin = async (Email, Pin) => {
    try {
      var responseResetPin = await coreService.resetFamilyPIN(Email, Pin);

      if (responseResetPin.status === 200) {
        common.showAlertMsg(
          "Success",
          `Family PIN has been updated successfully.`,
          "success",
          3000
        );
        navigation.navigate("CongratsParentalPin", { childDetails: childDetails });
      }
    } catch (error) {
      common.showAlertMsg("ERROR", error.message, "warning", 3000);
    }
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
        <View style={styles.white_overlay} />

        <KeyboardAwareScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.inner_container}
          enableOnAndroid={true}
          enableAutomaticScroll={true}
          extraScrollHeight={150}
          enableResetScrollToCoords={false}
          keyboardOpeningTime={0}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
            <View style={styles.header}>
              <TouchableOpacity
                onPress={() => {
                  navigation.goBack();
                }}
              >
                <Image source={icons.back_icon2} style={styles.back_icon} />
              </TouchableOpacity>
            </View>
            <View>
              <Text style={styles.title_head_1}>Create New Family PIN</Text>
              <Text style={styles.title_head_2}>Type your new family pin</Text>
              <View style={styles.img_container}>
                <Image style={styles.img} source={greenBird2} />
              </View>
              <Text style={styles.input_title}>New PIN*</Text>

              <View
                style={[
                  styles.inputWrapper,
                  errors?.pin?.length > 0 && styles.errorFocusedInput,
                  focusedInput.pin && !errors.pin && styles.focusedInput,
                ]}
              >
                <Image source={icons.lock} style={styles.leftIcon} />
                <TextInput
                  style={[styles.pinInput]}
                  placeholder="Enter your PIN"
                  value={pin}
                  secureTextEntry={!showPin}
                  textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : undefined}
                  autoComplete={Platform.OS === 'android' ? 'password' : 'off'}
                  autoCorrect={false}
                  autoCapitalize="none"
                  spellCheck={false}
                  onChangeText={handleSetPin}
                  keyboardType="numeric"
                  maxLength={8}
                  onFocus={() => {
                    setFocusedInput((prev) => ({ ...prev, pin: true }));
                    setTimeout(() => {
                      scrollRef.current?.scrollToPosition(0, 100, true);
                    }, 100);
                  }}
                  onBlur={() => {
                    validatePinField();
                    setFocusedInput((prev) => ({ ...prev, pin: false }));
                  }}
                />

                <TouchableOpacity
                  onPress={() => setShowPin(!showPin)}
                  style={styles.rightIcon}
                >
                  <Icon
                    name={showPin ? "eye-off" : "eye"}
                    size={20}
                    color="#999"
                  />
                </TouchableOpacity>
              </View>

              {errors.pin && <Text style={styles.error}>{errors.pin}</Text>}
              <Text style={styles.input_title}>Confirm PIN*</Text>

              <View
                style={[
                  styles.inputWrapper,
                  errors?.confirmPin?.length > 0 && styles.errorFocusedInput,
                  focusedInput.confirmPin &&
                  !errors.confirmPin &&
                  styles.focusedInput,
                ]}
              >
                <Image source={icons.lock} style={styles.leftIcon} />
                <TextInput
                  style={[styles.pinInput]}
                  placeholder="Confirm your PIN"
                  value={confirmPin}
                  onChangeText={handleSetConfirmPin}
                  secureTextEntry={!showConfirmPin}
                  keyboardType="numeric"
                  maxLength={8}
                  onFocus={() => {
                    setFocusedInput((prev) => ({
                      ...prev,
                      confirmPin: true,
                    }));
                  }}
                  onBlur={() => {
                    validatePinField();
                    setFocusedInput((prev) => ({
                      ...prev,
                      confirmPin: false,
                    }));
                  }}
                />

                <TouchableOpacity
                  onPress={() => setShowConfirmPin(!showConfirmPin)}
                  style={styles.rightIcon}
                >
                  <Icon
                    name={showConfirmPin ? "eye-off" : "eye"}
                    size={20}
                    color="#999"
                  />
                </TouchableOpacity>
              </View>

              {errors.confirmPin && (
                <Text style={styles.error}>{errors.confirmPin}</Text>
              )}
              <View style={styles.pinRequirements}>
                <Text style={styles.requirementTitle}>
                  Set a 6-digit PIN to lock app settings.
                </Text>
                <View style={styles.requirementItem}>
                  <Text style={styles.requirementText}>
                    Make it memorable! (e.g., birthday or lucky number)
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  !isFormValid && styles.inactiveSubmitButton,
                ]}
                activeOpacity={0.9}
                onPress={() => {
                  if (isFormValid) {
                    changeFamilyPin(receiverEmail, pin);
                  }
                }}
                disabled={!isFormValid}
              >
                <Text
                  style={[
                    styles.submitButtonText,
                    !isFormValid && styles.inactiveSubmitButtonText,
                  ]}
                >
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default CreateNewFamilyPin;

const styles = StyleSheet.create({
  bg_img: {
    flex: 1,
    width: "100%",
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    zIndex: 1,
  },
  header: {
    display: "flex",
    flexDirection: "row",
    gap: 14,
    paddingLeft: 10,
  },
  back_icon: {
    height: 24,
    width: 24,
    marginTop: 4,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container_main: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flexGrow: 1,

    paddingTop: 60,
  },
  container_landscape: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 60,

    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 70,
    width: "70%",

    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 60,

    width: "60%",
    alignSelf: "center",
  },
  title_head_1: {
    color: "#000000",
    fontSize: 24,
    fontFamily: typography.fontFamily.bold,
    textAlign: "center",
    marginTop: 20,
  },
  title_head_2: {
    color: "#000000",
    fontSize: 16,
    fontFamily: typography.fontFamily.regular,
    textAlign: "center",
    marginTop: 8,
  },
  img_container: {
    height: 82,
    width: 82,
    borderRadius: 82,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 16,
  },
  img: {
    height: 56,
    width: 56,
  },
  input_title: {
    marginBottom: 6,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    marginTop: 10,
    color: "rgba(26, 26, 29, 1)",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    height: 56,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  focusedInput: {
    borderWidth: 1,
    borderColor: COLORS.activeInputBorderColor,
  },
  errorFocusedInput: {
    borderWidth: 1,
    borderColor: COLORS.errorInputBorderColor,
  },
  leftIcon: {
    width: 18,
    height: 18,
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
  pinInput: {
    flex: 1,
    fontSize: 16,
  },
  error: {
    color: "red",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  pinRequirements: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  requirementTitle: {
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 16,
    marginBottom: 12,
    color: "rgba(26, 26, 29, 1)",
  },
  requirementItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: "rgba(102, 103, 104, 1)",
    fontFamily: typography.fontFamilySecondary.regular,
  },
  gray: {
    color: "#999",
  },
  green: {
    color: "green",
  },
  red: {
    color: "red",
  },
  submitButton: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    height: 56,
    marginBottom: 20,
  },
  inactiveSubmitButton: {
    backgroundColor: COLORS.lightBlue2,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    height: 56,
    marginBottom: 20,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  inactiveSubmitButtonText: {
    color: COLORS.white,
  },
});
