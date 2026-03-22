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

const InstructionModal = (props) => {
  var [modalVisible, setModalVisible] = useState(props.isVisible);

  useEffect(() => {
    setModalVisible(props.isVisible);
  });

  return (
    <Modal
      isVisible={modalVisible}
      // onSwipeComplete={() => {
      //   setModalVisible(!modalVisible);
      //   props.ModalClosed();
      // }}
      // swipeDirection="left"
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
        <ScrollView
          style={{ bounces: true }}
          contentContainerStyle={styles.boxContainer}
          showsVerticalScrollIndicator
          alwaysBounceVertical
        >
          <View style={styles.headView}>
            <Image source={icons.menu_icon} style={styles.image} />
            <View style={{ paddingTop: -8 * em }}>
              <Text style={styles.modalText}>
                o FamilyDetails: (NEW USERS, START HERE)
              </Text>
              <Text
                style={[
                  styles.modalText,
                  { flexWrap: "wrap", marginLeft: 2 * em },
                ]}
              >
                • Family Admin: Create and manage Children and Guest Reader
                profiles, edit your family profile, and review your subscription
                status.
              </Text>
              <Text style={[styles.modalText, { marginLeft: 2 * em }]}>
                • Reader Only Users: Review your family connections and Guest
                Reader Invitations.
              </Text>
              <Text style={styles.modalText}>
                o My Details: Personal profile, settings, and review your
                subscription status.
              </Text>
            </View>
          </View>
          <View style={styles.headView}>
            <Image source={icons.sub_icon} style={styles.imgSubs} />
            <View>
              <Text style={styles.modalText}>
                o Purchase subscriptions for your family or connected families.
              </Text>
              <Text style={styles.modalText}>o Upgrade subscriptions.</Text>
            </View>
          </View>
          <View style={styles.headView}>
            <Image source={icons.bookstore_icon} style={styles.image} />
            <Text style={[styles.modalText, { marginTop: 4 * em }]}>
              o Unsubscribed users can preview all books available to subscribed
              readers.
            </Text>
          </View>
          <View style={styles.headView}>
            <Image source={icons.book_shelf_icon1} style={styles.image} />
            <View>
              <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap" }}>
                <Text style={styles.modalpoint}>o</Text>
                <Text style={[styles.modalText, { fontWeight: "700" }]}>
                  Parent and Guest Readers
                </Text>
                <Text style={styles.modalText}>
                  can VIEW BOOKS available for their connected families.
                </Text>
              </View>
              <Text style={styles.modalText}>
                o Displays what children you have recorded books for.
              </Text>
              <Text style={styles.modalText}>
                o Readers can ADD RECORDINGS for children in their family
                connections.
              </Text>
              <Text style={styles.modalText}>
                o This is NOT where children access their personalized
                libraries.
              </Text>
            </View>
          </View>
          <View style={styles.headView}>
            <Image
              source={icons.child_switch}
              style={[styles.image, { borderRadius: (25 * em) / 2 }]}
            />
            <View>
              <View style={{ flex: 1, flexDirection: "row" }}>
                <Text style={styles.modalpoint}>o</Text>
                <Text style={[styles.modalText, { fontWeight: "700" }]}>
                  CHILD’S ACCESS
                </Text>
                <Text style={styles.modalText}>
                  to their personalized library of books.
                </Text>
              </View>
              <Text style={styles.modalText}>
                o This option is only visible for a Parent Admin to allow access
                to the child.
              </Text>
            </View>
          </View>
          <View style={styles.headView}>
            <Image source={icons.wishlist_icon} style={styles.image} />
            <View>
              <Text style={[styles.modalText, { flexWrap: "wrap" }]}>
                o Children of unsubscribed families will select books they are
                interested in having access to. You can subscribe the family to
                Storytime Owls and they will receive access to the full library
                of books. Subscriptions can be given as a gift from a guest
                reader.
              </Text>
            </View>
          </View>
          <View style={styles.headView}>
            <Image source={icons.record_icon1} style={styles.image} />
            <View>
              <Text style={styles.modalText}>
                o Record incoming read requests for individual children.
              </Text>
              <Text style={styles.modalText}>
                o Family Admin management of outgoing read requests for
                individual children.
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};
export default InstructionModal;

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
  boxContainer: {
    flexDirection: "column",
    paddingRight: 20 * em,
    // paddingBottom: 10 * em,
  },
  headView: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: COLORS.white,
    paddingHorizontal: 8 * em,
    marginBottom: 4 * hm,
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    fontSize: SIZES.body4,
    alignSelf: "flex-start",
    color: COLORS.black,
    marginBottom: 4 * em,
    paddingRight: 8 * em,
    // marginRight: 2 * em
  },
  modalText1: {
    fontSize: SIZES.body4,
    alignSelf: "center",
    paddingRight: 16 * em,
    color: COLORS.black,
    marginHorizontal: 4 * em,
  },
  modalpoint: {
    fontSize: SIZES.body4,
    alignSelf: "flex-start",
    color: COLORS.black,
    marginBottom: 4 * em,
    paddingRight: 3 * em,
  },
  image: {
    width: 25 * em,
    height: 25 * em,
    marginRight: 8 * em,
  },
  imgSubs: {
    width: 22 * em,
    height: 22 * em,
    marginRight: 11 * em,
  },
});
