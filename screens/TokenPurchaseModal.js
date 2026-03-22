import React from "react";
import { useEffect, useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
} from "react-native";
import Modal from "react-native-modal";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import config from "../config.json";
import common from "../services/common";
import coreService from "../services/coreService";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import RNFS, { exists } from "react-native-fs";
//import { each } from "underscore";
import { useNavigation } from "@react-navigation/native";

const TokenPurchaseModal = (props) => {
  const navigation = useNavigation();
  var [TransactionID, setTransactionID] = useState();
  var [poData, setPOData] = useState([]);
  var [tokenCount, setTokenCount] = useState([]);
  var [cartItems, setCartItems] = useState([]);
  var [appDocPath] = useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  var [tokenModalVisible, setTokenModalVisible] = useState(props.isVisible);
  var plans = props.Plans;
  var token = props.JWTToken;
  var SubsDetails = props.SubscriptionDetails;
  var userData = props.UserData;
  var [appBookPath] = React.useState(appDocPath + "book-photos/");

  useEffect(() => {
    async function fetchData() {
      setTokenModalVisible(props.isVisible);
      if (SubsDetails) {
        setTokenCount(SubsDetails.Tokens);
      }
      // else if (SubsDetails.ProductID == 2) {
      //   setTokenCount(SubsDetails.Tokens);
      // } else {
      //   setTokenCount(SubsDetails.Tokens);
      // }
    }
    fetchData();
  }, [props.isVisible]);

  const getCurrentDate = (format) => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();
    if (format == "DDMMYYYY") {
      return date + "-" + month + "-" + year; //format: dd-mm-yyyy;
    } else {
      return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
    }
  };

  const setTokenPurchaseData = async (SubscriptionDetails, userData) => {
    //TransactionID =   "FREE-" + Math.floor(1000000000 + Math.random() * 9000000000); // REMOVE HARDCODING
    var PaymentDate = getCurrentDate("DDMMYYYY");
    poData = {
      ProductID: SubscriptionDetails.ProductID,
      FamilyID: SubscriptionDetails.FamilyID,
      UserID: userData.UserID,
      Email: userData.Email,
      PurchaseDate: PaymentDate,
      PaymentID:
        SubscriptionDetails.LatestPayment /*TransactionID - No more needed and payment id must match the last payment id so that cancellation works as expected*/,
      StripeSubscriptionID: SubscriptionDetails.SubScriptionID,
      SubscriptionID: SubscriptionDetails.SubScriptionID,
      PayeeName: userData.FullName,
      ExpiryDate: SubscriptionDetails.ExpiryDate,
      // stripeSubId: stripeSubID,
      // TransactionStatus: "Successful",
    };
    // console.log("poData-- ", poData);
  };

  async function getFreeTokens(poData) {
    try {
      await coreService
        .generateSubsTokens(poData, tokenCount, token)
        .then(async (resp) => {
          //  console.log("RESPONSE FREE TOKENS- ", resp.data);
          if (resp.status === 200) {
            if (poData.ProductID == 1) {
              common.showAlertMsg(
                "Success",
                "Congratulations!!!, free tokens added to your Family Subscriptions",
                "success",
                3000
              );
            } else if (poData.ProductID == 2) {
              common.showAlertMsg(
                "Success",
                "Congratulations!!!, free tokens added to your Family Subscriptions",
                "success",
                3000
              );
            } else {
              common.showAlertMsg(
                "Success",
                "Congratulations!!!, free tokens added to your Family Subscriptions",
                "success",
                3000
              );
            }
          }
        });
    } catch (error) {
      console.log("ERROR IN getFreeTokens- ", error);
    }
  }

  // async function checkAndAddToCart(selectedItem) {
  //     var ocd = await common.getAsyncVal("CartData");
  //     var oldCartData = ocd ? ocd : [];
  //     console.log("### OLD Cart Data   " +  JSON.stringify(oldCartData));
  //   //  // var checkOCD = (oldCartData.length > 0 && oldCartData.filter(obj => obj.RequestId === selectedItem.RequestId)) ? true : false;
  //   //  // const found = oldCartData.some(obj => requestId.includes(obj.RequestId));

  //   //  const found = (oldCartData && oldCartData.length > 0) ? oldCartData.some(obj => obj.RequestId === selectedItem.RequestId) : null;
  //   //  console.log(" RequestId Found- ", found);
  //    var found = false;
  //    await takeAction(found, oldCartData, selectedItem);
  //   };

  //   async function takeAction(found, oldCartData, selectedItem){
  //     if (found)
  //     {
  //       common.showAlertMsg("Info", "Item already added to cart", "warning", 3000);
  //     }
  //     else
  //     {cartItems = [...oldCartData, selectedItem];
  //     //  console.log("### Latest Cart Data    " +  JSON.stringify(cartItems));

  //       common.setAsyncVal("CartData", cartItems);
  //       common.showAlertMsg("Info", "Item added to cart", "info", 3000);
  //     }
  //   };

  return (
    <View>
      <Modal
        isVisible={tokenModalVisible}
        onSwipeComplete={() => {
          setTokenModalVisible(false);
          props.ModalClosed();
        }}
        swipeDirection="right"
        onBackdropPress={() => {
          setTokenModalVisible(false);
          props.ModalClosed();
        }}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        // backgroundColor="gray"
        style={{
          position: "absolute",
          marginTop: 0,
          marginRight: 0,
          marginBottom: 0,
          color: "white",
          borderColor: "white",
          border: 2 * em,
          right: 0,
        }}
      >
        <View style={styles.rightMenuView}>
          <View style={styles.modalView}>
            <View style={styles.modalView}>
              <View style={styles.modalText}>
                <Text
                  style={[
                    styles.modalText,
                    { fontSize: SIZES.body2, color: "#e33843" },
                  ]}
                >
                  Used all the Tokens!!!
                </Text>
                <Text style={[styles.modalText, { fontSize: SIZES.body2 }]}>
                  Get more free tokens to record
                </Text>
              </View>
              <View style={[styles.modalItem, { backgroundColor: "#3933ff" }]}>
                <TouchableOpacity
                  style={[
                    styles.button,
                    {
                      width: "100%",
                      alignItems: "center",
                      marginTop: 13 * hm,
                    },
                  ]}
                  onPress={async () => {
                    console.log("SubsDetails-- ", SubsDetails);
                    await setTokenPurchaseData(SubsDetails, userData);
                    await getFreeTokens(poData);
                    //  await checkAndAddToCart(poData);
                    setTokenModalVisible(false);
                    props.ModalClosed();
                  }}
                >
                  <Text style={[styles.modalText, { fontSize: SIZES.body3 }]}>
                    OK
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={[styles.modalItem, { backgroundColor: "#e33843" }]}>
                <TouchableOpacity
                  style={[
                    styles.button,
                    {
                      width: "100%",
                      alignItems: "center",
                      marginTop: 13 * hm,
                    },
                  ]}
                  onPress={() => {
                    setTokenModalVisible(false);
                    props.ModalClosed();
                  }}
                >
                  <Text style={[styles.modalText, { fontSize: SIZES.body3 }]}>
                    CANCEL
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={[{ opacity: 1, height: 80 * hm }]} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
export default TokenPurchaseModal;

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
    padding: 16 * em,
    marginTop: 200 * hm,
    borderRadius: 20 * em,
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
  // MODAL STYLE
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
    marginRight: 8 * em,
    borderBottomWidth: 1 * em,
    borderRadius: 8 * em,
    height: 110 * hm,
  },

  rightMenuView: {
    flex: 1,
    justifyContent: "flex-end",
    alignSelf: "flex-end",
    alignItems: "center",
    marginTop: 0,
    marginEnd: 0,
  },
  modalView: {
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 11,
    backgroundColor: COLORS.black,
    borderRadius: 0,
    paddingRight: 11,
    paddingLeft: 11,
    paddingTop: 11,
    paddingBottom: 11,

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
});
