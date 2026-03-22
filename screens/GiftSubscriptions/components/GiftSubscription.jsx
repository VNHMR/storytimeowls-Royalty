import React, { useRef, useState } from "react";
import { Modal, StyleSheet, Pressable } from "react-native";
import GiftSubscriptionStepper from "./GiftSubscriptionStepper";
//import GiftSubscriptionStepper from "../../../components/GiftSubscriptionModal/GiftSubscriptionStepper";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const GiftSubscription = ({ visible, onClose, selectedFamilyId }) => {
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const scrollRef = useRef(null);
  console.log("****************************** GiftSubscription Component's selectedFamilyId  - ", selectedFamilyId);
  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };
  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={styles.modalContainer}
          onPress={(e) => e.stopPropagation()}
        >
          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.inner_container}
            enableOnAndroid={true}
            extraScrollHeight={230}
            enableResetScrollToCoords={false}
            keyboardOpeningTime={0}
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <GiftSubscriptionStepper
              onClose={onClose}
              selectedFamilyId={selectedFamilyId}        
              selectedSubscription={selectedSubscription}
              subscriptionData={subscriptionData}
              handleSetSelectedSubscription={handleSetSelectedSubscription}
              handleSetSubscriptionData={handleSetSubscriptionData}              
            />
          </KeyboardAwareScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    width: "90%",
    height: "95%",
    paddingLeft: 16,
    paddingTop: 24,
    paddingRight: 16,
    paddingBottom: 24,
    alignSelf: "center",
  },
});

export default GiftSubscription;
