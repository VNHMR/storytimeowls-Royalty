import React from "react";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm } from "../constants/uivar";
import { COLORS, SIZES, icons } from "../constants";

const InformationModal = (props) => {
  var [modalVisible, setModalVisible] = useState(props.isVisible);

  useEffect(() => {
    setModalVisible(props.isVisible);
  });

  return (
    <Modal
      isVisible={modalVisible}
      // onSwipeComplete={() => {                                 // commented out for vertical scrolling
      //   setModalVisible(!modalVisible);
      //   props.ModalClosed();;
      // }}
      // swipeDirection="left"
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
        <View>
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
          <ScrollView
            style={{ bounces: true }}
            contentContainerStyle={styles.boxContainer}
            showsVerticalScrollIndicator
            alwaysBounceVertical
          >
            <View style={styles.headView}>
              <Image source={icons.star_icon} style={styles.imgStar} />
              <Text style={styles.modalText}>
                “Make the recording personal by using the child's name and
                sharing things about yourself. Engage them in the story by
                sharing things you see in the illustrations and asking them what
                they like best.” (Example: Sophia, look at that red apple on the
                tree, it looks delicious. Do you like apples as much as I do?).
              </Text>
            </View>
            <View style={styles.headView}>
              <Image source={icons.star_icon} style={styles.imgStar} />
              <Text style={styles.modalText}>
                Maximum page recording is 45 seconds.
              </Text>
            </View>
            <View style={styles.headView}>
              <Image
                source={icons.record_icon}
                style={[styles.image, styles.imgRecord]}
              />
              <Text style={[styles.modalText, { marginTop: -4 * em }]}>
                Start recording of story text and personal content.
              </Text>
            </View>
            <View style={styles.headView}>
              <Text style={styles.modalTextBold}>
                NOTE: Pressing record will overwrite an existing page recording.
              </Text>
            </View>
            <View style={[styles.headView, { paddingLeft: 6 * em }]}>
              <Image
                source={icons.playAudio}
                // resizeMode="cover"
                style={styles.imgPlay}
              />
              <Text style={[styles.modalText, { marginTop: -4 * em }]}>
                Play recording.
              </Text>
            </View>
            <View style={styles.headView}>
              <Image source={icons.back_icon} style={styles.arrow} />
              <Image
                source={icons.next_icon}
                style={[styles.arrow, { marginRight: 6 * em }]}
              />
              <Text style={[styles.modalText, { marginTop: -4 * em }]}>
                Navigate book pages previous/next or swipe the page.
              </Text>
            </View>
            <View style={styles.headView}>
              <Image
                source={icons.menu_button}
                // resizeMode="cover"
                style={{
                  // position: "absolute",
                  width: 27 * em,
                  height: 27 * em,
                  alignSelf: "flex-end",
                  //  marginBottom: 2 * em,
                  marginRight: 8 * em,
                  marginLeft: 2 * em,
                  //  tintColor:COLORS.black
                }}
              />
              <Text style={[styles.modalText, { marginTop: -2 * em }]}>
                Menu options within book mode
              </Text>
            </View>
            <View style={styles.imageView}>
              <Image source={icons.home_icon} style={styles.image} />
              <Text style={styles.modalText}>Home</Text>
            </View>
            <View style={styles.imageView}>
              <Image
                source={icons.startOver}
                style={{
                  width: 23 * em,
                  height: 23 * em,
                  marginRight: 8 * em,
                }}
              />
              <Text style={styles.modalText}>Return to Coverpage</Text>
            </View>
            <View style={styles.imageView}>
              <Image source={icons.hide_icon} style={styles.image} />
              <Text style={styles.modalText}>Hide story text</Text>
            </View>
            <View style={[styles.imageView, { marginTop: -2 * em }]}>
              <Image source={icons.show_icon} style={styles.image} />
              <Text style={styles.modalText}>Show story text</Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
export default InformationModal;

const styles = StyleSheet.create({
  modalView: {
    position: "relative",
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
  boxContainer: {
    flexDirection: "column",
    paddingRight: 20 * em,
    // paddingBottom: 10 * em,
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    fontSize: SIZES.body4,
    alignSelf: "center",
    paddingRight: 16 * em,
    color: COLORS.black,
    marginHorizontal: 4 * em,
  },
  modalTextBold: {
    alignSelf: "center",
    paddingRight: 16 * em,
    fontSize: SIZES.body4,
    fontWeight: "bold",
    color: COLORS.black,
    marginLeft: 40 * em,
  },
  imageView: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: COLORS.white,
    paddingHorizontal: 8 * em,
    marginLeft: 20 * em,
  },
  image: {
    width: 25 * em,
    height: 25 * em,
    marginRight: 8 * em,
  },
  arrow: {
    // resizeMode="cover"
    // position: "absolute",
    width: 15 * em,
    height: 15 * em,
    alignSelf: "flex-end",
    marginBottom: 4 * em,
    marginTop: 2 * em,
    marginRight: 1 * em,
    tintColor: COLORS.black,
  },
  imgStar: {
    width: 30 * em,
    height: 30 * em,
    alignSelf: "flex-start",
    marginBottom: 4 * em,
    marginRight: 8 * em,
    //  tintColor:COLORS.black
    // resizeMode="cover"
    // position: "absolute",
  },
  imgPlay: {
    // position: "absolute",
    width: 30 * em,
    height: 30 * em,
    alignSelf: "flex-end",
    marginBottom: 3 * em,
    marginTop: -3 * em,
    marginRight: 6 * em,
    marginLeft: 2 * em,
    //  tintColor:COLORS.black
  },
  imgRecord: {
    marginLeft: 2 * em,
    alignSelf: "flex-end",
    // marginBottom: 8 * em,
    tintColor: COLORS.white,
    borderRadius: (25 * em) / 2,
    backgroundColor: COLORS.royalBlue,
  },
});
