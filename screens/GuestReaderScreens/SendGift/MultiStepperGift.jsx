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
import { icons } from "../../../constants";
import ProgressBar from "../../../components/ProgressBar";
import SignIn from "../../Login/SignIn";
import SignUp from "../../Login/SignUp";
import SubscriptionPage from "../../Subscription/SubscriptionPage";
import coreService from "../../../services/coreService";
import GiftCode from "../../Subscription/GiftCode";
import SelectGift from "./SelectGift";
import PurchaseDetails from "./PurchaseDetails";
import { useRoute } from "@react-navigation/native";

const MultiStepperGift = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const route = useRoute();
  console.log(
    "🚀 ~ MultiStepperGift ~ goToGiftPurchaseDetails:",
    route?.params?.goToGiftPurchaseDetails
  );
  const [currentStep, setCurrentStep] = useState(0);
  const flow = route.params.comingFrom;
  useEffect(() => {
    console.log("🚀 ~ MultiStepperGift ~ currentStep:", currentStep);
    if (route?.params?.goToGiftPurchaseDetails) {
      setCurrentStep(1);
    }
  }, [route?.params?.goToGiftPurchaseDetails]);

  const handleSetSelectedSubscription = (value) => {
    setSelectedSubscription(value);
  };
  const handleSetSubscriptionData = (value) => {
    setSubscriptionData(value);
  };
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
      title: "'Select Gift'",
      component: (
        <SelectGift
          onNext={nextStep}
          selectedSubscription={selectedSubscription}
          subscriptionData={subscriptionData}
          handleSetSubscriptionData={handleSetSubscriptionData}
          handleSetSelectedSubscription={handleSetSelectedSubscription}
          comingFrom={flow}
        />
      ),
    },
    {
      title: "Purchase Details",
      component: (
        <PurchaseDetails
          selectedSubscription={selectedSubscription}
          onPrev={prevStep}
        />
      ),
    },
  ];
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
    </SafeAreaProvider>
  );
};

export default MultiStepperGift;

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
