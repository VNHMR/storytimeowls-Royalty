import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  ScrollView,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { icons } from "../../constants";
import Strings from "../../services/strings";
import ProgressBar from "../../components/ProgressBar";
import SignIn from "../Login/SignIn";
import SignUp from "../Login/SignUp";
import SubscriptionPage from "../Subscription/SubscriptionPage";
import PurchaseDetails from "../Subscription/PurchaseDetails";
import coreService from "../../services/coreService";
import GiftCode from "../Subscription/GiftCode";
import { useRoute } from "@react-navigation/native";

const MultiStepper = ({}) => {
  const route = useRoute();
  const { width, height } = useWindowDimensions();
  const [currentStep, setCurrentStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
  });
  const [isFormValid, setIsFormValid] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [giftCode, setGiftCode] = useState("");
  const flow = route.params.comingFrom;
  const { navigateToGiftScreenPurchase, userEmail } = route?.params;

  useEffect(() => {
    if (userEmail) {
      setEmail(userEmail);
    }
  }, []);

  useEffect(() => {
    setIsFormValid(Object.keys(errors).length === 0);
  }, [errors]);

  useEffect(() => {
    validateNameField();
    validateEmailField();
    validatePasswordField();
  }, [name, email, password]);

  const validateNameField = () => {
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (touched.name) {
        if (!name) {
          newErrors.name = "Your Full name is required.";
        } else if (name.trim().split(" ").filter(Boolean).length < 2) {
          newErrors.name = "Please enter your full name.";
        } else if (!/^[a-zA-Z ']{1,40}( [a-zA-Z ']{3,40})+$/.test(name)){
          newErrors.name = Strings.invitation.alert.nameErr;
        } else if (name.length > 250) {
          newErrors.name = "Maximum length should be 250 characters.";
        } else {
          delete newErrors.name;
        }
      }
      return newErrors;
    });
  };
  const validateEmailField = () => {
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (touched.email) {
        if (!email) {
          newErrors.email = "Your email is required.";
        } else if (!/\S+@\S+\.\S+/.test(email)) {
          newErrors.email = "Email is invalid.";
        } else {
          delete newErrors.email;
        }
      }
      return newErrors;
    });
  };
  const validatePasswordField = () => {
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      if (touched.password) {
        if (!password) {
          newErrors.password = "Your password is required.";
        } else {
          const pwd = password.trim();
          if (pwd.length < 6) {
            newErrors.password = "Password must be at least 6 characters long.";
          } else if (!/[A-Z]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one uppercase letter (A-Z).";
          } else if (!/[a-z]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one lowercase letter (a-z).";
          } else if (!/[0-9]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one number (0-9).";
          } else if (!/[^A-Za-z0-9]/.test(pwd)) {
            newErrors.password =
              "Password must contain at least one special character (!@#$%^&*(), etc.).";
          } else {
            delete newErrors.password;
          }
        }
      }
      return newErrors;
    });
  };

  const handleSetName = (name) => {
    setName(name);
    // setTouched((prev) => ({ ...prev, name: true }));
    validateNameField();
  };
  const handleSetEmail = (email) => {
    setEmail(email);
    // setTouched((prev) => ({ ...prev, email: true }));
    validateEmailField();
  };
  const handleSetPassword = (password) => {
    setPassword(password);
    // setTouched((prev) => ({ ...prev, password: true }));
    validatePasswordField();
  };
  const handleSetErrors = (error) => {
    setErrors((prev) => ({ ...prev, ...error }));
  };

  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };
  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };
  const handleSetGiftCode = (code) => {
    setGiftCode(code);
  };

  const isLandscape = width > height;

  const nextStep = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const goToStep = (index) => {
    setCurrentStep(index);
  };

  const steps = [
    {
      title: "Sign Up",
      component: (
        <SignUp
          onNext={nextStep}
          name={name}
          email={email}
          password={password}
          errors={errors}
          touched={touched}
          isFormValid={isFormValid}
          validateNameField={validateNameField}
          validateEmailField={validateEmailField}
          validatePasswordField={validatePasswordField}
          // validateForm={validateForm}
          setTouched={setTouched}
          handleSetErrors={handleSetErrors}
          handleSetName={handleSetName}
          handleSetEmail={handleSetEmail}
          handleSetPassword={handleSetPassword}
          navigateToGiftScreenPurchase={navigateToGiftScreenPurchase}
          comingFrom={flow}
        />
      ),
    },
    {
      title: "Subscription",
      component: (
        <SubscriptionPage
          onNext={nextStep}
          onPrev={prevStep}
          selectedSubscription={selectedSubscription}
          subscriptionData={subscriptionData}
          giftCode={giftCode}
          handleSetGiftCode={handleSetGiftCode}
          handleSetSubscriptionData={handleSetSubscriptionData}
          handleSetSelectedSubscription={handleSetSelectedSubscription}
        />
      ),
    },
    giftCode.trim() === ""
      ? {
          title: "PurchaseDetails",
          component: (
            <PurchaseDetails
              selectedSubscription={selectedSubscription}
              subscriptionData={subscriptionData}
              onPrev={prevStep}
            />
          ),
        }
      : {
          title: "GiftCode",
          component: <GiftCode onPrev={prevStep} />,
        },
  ];
  return (
    // <SafeAreaProvider>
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
        <View style={styles.container}>
          <ProgressBar
            currentStep={currentStep}
            totalSteps={steps.length}
            goToStep={goToStep}
          />
          {steps[currentStep].component}
        </View>
        </SafeAreaView>
      </ImageBackground>
    // </SafeAreaProvider>
  );
};

export default MultiStepper;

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
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container: {
    flex: 1,
  },
});
