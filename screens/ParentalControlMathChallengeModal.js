import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Modal from "react-native-modal";
import React, { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";

const ParentalControlMathChallengeModal = (props) => {
  const navigation = useNavigation();
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [readCaptcha, setReadCaptcha] = useState("");
  const [validationText, setValidationText] = useState("");
  const [exitModalVisible, setExitModalVisible] = useState(props.isVisible);

  const correctAnswer = num1 + num2;

  useEffect(() => {
    if (props.isVisible) {
      setExitModalVisible(true);
      generateRandomNumbers();
    } else {
      setExitModalVisible(false);
    }
  }, [props.isVisible]);

  const generateRandomNumbers = () => {
    setNum1(Math.floor(Math.random() * 10));
    setNum2(Math.floor(Math.random() * 10));
    setValidationText("");
  };

  const validateAnswer = async (answer) => {
    if (answer === "") {
      setValidationText("Error: Missing Answer!");
    } else if (parseInt(answer, 10) === correctAnswer) {
      setValidationText("");
      setExitModalVisible(false);
      setReadCaptcha("");
      props.ModalClosed();
      const couponOffer = props?.userSelectedOffer;
      if (props?.opeStatus) {
        return props?.onCorrectAnswer();
      }
      if (couponOffer) {
        await props?.onPurchaseClick(props.selectedData, couponOffer);
      } else {
        await props?.onPurchaseClick(props.selectedData);
      }
    } else {
      setValidationText("Incorrect Answer! Please try again.");
    }
  };

  return (
    <Modal
      isVisible={exitModalVisible}
      onSwipeComplete={() => {
        setExitModalVisible(false);
        setReadCaptcha("");
        props.ModalClosed();
      }}
      swipeDirection="right"
      onBackdropPress={() => {
        setExitModalVisible(false);
        setReadCaptcha("");
        props.ModalClosed();
      }}
      animationIn="slideInRight"
      animationOut="slideOutRight"
      style={{
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{
          width: "50%",
          backgroundColor: "#F8F8F8", // Dialog background color
          borderRadius: 10,
          padding: 20,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 5,
        }}
      >
        {/* Title Section */}
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            color: "#000",
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          {props.title || "Parental Challenge"}
        </Text>

        {/* Math Challenge */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            color: "#e33843",
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          Solve: {num1} + {num2} = ?
        </Text>

        {/* Validation Message */}
        {validationText ? (
          <Text
            style={{
              fontSize: 16,
              color: "#e33843",
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            {validationText}
          </Text>
        ) : null}

        {/* Input Field */}
        <TextInput
          style={{
            borderColor: "gray",
            borderWidth: 1,
            borderRadius: 5,
            padding: 10,
            fontSize: 16,
            marginBottom: 20,
          }}
          placeholder="Enter Answer"
          placeholderTextColor="gray"
          keyboardType="numeric"
          returnKeyType="done" // Displays a "Done" button on the keyboard
          value={readCaptcha}
          onChangeText={(value) => setReadCaptcha(value)}
          maxLength={3}
        />

        {/* OK Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#3933ff",
            borderRadius: 5,
            padding: 10,
            alignItems: "center",
            marginBottom: 10,
          }}
          onPress={() => validateAnswer(readCaptcha)}
        >
          <Text style={{ color: "white", fontSize: 16 }}>OK</Text>
        </TouchableOpacity>

        {/* Cancel Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#e33843",
            borderRadius: 5,
            padding: 10,
            alignItems: "center",
            marginBottom: 10,
          }}
          onPress={() => {
            setExitModalVisible(false);
            setReadCaptcha("");
            props.ModalClosed();
          }}
        >
          <Text style={{ color: "white", fontSize: 16 }}>CANCEL</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ParentalControlMathChallengeModal;
