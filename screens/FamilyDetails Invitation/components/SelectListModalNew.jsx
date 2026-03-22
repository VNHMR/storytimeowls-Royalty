import React, { useEffect, useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm, W, H } from "../../../constants/uivar";
import { COLORS, FONTS, SIZES, icons } from "../../../constants";
import config from "../../../config.json";
import { isTablet } from "../../../utils/responsive";

const SelectListModalNew = (props) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const [modalVisible, setModalVisible] = useState(props.isVisible);
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  useEffect(() => {
    setModalVisible(props.isVisible);
  }, [props.isVisible]);

  const handleSelection = (item) => {
    props.OnSelectionChanged(item, props.currentlySelectedItem);
    setModalVisible(false);
    props.ModalClosed();
  };

  const renderNotNowOption = () => {
    return (
      <TouchableOpacity
        style={[
          isTablet() ? styles.tabletModalItem : styles.modalItem, 
          styles.notNowItem
        ]}
        onPress={() => handleSelection({ Value1: "Not now", Key: "not_now" })}
      >
        <View style={styles.notNowContent}>
          <Text style={styles.modalText}>Not now</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderAllReaders = () => {
    return (
      <View>
        {props.item.map((subItem, index) => {
          return (
            <View key={index}>
              <TouchableOpacity
                style={isTablet() ? styles.tabletModalItem : styles.modalItem}
                onPress={() => handleSelection(subItem)}
              >
                <Image
                  source={
                    subItem.Value2 != 1 && subItem.Value2 != null
                      ? { uri: userImagePath + subItem.Value2 }
                      : icons.user_icon
                  }
                  style={styles.avatarImg}
                />
                <Text style={styles.modalText}>{subItem.Value1}</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <>
      <Modal
        isVisible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          props.ModalClosed();
        }}
        onSwipeComplete={() => {
          setModalVisible(false);
          props.ModalClosed();
        }}
        swipeDirection="down"
        onBackdropPress={() => {
          setModalVisible(false);
          props.ModalClosed();
        }}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        style={styles.modalStyleView}
        backdropOpacity={0.3}
      >
        <View 
         style={isTablet() ? styles.tabletModalContainer : styles.modalContainer} >
          <View style={isTablet() ? styles.tabletModalHeader : styles.modalHeader}>
            <View style={styles.dragIndicator} />
            <Text style={styles.modalTitle}>Transfer Family Admin Rights</Text>
          </View>
          
          <ScrollView 
            style={isTablet() ? styles.tabletModalView : styles.modalView} 
            showsVerticalScrollIndicator={false}
          >
            {renderNotNowOption()}
            {renderAllReaders()}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
};

export default SelectListModalNew;

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: isTablet() ? 24 * em : 20 * em,
    borderTopRightRadius: isTablet() ? 24 * em : 20 * em,
    maxHeight: isTablet() ? "70%" : "80%",
    marginVertical: "auto",
    width: isTablet() ? 500 : "75%", // Wider for tablets
    alignSelf: "center",
  },
  
  modalHeader: {
    alignItems: "center",
    paddingTop: isTablet() ? 20 * hm : 16 * hm,
    paddingBottom: isTablet() ? 12 * hm : 8 * hm,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  
  dragIndicator: {
    width: isTablet() ? 50 * em : 40 * em,
    height: isTablet() ? 5 * hm : 4 * hm,
    backgroundColor: "#D0D0D0",
    borderRadius: isTablet() ? 3 * em : 2 * em,
    marginBottom: isTablet() ? 16 * hm : 12 * hm,
  },
  
  modalTitle: {
    fontSize: isTablet() ? 22 : 18,
    fontWeight: "600",
    color: "#121A33",
    marginBottom: isTablet() ? 12 * hm : 8 * hm,
  },
  
  modalView: {
    paddingHorizontal: isTablet() ? 8 * em : 4 * em, // More padding for tablets
    paddingVertical: isTablet() ? 12 * hm : 8 * hm,
  },
  
  modalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: isTablet() ? 12 * hm : 8 * hm, // More padding for tablets
    paddingRight: isTablet() ? 8 * em : 4 * em,
    paddingBottom: isTablet() ? 12 * hm : 8 * hm,
    paddingLeft: isTablet() ? 8 * em : 4 * em,
    marginBottom: isTablet() ? 6 * hm : 4 * hm, // More gap for tablets
    backgroundColor: COLORS.white,
    height: isTablet() ? 56 : 40, // Taller for tablets
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    borderRadius: isTablet() ? 8 * em : 0, // Rounded corners for tablets
  },
  
  notNowItem: {
    backgroundColor: COLORS.white,
    borderBottomColor: "#E0E0E0",
  },
  
  notNowContent: {
    flex: 1,
    alignItems: "flex-start",
  },
  
  modalText: {
    fontSize: isTablet() ? 18 : 16, // Larger text for tablets
    fontWeight: "500",
    color: "#121A33",
    flex: 1,
    marginLeft: isTablet() ? 16 * em : 12 * em,
  },
  
  avatarImg: {
    width: 24, //isTablet() ? 44 * em : 32 * em, // Larger avatars for tablets
    height: 24,  //isTablet() ? 44 * em : 32 * em,
    borderRadius: 99, // isTablet() ? 22 * em : 16 * em,
    borderWidth: isTablet() ? 2 : 1,
    borderColor: "#E0E0E0",
  },
  
  modalStyleView: {
    margin: 0,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  
  // Tablet-specific styles
  tabletModalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16 * em, // Full rounded corners for tablets
    maxHeight: "70%",
    margin: 20 * em,
    width: 500,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  
  tabletModalHeader: {
    alignItems: "center",
    paddingTop: 24 * hm,
    paddingBottom: 16 * hm,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    borderTopLeftRadius: 16 * em,
    borderTopRightRadius: 16 * em,
  },
  
  tabletModalView: {
    paddingHorizontal: 16 * em,
    paddingVertical: 16 * hm,
  },
  
  tabletModalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16 * hm,
    paddingHorizontal: 16 * em,
    marginVertical: 6 * hm,
    backgroundColor: COLORS.white,
    borderRadius: 12 * em,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
});