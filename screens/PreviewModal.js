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
  Platform,
} from "react-native";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import config from "../config.json";
import common from "../services/common";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";

const PreviewModal = (props) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [modalVisible, setModalVisible] = useState(props.isVisible);
  var [appDocPath] = React.useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );

  var pic = null,
    userPhoto,
    deviceResln,
    bookDir,
    bookLocalPath;

  useEffect(() => {
    async function fetchData() {
      //  console.log("IN Modal---  ", props.item)
      deviceResln = await common.getAsyncVal("RESOLUTION");
      setModalVisible(props.isVisible);
    }
    fetchData();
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
        <ScrollView style={styles.modalView} horizontal={true}>
          {props.item.map((bookItem, index) => (
            <View>
              <Image
                source={
                  icons.user_icon
                  //   {
                  // uri: appDocPath + "book-photos/" + bookItem.ImagePath + "/" + bookItem.Name + "/" + deviceResln + "/" + bookItem.PageName + "/JPG"
                  // }
                }
                resizeMode="cover"
                style={{
                  width: 120 * em,
                  height: 120 * em,
                  borderRadius: 20,
                }}
              />
              <Text style={styles.modalText}>{bookItem.PageName}</Text>
            </View>
          ))}
          <TouchableOpacity
            style={{ alignSelf: "flex-start" }}
            onPress={() => {
              setModalVisible(!modalVisible);
              props.ModalClosed();
            }}
          >
            <Image
              source={icons.close_icon}
              style={{
                width: 20 * em,
                height: 20 * em,
                tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
};
export default PreviewModal;

const styles = StyleSheet.create({
  button: {
    width: 150,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SIZES.base,
    marginLeft: SIZES.base,
    // backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
  },
  mainView: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    height: 100,
    backgroundColor: COLORS.secondary,
    borderRadius: SIZES.radius,
    marginTop: SIZES.radius,
  },
  // ---- Modal style ----
  centeredView: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22 * hm,
    height: H,
    width: W,
    // backgroundColor:COLORS.primary
  },
  modalView: {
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
    width: 180 * em,
    backgroundColor: COLORS.royalBlue,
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
