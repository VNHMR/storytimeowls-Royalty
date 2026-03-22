import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { COLORS } from '../constants';
import { typography } from '../constants/theme/theme';
import { isTablet } from '../utils/responsive';

const DeleteInvitationDialog = ({ 
  visible, 
  onClose, 
  onConfirm, 
  fullName,
  actionType, // "delete" or "reject"
  title,
  message
}) => {
  // Default titles and messages based on action type
  const getDefaultTitle = () => {
    if (actionType === "reject") {
      return `Are you sure you want to reject ${fullName}'s invitation?`;
    }
    else if (actionType === "delete") {
    return `Are you sure you want to delete ${fullName}'s invitation?`;
    }
  else{
    return 'Please setup\nyour family first!'
   }};

  const getDefaultMessage = () => {
    if (actionType === "reject") {
      return "Rejecting this invitation will prevent you from reading stories to the sender's child(ren).";
    }
   else if (actionType === "delete") {
      return "Deleting this invitation will prevent the receiver from reading stories for your child.";
   }
   else{
      return "To use this feature you need to setup your family details, children profiles and guest readers.";
   }};

  const getButtonText = () => {
    if (actionType === "reject") {
      return "Continue";
    }
    return "Continue";
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { width: isTablet() ? '70%' : '90%', maxWidth: isTablet() ? 600 : 400 }]}>
          {/* Modal Title */}
          <Text style={styles.modalTitle}>
            {title || getDefaultTitle()}
          </Text>
          
          {/* Modal Message */}
          <Text style={styles.modalMessage}>
            {message || getDefaultMessage()}
          </Text>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={actionType === "familyCreation" ? [styles.confirmButton, {backgroundColor: COLORS.newUI.blueButton}] : styles.confirmButton}
              onPress={onConfirm}
            >
              <Text style={styles.confirmButtonText}>
                {getButtonText()}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor:COLORS.newUI.white,
    borderRadius: 16,
    padding: isTablet() ? 32 : 24,
    marginHorizontal: 20,
    shadowColor: COLORS.newUI.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  modalMessage: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.newUI.grey, // '#666',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: isTablet() ? 16 : 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.newUI.white,
    borderWidth: 1,
    borderColor: COLORS.newUI.blueButton,
    borderRadius: 8,
    paddingVertical: isTablet() ? 16 : 12,
    paddingHorizontal: isTablet() ? 20 : 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: COLORS.newUI.redButton,  // chnage
    borderRadius: 8,
    paddingVertical: isTablet() ? 16 : 12,
    paddingHorizontal: isTablet() ? 20 : 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: COLORS.newUI.blueButton,
    fontSize: isTablet() ? 18 : 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  confirmButtonText: {
    color: COLORS.newUI.white,
    fontSize: isTablet() ? 18 : 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});

export default DeleteInvitationDialog;
