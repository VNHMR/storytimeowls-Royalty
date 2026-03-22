import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import SubscriptionGift from "./SubscriptionGift";
import PurchaseDetailsFamily from "./PurchaseDetailsFamily";

const GiftSubscriptionStepper = ({
  onClose,
  comingFrom,
  selectedFamilyId,
  selectedSubscription,
  subscriptionData,
  handleSetSelectedSubscription,
  handleSetSubscriptionData,
}) => {
  console.log("---------------------------------GiftSubscriptionStepper selectedFamilyId - ", selectedFamilyId);
  const [currentStep, setCurrentStep] = useState(0);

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
          comingFrom={comingFrom}
          selectedFamilyId={selectedFamilyId}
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
          selectedFamilyId={selectedFamilyId}
          onPrev={prevStep}
          onClose={onClose}
          comingFrom={comingFrom}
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
