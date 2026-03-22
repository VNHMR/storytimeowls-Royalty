import React from "react";
import { useEffect, useState } from "react";
import {
  Modal,
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
} from "react-native";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import CheckBox from '@react-native-community/checkbox';

const FamilyListModal = (props) => {
  var [modalVisible, setModalVisible] = useState(props.isVisible);
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  useEffect(() => {
   // console.log("IN Modal---  ", props.item)
    setModalVisible(props.isVisible);
  });

  return (
      <Modal
      style={{
        ...Platform.select({
          ios: { zIndex: 480 },
          android: { elevation: 400 },
        }),
        color: "white",
        // position: "absolute",
      }}
      animationType="fade"
      transparent={true}
      supportedOrientations={["portrait", "landscape"]}
      visible={modalVisible}
      onRequestClose={() => {
        setModalVisible(!modalVisible);
      }}
    >
      <View style={styles.centeredView}>
        <ScrollView style={styles.modalView}>
          <TouchableOpacity
            onPress={() => {
              setModalVisible(!modalVisible);
              props.ModalClosed();
            }}
          >
            <Image
              source={icons.close_icon}
              style={{
                alignSelf: "flex-end",
                width: 30 * em,
                height: 30 * em,
                tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
          {props.item.map((itemm, index) => ( 
            <View
              key={index}
              onPress={() => {
                props.OnSelectionChanged(itemm, props.currentlySelectedItem );   // currentlySelectedItem can be used locally also.
                setModalVisible(!modalVisible);
                props.ModalClosed();
              }}
            >
              <View
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  flexDirection: "column",
                }}
              >
                <View
                  key={itemm.Key}
                  style={[
                    styles.modalItem
                  ]}
                >
                   <Image
                  // TODO: Remove Hardcoded Avatar
                    source={icons.child3_icon}
                    style={{
                      marginLeft: 4 * em,
                      width: 30 * em,
                      height: 30 * em,
                      tintColor: COLORS.white,
                    }}
                  /> 
                  <Text style={styles.modalText}>
                  {itemm.Value}
                  </Text>
                  <CheckBox
                     key={itemm.Key}
                     disabled={false}
                     value={toggleCheckBox}
                     onValueChange={(newValue) => setToggleCheckBox(newValue)}
                  />
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

export default FamilyListModal;

const styles = StyleSheet.create({
  // ---- Modal style ----
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22 * hm,
  },
  modalView: {
    position: "absolute",
    margin: 20 * em,
    borderRadius: 20 * em,
    padding: 16 * em,
    //alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0 * em,
      height: 2 * hm,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2 * em,
    elevation: 0.5,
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
  modalItem: {
    width:180 * em,
    backgroundColor:COLORS.royalBlue,
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4 * em,
    marginVertical: 4 * hm,
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
  },
});