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
import config from "../config.json";

const ConfirmationModal = (props) => {
    const userImagePath = config.rapidServerPath + config.UserImagePath;
    var [modalVisible, setModalVisible] = useState(props.isVisible);
    var pic = null, userPhoto, requestId;

    useEffect(() => {
     // console.log("IN Modal---  ", props.currentlySelectedItem);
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
        <View style={styles.exitModalView}>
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

          <View
            style={{
              display: "flex",
              flexWrap: "wrap",
            }}
          >
            <View style={styles.exitModalItem}>
            <Text style={{ fontSize: SIZES.body2 }}> Do you wanna delete it...?  </Text>           
            
            </View>
            <View style={{flexDirection:"row", alignSelf:"auto", justifyContent:"space-evenly"}}>
            <TouchableOpacity
            style={styles.buttonModal}
            onPress={() => {
              setModalVisible(!modalVisible);
              props.ModalClosed();
              (props.currentlySelectedItem.IsChildren || props.currentlySelectedItem.IsReader) 
              ? props.OnSelectionChanged((props.currentlySelectedItem))
              : props.OnSelectionChanged((props.currentlySelectedItem), "Family")
            }}
          >
            <Text style={[styles.modalText, { fontSize: SIZES.body3 }]} >
              Yes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
          style={styles.buttonModal}
          onPress={() => {
            setModalVisible(!modalVisible);
            props.ModalClosed();
          }}
        >
          <Text style={[styles.modalText, { fontSize: SIZES.body3 }]} >
            No
          </Text>
        </TouchableOpacity>
        </View>
          </View>
        </View>
      </View>
    </Modal>
    );
}
export default ConfirmationModal;

const styles = StyleSheet.create({
  // Modal style
  exitModalView: {
    margin: 20,
     backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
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

  exitModalItem: {
    paddingVertical: 16 * hm,
    backgroundColor: COLORS.amazonGreen,
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    padding: SIZES.padding,
    flexDirection: "row",
    // justifyContent:"space-around",
    //padding:4,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderBottomWidth: 1,
    borderRadius: 8,
  },
  vwSearch: {
    flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16 * em
  },
  icSearch: {
     alignSelf:"center",
     justifyContent: "center",
     padding:2,
    // height: 35*hm,
    // width: 19*em,
    height: 20,
    width: 20,
    backgroundColor: COLORS.black,
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    // opacity:"100%",
    // backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
    //alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 2,
    elevation: 0.5,
  },
  buttonModal: {
    height: 70 * hm,
    marginTop: 20 * hm,
    backgroundColor: COLORS.primary,
    width: 50 * em,
    borderRadius: SIZES.radiusLow,
    alignSelf: "center"
    // paddingHorizontal:2
    // marginBottom:0
  },

  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    paddingVertical: 2,
    paddingLeft: 7,
    fontWeight: "bold",
    alignSelf: "center",
    color: COLORS.white,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
  },
  modalItem: {
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4,
    marginTop: 4,
    marginBottom: 4,
    marginRight: 8,
    borderBottomWidth: 1,
    borderRadius: 8,
  },
});