import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Platform,
} from "react-native";
import { COLORS } from "../../constants";
import { typography } from "../../constants/theme/theme";

export default function TestModal({
  isVisible,
  onClose,
  request,
  book,
}) {
  console.log("TestModal render - isVisible:", isVisible);
  console.log("TestModal render - request:", request);
  console.log("TestModal render - book:", book);

  if (!isVisible) {
    console.log("TestModal not visible, returning null");
    return null;
  }

  console.log("TestModal rendering modal with overlay");

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
      presentationStyle="overFullScreen"
    >
      <View style={styles.modalOverlay}>
        <Text style={styles.overlayText}>
          OVERLAY TEST - CAN YOU SEE THIS?
        </Text>
        <View style={styles.modalContainer}>
          <Text style={styles.titleText}>
            TEST MODAL - CAN YOU SEE THIS?
          </Text>
          
          <View style={styles.contentContainer}>
            <Text style={styles.labelText}>Request ID:</Text>
            <Text style={styles.valueText}>{request?.RequestId || "N/A"}</Text>
            
            <Text style={styles.labelText}>Book Name:</Text>
            <Text style={styles.valueText}>{book?.Name || "N/A"}</Text>
            
            <Text style={styles.labelText}>Request Status:</Text>
            <Text style={styles.valueText}>{request?.ReqStatus || "N/A"}</Text>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                console.log("TestModal close button pressed");
                onClose();
              }}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 255, 0, 0.9)", // Bright green for testing
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    elevation: 9999,
  },
  overlayText: {
    position: 'absolute',
    top: 50,
    left: 50,
    fontSize: 16,
    color: 'white',
    zIndex: 10000,
    fontWeight: 'bold',
  },
  modalContainer: {
    backgroundColor: "white",
    borderRadius: 20,
    width: "90%",
    maxHeight: "80%",
    minHeight: 300,
    padding: 20,
    borderWidth: 3,
    borderColor: "blue",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  titleText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'red',
    textAlign: 'center',
    marginBottom: 20,
  },
  contentContainer: {
    marginBottom: 20,
  },
  labelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: 10,
  },
  valueText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 5,
  },
  buttonContainer: {
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: 'red',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
