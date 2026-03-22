import React from "react";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity } from "react-native";
import Modal from "react-native-modal";
import { em, hm } from "../constants/uivar";
import { COLORS, SIZES, icons } from "../constants";

const InstructionRequestModal = (props) => {
  var [modalVisible, setModalVisible] = useState(props.isVisible);

  useEffect(() => {
    setModalVisible(props.isVisible);
  });

  return (
    <Modal
      isVisible={modalVisible}
      onSwipeComplete={() => {
        setModalVisible(!modalVisible);
        props.ModalClosed();
      }}
      swipeDirection="left"
      onBackdropPress={() => {
        setModalVisible(!modalVisible);
        props.ModalClosed();
      }}
      animationIn="slideInLeft"
      style={styles.modalView}
    >
      <View
        style={{
          backgroundColor: COLORS.white,
          padding: 10 * em,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            setModalVisible(!modalVisible);
            props.ModalClosed();
          }}
        >
          <Image
            source={icons.exitStory_icon}
            // resizeMode="stretch"
            style={{
              // position: "absolute",
              width: 15 * em,
              height: 15 * em,
              alignSelf: "flex-end",
              tintColor: COLORS.black,
            }}
          />
        </TouchableOpacity>
        <View style={styles.headView}>
          <Image source={icons.star_icon} style={styles.imgStar} />
          <Text style={styles.modalText}>
            “Make the recording personal by using the child's name and sharing
            things about yourself. Engage them in the story by sharing things
            you see in the illustrations and asking them what they like best.”
            (Example: Sophia, look at that red apple on the tree, it looks
            delicious. Do you like apples as much as I do?).
          </Text>
        </View>
      </View>
    </Modal>
  );
};
export default InstructionRequestModal;

const styles = StyleSheet.create({
  modalView: {
    position: "absolute",
    marginHorizontal: 50 * em,
    marginVertical: 10 * hm,
    color: "white",
    borderColor: "black",
    borderWidth: 2 * em,
    backgroundColor: COLORS.white,
  },
  headView: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: COLORS.white,
    paddingHorizontal: 8 * em,
  },
  modalText: {
    fontSize: SIZES.body4,
    alignSelf: "center",
    paddingRight: 16 * em,
    color: COLORS.black,
    marginHorizontal: 4 * em,
  },
  imgStar: {
    width: 30 * em,
    height: 30 * em,
    alignSelf: "flex-start",
    marginBottom: 4 * em,
    marginRight: 8 * em,
  },
});
