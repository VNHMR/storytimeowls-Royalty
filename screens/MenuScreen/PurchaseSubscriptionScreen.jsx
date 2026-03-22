import React, { useRef } from "react";
import { Modal, View, StyleSheet, Pressable } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import SubscriptionStepper from "../Bookshelves/components/SubscriptionStepper";

const PurchaseSubscriptionScreen = ({
  visible,
  onClose,
  selectedSubscription,
  subscriptionData,
  giftCode,
  navigationScreen,
  handleSetGiftCode,
  handleSetSubscriptionData,
  handleSetSelectedSubscription,
}) => {
  const scrollRef = useRef(null);

  return (
    <View>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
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
            <SubscriptionStepper
              onClose={onClose}
              selectedSubscription={selectedSubscription}
              subscriptionData={subscriptionData}
              giftCode={giftCode}
              handleSetGiftCode={handleSetGiftCode}
              handleSetSubscriptionData={handleSetSubscriptionData}
              handleSetSelectedSubscription={handleSetSelectedSubscription}
              navigationScreen={navigationScreen}
            />
          </KeyboardAwareScrollView>
        </View>
      </View>
    </View>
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
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
});

export default PurchaseSubscriptionScreen;
