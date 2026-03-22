import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  Keyboard,
  useWindowDimensions,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { COLORS, icons } from "../../constants";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Image } from "react-native-elements";
import React, { useState, useEffect, useRef } from "react";
import Icon from "react-native-vector-icons/Feather";
import coreService from "../../services/coreService";
import common from "../../services/common";
import { useNavigation, useRoute } from "@react-navigation/native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { isTablet } from "../../utils/responsive";
import { greenBird2 } from "../../constants/imagesUrls";

const ChangePasswordScreen = () => {
  const scrollRef = useRef(null);
  const { width, height } = useWindowDimensions();
  const [errors, setErrors] = useState({
    previousPassword: "",
    password: "",
    confirmPassword: "",
  });
  const [focusedInput, setFocusedInput] = useState({
    previousPassword: false,
    password: false,
    confirmPassword: false,
  });
  const [showPreviousPassword, setShowPreviousPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [previousPassword, setPreviousPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);
  const [touched, setTouched] = useState({
    previousPassword: false,
    password: false,
    confirmPassword: false,
  });
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [isValidatingPreviousPassword, setIsValidatingPreviousPassword] = useState(false);
  const navigation = useNavigation();
  const route = useRoute();
  const isLandscape = width > height;

  // Get user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const loggedUser = await common.getAsyncVal("LoggedUser");
      const loggedUserData = await common.getAsyncVal("LoggedUserData");
      setToken(loggedUser.token);
      setEmail(loggedUserData.Email);
    } catch (error) {
      console.log("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    validatePasswordField();
  }, [previousPassword, password, confirmPassword]);

  const handleSetPreviousPassword = (previousPassword) => {
    setPreviousPassword(previousPassword);
    setTouched((prev) => ({ ...prev, previousPassword: true }));
    validatePasswordField();
  };

  const handleSetPassword = (password) => {
    setPassword(password);
    setTouched((prev) => ({ ...prev, password: true }));
    validatePasswordField();
  };

  const handleSetConfirmPassword = (confirmPassword) => {
    setConfirmPassword(confirmPassword);
    setTouched((prev) => ({ ...prev, confirmPassword: true }));
    validatePasswordField();
  };

  const validatePasswordField = () => {
    let newErrors = { ...errors };

    // Validate previous password - only show errors if field has been touched
    if (touched.previousPassword) {
      if (!previousPassword || previousPassword.trim() === "") {
        newErrors.previousPassword = Strings.changePassword.errors.previousPasswordRequired;
      } else {
        delete newErrors.previousPassword;
      }
    }

    // Validate password - only show errors if field has been touched
    if (touched.password) {
      if (!password || password.trim() === "") {
        newErrors.password = Strings.changePassword.errors.passwordRequired;
      } else {
        const pwd = password.trim();
        if (pwd.length < 6) {
          newErrors.password = Strings.changePassword.errors.passwordMinLength;
        } else if (!/[A-Z]/.test(pwd)) {
          newErrors.password = Strings.changePassword.errors.passwordUppercase;
        } else if (!/[a-z]/.test(pwd)) {
          newErrors.password = Strings.changePassword.errors.passwordLowercase;
        } else if (!/[0-9]/.test(pwd)) {
          newErrors.password = Strings.changePassword.errors.passwordNumber;
        } else if (!/[^A-Za-z0-9]/.test(pwd)) {
          newErrors.password = Strings.changePassword.errors.passwordSpecial;
        } else {
          delete newErrors.password;
        }
      }
    }

    // Validate confirm password - only show errors if field has been touched
    if (touched.confirmPassword) {
      if (!confirmPassword || confirmPassword.trim() === "") {
        newErrors.confirmPassword = Strings.changePassword.errors.confirmPasswordRequired;
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = Strings.changePassword.errors.passwordsDoNotMatch;
      } else {
        delete newErrors.confirmPassword;
      }
    }

    setErrors(newErrors);
    // Check if form is valid by ensuring no errors exist and all fields have been touched
    const hasErrors = Object.keys(newErrors).length > 0;
    const allFieldsTouched = touched.previousPassword && touched.password && touched.confirmPassword;
    setIsFormValid(!hasErrors && allFieldsTouched);
  };

  const validatePreviousPassword = async (email, oldPassword, token) => {
    try {
      setIsValidatingPreviousPassword(true);
      const response = await coreService.validatePassword(
        email,
        oldPassword,
        token
      );
      if (response.status === 200) {
        return true;
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        previousPassword: Strings.changePassword.errors.incorrectPreviousPassword,
      }));
      return false;
    } finally {
      setIsValidatingPreviousPassword(false);
    }
  };

  const changePassword = async () => {
    try {
      // First validate the previous password
      const isPreviousPasswordValid = await validatePreviousPassword(
        email,
        previousPassword,
        token
      );

      if (!isPreviousPasswordValid) {
        return;
      }

      // If previous password is valid, proceed with password change
      const responseResetPassword = await coreService.resetPassword(
        email,
        password
      );

      if (responseResetPassword.status === 200) {
        common.showAlertMsg(
          Strings.changePassword.success.title,
          Strings.changePassword.success.message,
          "success",
          3000
        );
        navigation.goBack();
      }
    } catch (error) {
      common.showAlertMsg(Strings.changePassword.error.title, Strings.changePassword.error.message, "warning", 3000);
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
        <SafeAreaView style={styles.safe_area}>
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
      <Text style={styles.title_head_1}>
        {Strings.changePassword.title}
      </Text>
      <Text style={styles.title_head_2}>
        {Strings.changePassword.subtitle}
      </Text>
      <View style={styles.img_container}>
        <Image style={styles.img} source={greenBird2} />
      </View>
      <Text style={styles.input_title}>{Strings.changePassword.previousPasswordLabel}</Text>

      <View
        style={[
          styles.inputWrapper,
          errors?.previousPassword?.length > 0 && styles.errorFocusedInput,
          focusedInput.previousPassword &&
            !errors.previousPassword &&
            styles.focusedInput,
        ]}
      >
        <Image source={icons.lock} style={styles.leftIcon} />
        <TextInput
          style={[styles.passwordInput]}
          placeholder={Strings.changePassword.previousPasswordPlaceholder}
          value={previousPassword}
          secureTextEntry={!showPreviousPassword}
          textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : undefined}
        autoComplete={Platform.OS === 'android' ? 'password' : 'off'}
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
          onChangeText={handleSetPreviousPassword}
          onFocus={() => {
            setFocusedInput((prev) => ({ ...prev, previousPassword: true }));
            setTimeout(() => {
              scrollRef.current?.scrollToPosition(0, 50, true);
            }, 100);
          }}
          onBlur={() => {
            validatePasswordField();
            setFocusedInput((prev) => ({ ...prev, previousPassword: false }));
          }}
        />

        <TouchableOpacity
          onPress={() => setShowPreviousPassword(!showPreviousPassword)}
          style={styles.rightIcon}
        >
          <Icon
            name={showPreviousPassword ? "eye-off" : "eye"}
            size={20}
            color="#999"
          />
        </TouchableOpacity>
      </View>

      {errors.previousPassword && (
        <Text style={styles.error}>{errors.previousPassword}</Text>
      )}
      <Text style={styles.input_title}>{Strings.changePassword.newPasswordLabel}</Text>

      <View
        style={[
          styles.inputWrapper,

          errors?.password?.length > 0 && styles.errorFocusedInput,
          focusedInput.password &&
            !errors.password &&
            styles.focusedInput,
        ]}
      >
        <Image source={icons.lock} style={styles.leftIcon} />
        <TextInput
          style={[styles.passwordInput]}
          placeholder={Strings.changePassword.newPasswordPlaceholder}
          value={password}
          secureTextEntry={!showPassword}
          textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : undefined}
        autoComplete={Platform.OS === 'android' ? 'password' : 'off'}
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
          onChangeText={handleSetPassword}
          onFocus={() => {
            setFocusedInput((prev) => ({ ...prev, password: true }));
            setTimeout(() => {
              scrollRef.current?.scrollToPosition(0, 100, true);
            }, 100);
          }}
          onBlur={() => {
            validatePasswordField();
            setFocusedInput((prev) => ({ ...prev, password: false }));
          }}
        />

        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
          style={styles.rightIcon}
        >
          <Icon
            name={showPassword ? "eye-off" : "eye"}
            size={20}
            color="#999"
          />
        </TouchableOpacity>
      </View>

      {errors.password && (
        <Text style={styles.error}>{errors.password}</Text>
      )}
      <Text style={styles.input_title}>{Strings.changePassword.confirmPasswordLabel}</Text>

      <View
        style={[
          styles.inputWrapper,
          errors?.confirmPassword?.length > 0 &&
            styles.errorFocusedInput,
          focusedInput.confirmPassword &&
            !errors.confirmPassword &&
            styles.focusedInput,
        ]}
      >
        <Image source={icons.lock} style={styles.leftIcon} />
        <TextInput
          style={[styles.passwordInput]}
          placeholder={Strings.changePassword.confirmPasswordPlaceholder}
          value={confirmPassword}
          onChangeText={handleSetConfirmPassword}
          secureTextEntry={!showConfirmPassword}
          textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : undefined}
        autoComplete={Platform.OS === 'android' ? 'password' : 'off'}
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
          onFocus={() => {
            setFocusedInput((prev) => ({
              ...prev,
              confirmPassword: true,
            }));
          }}
          onBlur={() => {
            validatePasswordField();
            setFocusedInput((prev) => ({
              ...prev,
              confirmPassword: false,
            }));
          }}
        />

        <TouchableOpacity
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          style={styles.rightIcon}
        >
          <Icon
            name={showConfirmPassword ? "eye-off" : "eye"}
            size={20}
            color="#999"
          />
        </TouchableOpacity>
      </View>

      {errors.confirmPassword && (
        <Text style={styles.error}>{errors.confirmPassword}</Text>
      )}
      <View style={styles.passwordRequirements}>
        <Text style={styles.requirementTitle}>
          {Strings.changePassword.passwordRequirementsTitle}
        </Text>

        <View style={styles.requirementItem}>
          <MaterialCommunityIcons
            name={
              password.length === 0
                ? "checkbox-blank-outline"
                : password.length >= 6
                ? "checkbox-outline"
                : "checkbox-blank-outline"
            }
            size={18}
            color={
              !touched.password
                ? "#999"
                : password.length >= 6
                ? "green"
                : "red"
            }
          />
          <Text
            style={[
              styles.requirementText,
              !touched.password
                ? styles.gray
                : password.length >= 6
                ? styles.green
                : styles.red,
            ]}
          >
            {" "}
            {Strings.changePassword.requirement1}
          </Text>
        </View>

        <View style={styles.requirementItem}>
          <MaterialCommunityIcons
            name={
              password.length === 0
                ? "checkbox-blank-outline"
                : /[A-Z]/.test(password) &&
                  /[a-z]/.test(password) &&
                  /[0-9]/.test(password) &&
                  /[^A-Za-z0-9]/.test(password)
                ? "checkbox-outline"
                : "checkbox-blank-outline"
            }
            size={18}
            color={
              !touched.password
                ? "#999"
                : /[^A-Za-z0-9]/.test(password) &&
                  /[A-Z]/.test(password) &&
                  /[a-z]/.test(password) &&
                  /[0-9]/.test(password)
                ? "green"
                : "red"
            }
          />
          <Text
            style={[
              styles.requirementText,
              !touched.password
                ? styles.gray
                : /[^A-Za-z0-9]/.test(password) &&
                  /[A-Z]/.test(password) &&
                  /[a-z]/.test(password) &&
                  /[0-9]/.test(password)
                ? styles.green
                : styles.red,
            ]}
          >
            {" "}
            {Strings.changePassword.requirement2}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.submitButton,
          (!isFormValid || isValidatingPreviousPassword) && styles.inactiveSubmitButton,
        ]}
        activeOpacity={0.9}
        onPress={() => {
          if (isFormValid && !isValidatingPreviousPassword) {
            changePassword();
          }
        }}
        disabled={!isFormValid || isValidatingPreviousPassword}
      >
        <Text
          style={[
            styles.submitButtonText,
            (!isFormValid || isValidatingPreviousPassword) && styles.inactiveSubmitButtonText,
          ]}
        >
          {isValidatingPreviousPassword ? Strings.changePassword.validatingButton : Strings.changePassword.saveButton}
        </Text>
      </TouchableOpacity>
    </View>
  </View>
</KeyboardAwareScrollView>
        </SafeAreaView>
       
      </ImageBackground>
    </SafeAreaProvider>
  );
};

export default ChangePasswordScreen;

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
    height: 60,
    width: 60,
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
  passwordInput: {
    flex: 1,
    fontSize: 16,
  },
  error: {
    color: "red",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
  },
  passwordRequirements: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  requirementTitle: {
    fontFamily: typography.fontFamily.regular,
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
    marginLeft: 6,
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
    marginTop: 20,
  },
  inactiveSubmitButton: {
    backgroundColor: COLORS.lightBlue2,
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
