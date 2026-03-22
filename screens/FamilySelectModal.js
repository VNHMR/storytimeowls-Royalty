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
import { useNavigation } from "@react-navigation/native";
import common from "../services/common";

const FamilySelectModal = (props) => {
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [modalVisible, setModalVisible] = useState(props.isVisible);
  const navigation = useNavigation();
  const [myFamilyID, setMyFamilyID] = useState("");
  const [myFamilySubs, setMyFamilySubs] = useState([]);
  var [logUser, setLogUser] = useState([]);
  const [deviceResln, setDeviceResolution] = useState("");
  var [userData, setUserData] = useState([]);
  useEffect(() => {
    async function fetchData() {
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setUserData(loggedUserData);
      setMyFamilyID(loggedUserData.FamilyID);
      setModalVisible(props.isVisible);
      var loggedUser = await common.getAsyncVal("LoggedUser");
      setLogUser(loggedUser);
      const res = await common.getAsyncVal("RESOLUTION");
      setDeviceResolution(() => {
        return res;
      });
      var Subs = props.familyModalData.subscribed;
      var famSubs = Subs.filter(
        (key) => key.FamilyID == loggedUserData.FamilyID
      );
      setMyFamilySubs(famSubs);
    }
    fetchData();
  }, []);

  const upgradeList = () => {
    return (
      <View>
        <Text style={styles.modalText}>Upgrade the Subscription For</Text>
        {myFamilySubs.map((element, index) => {
          // Add the condition to check if element.PayeeName is equal to logUser.FullName
          if (element.UserID === userData.UserID) {
            return (
              <View key={index}>
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    //  {width:   deviceResln == "1920X1080" ?  300 * em : 220 * em }
                  ]}
                  onPress={() => {
                    props.ModalClosed();
                    if (element.SubscriptionStatus === "Cancelled") {
                      common.showAlertMsg(
                        "ERROR: ",
                        `This Subscription Was Cancelled and can't be altered as of now`,
                        "danger",
                        3000
                      );
                    } else {
                      navigation.navigate("UpgradeProduct", {
                        familyID: element.FamilyID,
                        currentProduct: element.ProductID,
                      });
                    }
                  }}
                >
                  <View style={styles.modalItemColumn}>
                    <View style={styles.modalItemRow}>
                      <Image
                        source={
                          element.FamilyAvatarID != 1 &&
                          element.FamilyAvatarID != null
                            ? { uri: userImagePath + element.FamilyAvatarID }
                            : icons.family_icon
                        }
                        style={styles.avatarImg}
                      />
                      <Text style={styles.modalText}>{element.FamilyName}</Text>
                      {myFamilyID === element.FamilyID &&
                      userData.UserTypeID == "2" ? (
                        <Text
                          style={[
                            styles.modalText,
                            { color: COLORS.lightGray3, fontSize: 17 },
                          ]}
                        >
                          (My Family)
                        </Text>
                      ) : (
                        <Text
                          style={[styles.modalText, { marginRight: 50 * em }]}
                        ></Text>
                      )}
                    </View>
                    <Text
                      style={[styles.modalText, { alignSelf: "flex-start" }]}
                    >
                      Current Plan: {element.ProductName}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            );
          } else {
            return null;
            // <View style={{ marginTop: 5 * em }} key={index}>
            //   <TouchableOpacity
            //     style={[
            //       styles.modalItem,
            //       //  {width:   deviceResln == "1920X1080" ?  300 * em : 220 * em }
            //     ]}
            //     onPress={() => {
            //       props.ModalClosed();
            //       common.showAlertMsg(
            //         "ERROR: ",
            //         `Only the person who bought the subscription can upgrade it `,
            //         "danger",
            //         3000
            //       );
            //     }}
            //   >
            //     <View style={styles.modalItemColumn}>
            //       <View style={styles.modalItemRow}>
            //         <Image
            //           source={
            //             element.FamilyAvatarID != 1 &&
            //             element.FamilyAvatarID != null
            //               ? { uri: userImagePath + element.FamilyAvatarID }
            //               : icons.family_icon
            //           }
            //           style={styles.avatarImg}
            //         />
            //         <Text style={styles.modalText}>{element.FamilyName}</Text>
            //         {myFamilyID === element.FamilyID && (
            //           <Text
            //             style={[
            //               styles.modalText,
            //               { color: COLORS.lightGray3, fontSize: 17 },
            //             ]}
            //           >
            //             (My Family)
            //           </Text>
            //         )}
            //       </View>
            //       <Text
            //         style={[styles.modalText, { alignSelf: "flex-start" }]}
            //       >
            //         Current Plan: {element.ProductName}
            //       </Text>
            //     </View>
            //   </TouchableOpacity>
            // </View>
          }
        })}
      </View>
    );
  };

  const buyList = () => {
    return (
      <View>
        <Text style={styles.modalText}>Buy New Subscription For</Text>
        {props.familyModalData.notSubscribed.map((element, index) => {
          {
            return (
              <View key={index}>
                <TouchableOpacity
                  style={[styles.modalItem, { height: 100 * hm }]}
                  onPress={() => {
                    props.ModalClosed();
                    navigation.navigate("ProductScreen", {
                      familyID: element.FamilyID,
                    });
                  }}
                >
                  <Image
                    source={
                      element.FamilyAvatarID != 1 &&
                      element.FamilyAvatarID != null
                        ? { uri: userImagePath + element.FamilyAvatarID }
                        : icons.family_icon
                    }
                    style={styles.avatarImg}
                  />
                  <Text style={styles.modalText}>{element.FamilyName}</Text>
                  {myFamilyID === element.FamilyID &&
                  userData.UserTypeID == "2" ? (
                    <Text
                      style={[
                        styles.modalText,
                        { color: COLORS.lightGray3, fontSize: 17 },
                      ]}
                    >
                      (My Family)
                    </Text>
                  ) : (
                    <Text
                      style={[styles.modalText, { marginRight: 50 * em }]}
                    ></Text>
                  )}
                </TouchableOpacity>
              </View>
            );
          }
        })}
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
          {props.familyModalData &&
          props.familyModalData.notSubscribed.length > 0 ? (
            buyList()
          ) : (
            <></>
          )}
          {props.familyModalData &&
          //  props.familyModalData.subscribed.length > 0 ? (                                 // Added fix for IAP own family upgrade
          myFamilySubs.length > 0 ? (
            upgradeList()
          ) : (
            <></>
          )}
          <View style={{ marginBottom: 24 }}></View>
        </ScrollView>
      </Modal>
    </>
  );
};

export default FamilySelectModal;

const styles = StyleSheet.create({
  // ---- Modal style ----

  modalText: {
    alignSelf: "center",
    paddingRight: 4 * em,
    paddingVertical: 2 * hm,
    fontWeight: "bold",
    // fontSize: 17,
    color: COLORS.white,
    margin: 4 * em,
    textTransform: "capitalize",
  },
  modalItem: {
    backgroundColor: "#0600d7", //#3933ff - Another color choice we have
    display: "flex",
    flexWrap: "wrap",
    //  flexDirection: "row",
    justifyContent: "center",
    padding: 4 * em,
    marginHorizontal: 4 * hm,
    marginRight: 4 * em,
    marginTop: 4 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
    height: 140 * hm,
  },
  modalItemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalItemColumn: {
    alignItems: "flex-start",
    flexDirection: "column",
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
    marginHorizontal: 8 * em,
    width: 37 * em,
    height: 37 * em,
    borderRadius: (37 * em) / 2,
    zIndex: 1000,
  },
});
