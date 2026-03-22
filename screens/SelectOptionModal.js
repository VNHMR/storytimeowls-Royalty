import React from "react";
import { useEffect, useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  //  Modal,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import config from "../config.json";

const SelectOptionModal = (props) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [modalVisible, setModalVisible] = useState(props.isVisible);
  var [bookItem, setBookItem] = useState(props.bookItem);
  var [bookList, setBookList] = useState(props.BookList);
  var pic = null,
    userPhoto;

  useEffect(() => {
    //  console.log("IN Modal---  ", props.bookItem)
    setModalVisible(props.isVisible);
  });

  return (
    <Modal
      isVisible={modalVisible}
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
      style={{
        marginTop: 0,
        marginRight: 0,
        marginBottom: 0,
        color: "white",
        borderColor: "white",
        border: "2px",
      }}
    >
      <View style={styles.modalView}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#3933ff" }]}
          onPress={() => {
            // console.log("ITEM--  ", props.currentlySelectedItem);
            props.OnSelectionChanged(props.bookItem, "VIEW", props.itemIndex); // currentlySelectedItem can be used locally also.
            setModalVisible(!modalVisible);
            props.ModalClosed();
          }}
        >
          <Text style={{ ...FONTS.h3, color: COLORS.white }}>View Book</Text>
        </TouchableOpacity>
        {/* <TouchableOpacity
          style={[styles.button, { backgroundColor: COLORS.lightGreen }]}
          onPress={() => {
            // console.log("ITEM--  ", props.currentlySelectedItem);
            props.OnSelectionChanged(props.bookItem, "PURCHASE", props.itemIndex); // currentlySelectedItem can be used locally also.
            setModalVisible(!modalVisible);
            props.ModalClosed();
          }}
        >
          <Text style={{ ...FONTS.h3, color: COLORS.white }}>Add to Cart</Text>
        </TouchableOpacity> */}

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#e33843" }]}
          onPress={() => {
            // console.log("ITEM-  ", item.RequestId);
            props.OnSelectionChanged(props.bookItem, "CANCEL", props.itemIndex);
            setModalVisible(!modalVisible);
            props.ModalClosed();
          }}
        >
          <Text
            style={{
              ...FONTS.h3,
              color: COLORS.white,
              textTransform: "capitalize",
            }}
          >
            DENY REQUEST
          </Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};
export default SelectOptionModal;

const styles = StyleSheet.create({
  button: {
    width: 200 * em,
    height: 51 * em,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SIZES.base,
    marginLeft: SIZES.base,
    marginTop: 13 * em,
    // backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
  },
  mainView: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    height: 40,
    backgroundColor: COLORS.secondary,
    borderRadius: SIZES.radius,
    marginTop: SIZES.radius,
  },
  // ---- Modal style ----
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    // marginTop: 22 * hm,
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
  modalView: {
    alignSelf: "flex-end",
    backgroundColor: COLORS.black,
    borderRadius: 0,
    padding: 11 * em,
    marginRight: 41 * em,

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
});
