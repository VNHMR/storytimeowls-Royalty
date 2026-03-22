import React, { useRef, useState } from "react";
import { StyleSheet, View, Platform } from "react-native";
import GiftSubscriptionStepper from "./GiftSubscriptionStepper";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const GiftSubscriptionModal = ({
  visible,
  onClose,
  selectedFamilyId,
  comingFrom,
}) => {
  console.log("----------------------------------------------------GiftSubscriptionModal selectedFamilyId - ", selectedFamilyId);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState([]);
  const scrollRef = useRef(null);

  const handleSetSelectedSubscription = (subscription) => {
    setSelectedSubscription(subscription);
  };
  const handleSetSubscriptionData = (data) => {
    setSubscriptionData(data);
  };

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
            <GiftSubscriptionStepper
              onClose={onClose}
              comingFrom={comingFrom}
              selectedFamilyId={selectedFamilyId}
              selectedSubscription={selectedSubscription}
              subscriptionData={subscriptionData}
              handleSetSelectedSubscription={handleSetSelectedSubscription}
              handleSetSubscriptionData={handleSetSubscriptionData}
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

export default GiftSubscriptionModal;
