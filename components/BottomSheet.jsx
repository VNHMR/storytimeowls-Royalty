import React from "react";
import Modal from "react-native-modal";
import { View, StyleSheet, Platform, useWindowDimensions } from "react-native";
import { isTablet } from "../utils/responsive";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const BottomSheet = ({ isVisible, onClose, children, sheetStyle }) => {
  const { width, height } = useWindowDimensions();
  const tablet = isTablet();
  // Responsive width and fixed height at 70% of device height
  const sheetWidth = tablet ? width * 0.5 : width;
  const sheetHeight = height * 0.7;
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      style={styles.modal}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropTransitionOutTiming={0}
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
      supportedOrientations={["portrait", "landscape"]}
    >
      <View
        style={[
          styles.sheet,
          {
            width: sheetWidth,
            height: sheetHeight,
            alignSelf: tablet ? "center" : "stretch",
          },
          sheetStyle,
        ]}
      >
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.inner_container}
          enableOnAndroid={true}
          enableAutomaticScroll={true}
          extraScrollHeight={100}
          enableResetScrollToCoords={false}
          keyboardOpeningTime={0}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
        >
          {children}
        </KeyboardAwareScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === "ios" ? 34 : 20, // for safe area
    minHeight: 120,
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
  },
});

export default BottomSheet;
