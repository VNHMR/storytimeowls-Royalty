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

const TokenModalList = (props) => {
  const navigation = useNavigation();
  const [deviceResln, setDeviceResolution] = useState(props.deviceResln);
  var [TransactionID, setTransactionID] = useState();
  var [poData, setPOData] = useState([]);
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
  var [tokenModalVisible, setTokenModalVisible] = useState(false);
  var NumberOfTokens = props.TokenList.length;
  var BookList = props.BookList;
  var [appBookPath] = React.useState(appDocPath + "book-photos/");
  useEffect(() => {
    async function fetchData() {
      //console.log("Inside useEffect ", props.isVisible)
      if (props.isVisible === true) {
        //console.log("Opening modal: TokenModalList}");
        setTokenModalVisible(true);
      } else {
        //console.log("Closing modal: TokenModalList}");
        setTokenModalVisible(false);
      }
    }

    fetchData();
  }, [props.isVisible, props.TokenList]);

  var updateRequestStatus = async (requestID, reqStatus, reqStatusText) => {
    try {
      //console.log('INSIDE UPDATE STATUS  -- ', requestID, reqStatus, reqStatusText);
      if (requestID) {
        var apiResponse = await coreService.updateRequestStatus(
          props.JWTToken,
          requestID,
          reqStatus,
          reqStatusText
        );
        if (apiResponse.data.isSuccess === true) {
          console.log("Request Accepted");
          //  getAllReadRequest();
        }
      }
    } catch (error) {
      if (!(error.response.status == 200)) {
        common.showAlertMsg(
          "ERROR",
          error.response.data.error,
          "warning",
          3000
        );
      }
      await common.callWriteLog(error, "updateRequestStatus");
    }
  };
  const goToRelevantScreen = async (item, fromName, toName) => {
    //console.log(' goToRelevantScreen => METHOD DATA IS - ' + item, fromName, toName);
    //console.log('Book--  ', item.BookName);
    var bookPath =
      appBookPath +
      props.BookList.find((key) => key.Name == item.BookName).ImagePath +
      //images.bookImages.find((key) => key.name == item.BookName).UID +
      "/" +
      item.BookName +
      "/" +
      props.deviceResln;
    var bookID = props.BookList.find((key) => key.Name == item.BookName).BookID;
    //bookID = images.bookImages.find((key) => key.name == item.BookName).id;

    console.log("BOOK PATH IS -" + bookPath);
    await RNFS.exists(bookPath).then(async (resp) => {
      //console.log('IS PATH EXIST  ', resp);
      resp
        ? await RNFS.readDir(bookPath + "/").then((result) => {
            // number of files in a folder
            const numOfItems = result.length;
            console.log("NUMBER OF PAGES-   ", numOfItems);
            if (numOfItems > 8) {
              getAllPagesNavigate(bookID, item.BookName, fromName, toName);
            } else {
              console.log("@@@ cleanBookStorage & move on to BookDetail  ");
              cleanBookStorage(bookID);
              navigation.navigate("BookDetail", {
                bookItem: props.BookList.filter(
                  (bookList) => bookList.Name == item.BookName
                )[0],
                bookList: BookList,
                //recordFromName: props.UserData.FullName,
                recordFromName: fromName,
                recordToName: toName,
                childItem: "",
                wishList: null,
                mode: "Record",
                familyID: item.FamilyID,
                parentScreen: "ReadRequest",
                isPurchased: true,
                reqItem: props.RequestedItem,
              });
            }
          })
        : navigation.navigate("BookDetail", {
            bookItem: props.BookList.filter(
              (bookList) => bookList.Name == item.BookName
            )[0],
            bookList: BookList,
            //recordFromName: props.UserData.FullName,
            recordFromName: fromName,
            recordToName: toName,
            childItem: "",
            wishList: null,
            mode: "Record",
            familyID: item.FamilyID,
            parentScreen: "ReadRequest",
            isPurchased: true,
            reqItem: props.RequestedItem,
          });
    });
  };

  var cleanBookStorage = async (bookID) => {
    var bookItm = props.BookList.find((key) => key.BookID === bookID);

    console.log("CLEANING IMAGES FOR-  ", bookItm.Name);
    var pagesLocalFolder = appBookPath + bookItm.ImagePath + "/" + bookItm.Name;
    console.log(pagesLocalFolder);
    await RNFS.exists(pagesLocalFolder).then((exists) => {
      console.log("IS THE BOOK EXIST IN THE DEVICE?   ", exists);
      if (exists) {
        RNFS.unlink(pagesLocalFolder);
      }
    });
  };

  const updateTokenStatus = async (TokenID) => {
    try {
      const response = await coreService.updateTokenStatus(
        props.JWTToken,
        TokenID,
        1,
        "Using",
        props.RequestedItem.RequestId
      );
      if (response.status === 200) {
        await updateRequestStatus(
          props.RequestedItem.RequestId,
          "2",
          "Accepted"
        );
        await goToRelevantScreen(
          props.RequestedItem,
          props.UserData.FullName,
          props.RequestedItem.REQUESTOR
        );
      }
    } catch (error) {
      console.log(error);
      await common.callWriteLog(error, "updateTokenStatus");
    }
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  const setTokenPurchaseData = async (reqDetail) => {
    // console.log("CURR SEL ITEM -" + JSON.stringify(currentlySelectedItem));

    console.log("REQ DETAILS  -" + JSON.stringify(reqDetail));
    // var bookID = bookList.find(
    //   (key) => key.Name == bookName // currentlySelectedItem.Name
    // ).BookID;
    TransactionID = Math.floor(1000000000 + Math.random() * 9000000000); // REMOVE HARDCODING
    var PaymentDate = getCurrentDate();
    poData = {
      // PO PAYMENT FIELDS
      TransactionID: TransactionID,
      PaymentType: "CC",
      PaymentStatus: "Successful",
      PaymentDate: PaymentDate,
      PayeeName: props.UserData.FullName,
      ItemName: "Token",
      ItemType: "Token",

      // PERSONAL FIELDS
      Amount: 15, //HARD CODED
      Comments: "5 Tokens Purchased",
      TransectionStatus: "Successful",
      PurchaseDate: getCurrentDate(),
      UserID: props.UserData.UserID,
      RequestId: 0,
      SubscriptionID: null, //Math.floor(100000 + Math.random() * 900000),
      BookID: 0, // bookID,
      BookName: "Token Package",
      UserName: props.UserData.FullName,
      Email: props.UserData.Email,
      FamilyID: reqDetail.FamilyID,
      FamilyName: reqDetail.FamilyName,
      OrderSummery: "Token Purchased",
    };

    console.log("poData-- ", poData);
  };

  async function checkAndAddToCart(selectedItem) {
    var ocd = await common.getAsyncVal("CartData");
    var oldCartData = ocd ? ocd : [];
    console.log("### OLD Cart Data   " + JSON.stringify(oldCartData));
    //  // var checkOCD = (oldCartData.length > 0 && oldCartData.filter(obj => obj.RequestId === selectedItem.RequestId)) ? true : false;
    //  // const found = oldCartData.some(obj => requestId.includes(obj.RequestId));

    //  const found = (oldCartData && oldCartData.length > 0) ? oldCartData.some(obj => obj.RequestId === selectedItem.RequestId) : null;
    //  console.log(" RequestId Found- ", found);
    var found = false;
    await takeAction(found, oldCartData, selectedItem);
  }

  async function takeAction(found, oldCartData, selectedItem) {
    if (found) {
      common.showAlertMsg(
        "Info",
        "Item already added to cart",
        "warning",
        3000
      );
    } else {
      cartItems = [...oldCartData, selectedItem];
      //  console.log("### Latest Cart Data    " +  JSON.stringify(cartItems));

      common.setAsyncVal("CartData", cartItems);
      common.showAlertMsg("Info", "Item added to cart", "info", 3000);
    }
  }

  const getAllPagesNavigate = async (bookID, bookName, fromName, toName) => {
    try {
      await coreService.getAllBookPages(bookID).then((resp) => {
        navigation.navigate("BookContent", {
          bookItem: BookList.filter((bookList) => bookList.Name == bookName)[0],
          bookPages: resp.data,
          reqItem: props.RequestedItem,
          recordFromName: fromName,
          recordToName: toName,
          recFlag: true,
          mode: props.mode,
          isPurchased: true,
          parentScreen: "ReadRequest",
        });
      });
    } catch (err) {
      console.log("ERROR in getAllPagesNavigate : " + err);
      await common.callWriteLog(err, "Reading Corner");
    }
  };

  const AllTokenList = props.TokenList.map((element, index) => {
    {
      return element.StatusText === "Created" ? (
        <TouchableOpacity
          style={[styles.modalItem]}
          onPress={() => {
            updateTokenStatus(element.TokenID);
            setTokenModalVisible(!props.isVisible);
            props.ModalClosed();
          }}
          key={index}
        >
          <Image
            style={{
              alignSelf: "flex-end",
              marginLeft: 8 * em,
              width: 37 * em,
              height: 37 * em,
              borderRadius: 37 / 2,
              zIndex: 1000,
            }}
            source={icons.token_icon}
          />
          <Text style={styles.modalText}>{"Token"}</Text>
        </TouchableOpacity>
      ) : null;
    }
  });

  return (
    <View>
      <Modal
        isVisible={tokenModalVisible}
        onSwipeComplete={() => {
          setTokenModalVisible(!tokenModalVisible);
          props.ModalClosed();
        }}
        swipeDirection="right"
        onBackdropPress={() => {
          setTokenModalVisible(!tokenModalVisible);
          props.ModalClosed();
        }}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        // backgroundColor="gray"
        style={styles.modalStyleView}
      >
        <View style={styles.rightMenuView}>
          <View style={styles.modalView}>
            {NumberOfTokens > 0 ? (
              <ScrollView>{AllTokenList}</ScrollView>
            ) : (
              <View style={styles.modalView}>
                <View style={styles.modalText}>
                  <Text
                    style={[
                      styles.modalText,
                      { fontSize: SIZES.body2, color: "#e33843" },
                    ]}
                  >
                    No Tokens!
                  </Text>
                  <Text style={[styles.modalText, { fontSize: SIZES.body2 }]}>
                    Get tokens to record
                  </Text>
                </View>
                <View
                  style={[styles.modalItem, { backgroundColor: "#3933ff" }]}
                >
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
                      // console.log("SELECTED BOOK TOKEN- ", props.RequestedItem);
                      await setTokenPurchaseData(props.RequestedItem); // Required for FamilyID and Family name.
                      await checkAndAddToCart(poData);
                      setTokenModalVisible(false);
                      props.ModalClosed();

                      //NAVIGATE TO CART WITH TOKEN REQUEST in ASYNC STORAGE
                    }}
                  >
                    <Text style={[styles.modalText, { fontSize: SIZES.body3 }]}>
                      BUY
                    </Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={[styles.modalItem, { backgroundColor: "#e33843" }]}
                >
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
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default TokenModalList;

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
});
