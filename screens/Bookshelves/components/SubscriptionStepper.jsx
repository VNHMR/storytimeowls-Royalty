import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import Subscription from "./Subscription";
import GiftCode from "./GiftCode";
import PurchaseDetails from "./PurchaseDetails";
import ProgressBar from "../../../components/ProgressBar";

const SubscriptionStepper = ({
  onClose,
  selectedSubscription,
  subscriptionData,
  giftCode,
  navigationScreen,
  handleSetGiftCode,
  handleSetSubscriptionData,
  handleSetSelectedSubscription,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };
  const steps = [
    {
      title: "Subscription",
      component: (
        <Subscription
          onNext={nextStep}
          onClose={onClose}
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
          title: "Purchase Details",
          component: (
            <PurchaseDetails
              selectedSubscription={selectedSubscription}
              onPrev={prevStep}
              onClose={onClose}
              navigationScreen={navigationScreen}
            />
          ),
        }
      : {
          title: "GiftCode",
          component: (
            <GiftCode onPrev={prevStep} navigationScreen={navigationScreen} />
          ),
        },
  ];

  return <View style={styles.container}>{steps[currentStep].component}</View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default SubscriptionStepper;
