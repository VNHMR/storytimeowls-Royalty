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
import { icons } from "../../constants";
import ProgressBar from "../../components/ProgressBar";
import PinSetup from "../ParentalPinSetup/PinSetup";
import AddFamilyDetails from "./AddFamilyDetails";
import FamilyDetails from "../FamilyDetails";
import FamilyDetailsPage from "./FamilyDetailsPage";

const MultiStepperFamily = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const [currentStep, setCurrentStep] = useState(0);
  const [children, setChildren] = useState([]);
  const [showChildren, setShowChildren] = useState(false);
  const [familyName, setFamilyName] = useState("");
  const [avatarId, setAvatarId] = useState(null);
  const [edit, setEdit] = useState(null);
  const [isCustomImage, setIsCustomImage] = useState(false); // Track if family image is from gallery/camera
  const [childCustomImages, setChildCustomImages] = useState({}); // Track custom images for each child by index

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
      component: <PinSetup onNext={nextStep} />,
    },
    {
      title: "Family Details",
      component: (
        <AddFamilyDetails
          onNext={nextStep}
          familyName={familyName}
          avatarId={avatarId}
          children={children}
          showChildren={showChildren}
          edit={edit}
          setEdit={setEdit}
          setShowChildren={setShowChildren}
          setChildren={setChildren}
          setAvatarId={setAvatarId}
          setFamilyName={setFamilyName}
          isCustomImage={isCustomImage}
          setIsCustomImage={setIsCustomImage}
          childCustomImages={childCustomImages}
          setChildCustomImages={setChildCustomImages}
        />
      ),
    },
    {
      title: "Edit Family Details",
      component: (
        <FamilyDetailsPage
          familyName={familyName}
          avatarId={avatarId}
          children={children}
          setChildren={setChildren}
          edit={edit}
          setEdit={setEdit}
          prevStep={prevStep}
          isCustomImage={isCustomImage}
          childCustomImages={childCustomImages}
        />
      ),
    },
  ];
  return (
    // <SafeAreaProvider>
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
    // </SafeAreaProvider>
  );
};

export default MultiStepperFamily;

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
