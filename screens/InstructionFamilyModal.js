import React from "react";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity } from "react-native";
import Modal from "react-native-modal";
import { em, hm } from "../constants/uivar";
import { COLORS, SIZES, icons } from "../constants";

const InstructionFamilyModal = (props) => {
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
      //  animationOut="slideOutLeft"
      // backgroundColor="gray"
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
          <Image
            source={icons.family_icon}
            style={[styles.image, { borderRadius: (25 * em) / 2 }]}
          />
          <View>
            <Text style={styles.modalText}>
              o Family Admin: Create and manage Children and Guest Reader
              profiles.
            </Text>
            <Text style={styles.modalText}>
              o See/manage families you are connected with.
            </Text>
          </View>
        </View>
        <View style={styles.headView}>
          <Image
            source={icons.owlLetterBlue}
            style={[styles.image, { borderRadius: (25 * em) / 2 }]}
          />
          <View>
            <Text style={styles.modalText}>
              o Accept invitations to be a Guest Reader.
            </Text>
            <Text style={styles.modalText}>
              o Family admin can invite Guest Readers and view or cancel pending
              invitations.
            </Text>
          </View>
        </View>
        <View style={styles.headView}>
          <Image
            source={icons.owlGreenCoin}
            style={[styles.image, { borderRadius: (25 * em) / 2 }]}
          />
          <View>
            <Text style={styles.modalText}>
              o Review the number of family tokens available for recordings.
            </Text>
            <Text style={styles.modalText}>o Review subscription details.</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};
export default InstructionFamilyModal;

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
    marginBottom: 4 * em,
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    fontSize: SIZES.body4,
    alignSelf: "flex-start",
    paddingRight: 16 * em,
    color: COLORS.black,
    marginHorizontal: 4 * em,
  },
  image: {
    width: 25 * em,
    height: 25 * em,
    marginRight: 8 * em,
  },
});
