import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import SubscriptionGift from "./SubscriptionGift";
import PurchaseDetailsFamily from "./PurchaseDetailsFamily";

const GiftSubscriptionStepper = ({
  onClose,
  selectedSubscription,
  subscriptionData,
  handleSetSelectedSubscription,
  handleSetSubscriptionData,
  familyId,
  navigationScreen,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  console.log("****************************** GiftSubscriptionStepper selectedFamilyId  - ", selectedFamilyId);
  const nextStep = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const steps = [
    {
      title: "Gift Subscription",
      component: (
        <SubscriptionGift
          onNext={nextStep}
          onClose={onClose}
          selectedSubscription={selectedSubscription}
          handleSetSelectedSubscription={handleSetSelectedSubscription}
          subscriptionData={subscriptionData}
          handleSetSubscriptionData={handleSetSubscriptionData}
        />
      ),
    },
    {
      title: "Purchase Details",
      component: (
        <PurchaseDetailsFamily
          selectedSubscription={selectedSubscription}
          onPrev={prevStep}
          onClose={onClose}
          familyId={familyId}
          navigationScreen={navigationScreen}
        />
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

export default GiftSubscriptionStepper;
