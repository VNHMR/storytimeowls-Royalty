import React from "react";
import { useEffect, useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  // Modal,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import config from "../config.json";

const SelectListModal = (props) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [modalVisible, setModalVisible] = useState(props.isVisible);

  useEffect(() => {
    // console.log("IN Modal---  ", props.item)
    setModalVisible(props.isVisible);
  });

  const renderAllReaders = () => {
    return (
      <View>
        {props.item.map((subItem, index) => {
         { 
          return (
          <View key={index} >
            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                props.OnSelectionChanged(subItem, props.currentlySelectedItem);
                setModalVisible(!modalVisible);
                props.ModalClosed();
              }}              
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
        }
  })
}
</View>
);
};

  return (
    <>
      <Modal
        isVisible={modalVisible}
        onRequestClose={() => {
          setModalVisible(!modalVisible);
          props.ModalClosed();
        }}
        onSwipeComplete={() => {
          setModalVisible(!modalVisible);
          props.ModalClosed();
        }}
        swipeDirection="right"
        onBackdropPress={() => {
          setModalVisible(!modalVisible);
          props.ModalClosed();
        }}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        // backgroundColor="gray"
        style={styles.modalStyleView}
      >
        <ScrollView style={styles.modalView}>
         {renderAllReaders()}
        </ScrollView>
      </Modal>
    </>
  );
};

export default SelectListModal;

const styles = StyleSheet.create({
  // ---- Modal style ----
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    fontSize: 17,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
  },
  modalItem: {
    width: 220 * em,
    backgroundColor: "#0600d7", //#3933ff - Another color choice we have
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 4 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
    height: 110 * hm,
  },
  centeredView: {
    flex: 1,
    justifyContent: "flex-start",
    alignSelf: "center",
    alignItems: "center",
    marginTop: SIZES.radiusLow,
    marginEnd: SIZES.padding3,
  },
  modalView: {
    alignSelf: "flex-end",
    backgroundColor: COLORS.black,
    borderRadius: 0,
    padding: 11 * em,
    marginRight: 11 * em,

    // alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 2,
  },

  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    color: COLORS.white,
    margin: 4 * em,
  },
  modalStyleView: {
    // position: "absolute",    // For fix/non-scrollable Modal
     marginTop: 0,
     marginRight: 0,
     marginBottom: 0,
     color: "white",
     borderColor: "white",
     border: 2 * em,
     right: 0,
   },
   avatarImg: {
    alignSelf: "flex-end",
    marginLeft: 8 * em,
    width: 37 * em,
    height: 37 * em,
    borderRadius: 37 * em / 2,
    zIndex: 1000,
  }
});



{/*  {props.item.map((subItem, index) => (
            <TouchableOpacity
              key={subItem.Key}
              style={[styles.modalItem]}
              onPress={() => {
                props.OnSelectionChanged(subItem, props.currentlySelectedItem);
                setModalVisible(!modalVisible);
                props.ModalClosed();
              }}
            >
              <Image
                source={
                  subItem.Value2 != 1 && subItem.Value2 != null
                    ? { uri: userImagePath + subItem.Value2 }
                    : icons.user_icon
                }
                style={{
                  alignSelf: "flex-end",
                  marginLeft: 8 * em,
                  width: 37 * em,
                  height: 37 * em,
                  borderRadius: 37 * em / 2,
                  zIndex: 1000,
                }}
              />
              <Text style={styles.modalText}>{subItem.Value1}</Text>
            </TouchableOpacity>
          ))} */}