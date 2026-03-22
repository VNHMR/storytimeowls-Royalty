import React, { useRef } from "react";
import { View, StyleSheet, Platform } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import SubscriptionStepper from "./SubscriptionStepper";

const PurchaseSubscriptionModal = ({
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

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay} pointerEvents="box-none">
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
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    ...Platform.select({
      ios: {
        zIndex: 1000,
      },
      android: {
        elevation: 1000,
      },
    }),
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
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
});

export default PurchaseSubscriptionModal;
