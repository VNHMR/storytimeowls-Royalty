import React from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { View, StyleSheet, ImageBackground, Text, Image } from "react-native";
import { isTablet } from "../../utils/responsive";
import { useWindowDimensions } from "react-native";
import { icons } from "../../constants";
import RecordingBookHeader from "./components/RecordingBookHeader";
import { useNavigation, useRoute } from "@react-navigation/native";
import FamilyChildrenList from "./components/FamilyChildrenList";

const RecordingBookScreen = () => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const navigation = useNavigation();
  const route = useRoute();
  const {
    familyName: familyName,
    childList: childList,
    familyId: familyId,
    currFamilyId: currFamilyId,
    book: book,
  } = route.params || {};

  const onBack = () => {
    navigation.goBack();
  };
  const onBookshelves = () => {
    navigation.navigate("Bookshelves");
  };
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
          <KeyboardAwareScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.inner_container}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={100}
            enableResetScrollToCoords={true}
            keyboardOpeningTime={0}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={
                !isLandscape
                  ? !isTablet()
                    ? styles.container
                    : styles.container_tablet
                  : !isTablet()
                    ? styles.container_landscape
                    : styles.container_landscape_tablet
              }
            >
              <RecordingBookHeader
                onBack={onBack}
                onHome={() => {
                  onBookshelves();
                }}
                title={"Recording Book For"}
              />
              <FamilyChildrenList
                familyName={
                  currFamilyId === familyId
                    ? "My Family"
                    : familyName + "'s family"
                }
                childList={childList}
                book={book}
                currFamilyId={currFamilyId}
                familyId={familyId}
              />
            </View>
          </KeyboardAwareScrollView>
        </SafeAreaView>

      </ImageBackground>
    </SafeAreaProvider>
  );
};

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
    zIndex: 1,
  },
  white_overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    zIndex: 0,
  },
  container: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
  },
  container_landscape: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "60%",
    alignSelf: "center",
  },
  container_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    width: "70%",
    alignItems: "center",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    paddingHorizontal: 16,
    flex: 1,
    paddingTop: 16,
    alignItems: "center",
    width: "70%",
    alignSelf: "center",
  },
});

export default RecordingBookScreen;
