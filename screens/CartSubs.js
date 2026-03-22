import React from "react";
import { useEffect, useState } from "react";
// import { useStripe } from "@stripe/stripe-react-native";
import {
  Modal,
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  ImageBackground,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
} from "react-native";
//import { MaterialIcons, AntDesign, Ionicons, MaterialCommunityIcons } from 'react-native-vector-icons';
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import Library from "./Library";
import _ from "underscore";
import { em, hm, W, H } from "../constants/uivar";
import { COLORS, FONTS, SIZES, icons, images } from "../constants";
import RNFS, { exists } from "react-native-fs";
import config from "../config.json";
import coreService from "../services/coreService";
import common from "../services/common";
import BGImg from "../assets/images/bg_img.jpg";
// import CheckoutScreen  from "./Stripe";

//class Cart extends React.Component {
const CartSubs = ({ route, navigation }) => {
  //  var [modalVisible, setModalVisible] = useState(props.isVisible);
  var [TransactionID, setTransactionID] = useState();
  const { token } = route.params;
  const { currentlySelectedItem } = route.params;
  // const { reqDetail } = route.params;
  const [bookList, setBookList] = useState([]);
  const [bookName, setBookName] = useState([]);
  var [poData, setPOData] = useState([]);
  const [familyName, setFamilyName] = useState([]);
  const [subs, setSubs] = useState([]);
  const [selectedSubs, setSelectedSubs] = useState([]);
  const [bookInCart, setBookInCart] = useState([]);
  //  var [purchasedBooks, setPurchasedBooks] = useState([]);
  var [logUser, setLogUser] = useState([]);
  var [userData, setUserData] = useState([]);
  var [wlEmailKeyValuePair, setWLEmailKeyValuePair] = useState([]);
  var [emailList, setEmailList] = useState([]);
  var [cartItems, setCartItems] = useState([]);
  var [selectAll, setSelectAll] = useState(true); // For Repainting UI
  var [selectedCartItems, setSelectedCartItems] = useState([]);
  var [connFamily, setConnFamily] = useState();
  var [familyIDs, setFamilyIDs] = useState([]);
  var [cartItemsIsLoading, setCartItemsIsLoading] = useState(false);
  var [appDocPath] = React.useState(
    Platform.select({
      ios: "",
      android: "file://",
    }) +
      RNBackgroundDownloader.directories.documents +
      "/"
  );

  var [appBookPath] = React.useState(appDocPath + "book-photos/");

  var [mailArray] = React.useState({
    ReaderName: "",
    Email: "",
    Mobile: "",
    BookName: "", // TODO: Add subscription data here...
    ChildName: "",
  });

  // const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    async function fetchData() {
      // console.log("currentlySelectedItem-  ", currentlySelectedItem);
      // console.log("reqDetail-  ", reqDetail);
      var loggedUser = await common.getAsyncVal("LoggedUser");
      var loggedUserData = await common.getAsyncVal("LoggedUserData");
      setLogUser(loggedUser);
      setUserData(loggedUserData);
      await coreService.getAllBooks().then((res) => {
        setBookList(res);
      });

      if (loggedUser && loggedUserData) {
        var cartData = await common.getAsyncVal("CartDataSubs");
        if (cartData) {
          // cartData.forEach(item => (item.checked = 1));
          var newCartData = cartData.map((item, index) => ({
            ...item,
            id: index + 1,
            checked: 1,
          }));
          // console.log('### All Cart items', newCartData);
          setCartItems(newCartData);
          setSelectedCartItems(newCartData);
          const connFamilyInfo = await common.getAsyncVal("FamilyConnections");
          console.log("FamilyConnections- ", connFamilyInfo[0]);
          setConnFamily(connFamilyInfo);
          if (connFamilyInfo) {
            const familyIDs = connFamilyInfo.map(({ FamilyID }) => FamilyID);
            setFamilyIDs(familyIDs);
          }
        }
      }
      // var bookname = currentlySelectedItem.BookName
      //   ? currentlySelectedItem.BookName
      //   : reqDetail.BookName;
      // var familyName= currentlySelectedItem ? currentlySelectedItem.FamilyName : reqDetail.FamilyName;
      // setBookName(reqDetail.BookName);
      // setFamilyName(familyName);
      // var bookArray = bookList.filter(
      //   (key) => key.Name == currentlySelectedItem.Name // currentlySelectedItem.BookName
      // );
      // setBookInCart(bookArray[0]);

      getAllSubscription(loggedUser.token);

      const familyDetails = await common.getAsyncVal("FamilyDetails");
      var filteredFamily = familyDetails.filter(
        (familyDetails) =>
          familyDetails.IsChildren == 0 &&
          familyDetails.IsACTIVE == 1 &&
          familyDetails.IsReader == 1 &&
          familyDetails.MemberUserID != loggedUserData.UserID
      );
      setupKeyValueEmail(filteredFamily);

      const emailArray = filteredFamily.map(({ Email }) => Email);
      //  console.log("emailArray-  ", emailArray);
      setEmailList(emailArray);
      //STRIPE CODE TO SET THE PAYMENT DATA
      initializePaymentSheet();
    }
    fetchData();
  }, []);

  const selectHandler = async (index, value) => {
    // console.log("SELECTED ITEM--  ",index + "    " + value);
    //	const newItems = [...this.state.cartItems]; // clone the array
    const newItems = cartItems;
    newItems[index]["checked"] = value == 1 ? 0 : 1; // set the new value
    //	this.setState({ cartItems: newItems }); // set new state
    //  setSelectedCartItems(newItems);
    setCartItems(newItems);
    var filterArray = newItems.filter((obj) => obj.checked == 1);
    setSelectedCartItems(filterArray);
    // console.log("CART SELECTED ITEM--  ",filterArray);
    cartItems.length == filterArray.length
      ? setSelectAll(true)
      : setSelectAll(false);
  };

  const selectHandlerAll = (value) => {
    // const newItems = [...this.state.cartItems]; // clone the array
    const newItems = cartItems;
    newItems.map((item, index) => {
      newItems[index]["checked"] = value == true ? 0 : 1; // set the new value
    });
    //	this.setState({ cartItems: newItems, selectAll: (value == true ? false : true) }); // set new state
    setSelectedCartItems(newItems);
    setSelectAll(value == true ? false : true);
  };

  const deleteHandler = (item) => {
    Alert.alert(
      "Are you sure you want to delete this item from your cart?",
      "",
      [
        {
          text: "Cancel",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel",
        },
        { text: "Delete", onPress: async () => await deleteItem(item) },
      ],
      { cancelable: false }
    );
  };

  const deleteItem = async (item) => {
    // updatedCart.splice(index, 1); /* Remove item from the cloned cart state */
    var updatedCart = cartItems.filter((o) => o.id != item.id); // o.LatestReqId != item.LatestReqId);
    // (o.BookID != item.BookID && o.FamilyID != item.FamilyID));

    setCartItems(updatedCart);
    setSelectedCartItems(updatedCart);
    await common.setAsyncVal("CartDataSubs", updatedCart);
  };

  const quantityHandler = (action, index) => {
    //	const newItems = [...this.state.cartItems]; // clone the array
    const newItems = cartItems;
    let currentQty = newItems[index]["qty"];

    if (action == "more") {
      newItems[index]["qty"] = currentQty + 1;
    } else if (action == "less") {
      newItems[index]["qty"] = currentQty > 1 ? currentQty - 1 : 1;
    }

    //	this.setState({ selectedCartItems: newItems }); // set new state
    setCartItems(newItems);
  };

  const subtotalPrice = () => {
    //	const { selectedCartItems } = this.state;
    if (selectedCartItems) {
      return selectedCartItems.reduce(
        (sum, item) =>
          sum + (item.checked == 1 ? 1 * (item.Cost ? item.Cost : 9) : 0),
        0
      ); // item.qty * item.salePrice
    }
    return 0;
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + "-" + month + "-" + date; //format: dd-mm-yyyy;
  };

  const getAllSubscription = async (token) => {
    try {
      await coreService
        .getAllSubscription(token)
        .then((res) => {
          // console.log("SUBS-   ",res.data);
          setSubs(res.data);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  var sendMail = async (email, reqData) => {
    try {
      console.log("email Array--  ", email);
      mailArray.ReaderName = reqData.UserName;
      (mailArray.BookName = reqData.BookName),
        (mailArray.ChildName = reqData.CreatedByName),
        (mailArray.Email = email);
      var responseInvite = await coreService.sendInvitation(
        mailArray,
        logUser.token
      );
      // var responseInvite = await coreService.sendPurchaseMail(mailArray, logUser.token, userData.FirstNam);
      console.log("responseInvite--  ", responseInvite.status);
      if (responseInvite.status == 200) {
        // common.showAlertMsg(
        //   "Success",
        //   "E-Mail sent successfully to all the Readers",
        //   "success",
        //   3000
        // );
      }
    } catch (error) {
      if (error.responseInvite.status != 200) {
        console.log("ERROR--  ", error);
        common.showAlertMsg("ERROR", error, "warning", 3000);
      }
    }
  };

  function setupKeyValueEmail(obj) {
    var name = [];
    var email_id = [];

    email_id = obj.map(function (o) {
      return o.Email;
    });
    name = obj.map(function (o) {
      return o.NickName;
    });

    const pair = email_id.map((email_id, index) => {
      return {
        Key: email_id,
        Value: name[index],
      };
    });
    setWLEmailKeyValuePair(pair);
    // console.log("Email pair-  ",pair);
  }

  const updateAllReq = (reqDetail) => {
    var reqIDArray = reqDetail.RequestId.split(", ");
    for (let i = 0; i < reqIDArray.length; i++) {
      console.log("BOOK PURCHASED FOR REQ ID--  ", reqIDArray[i]);
      updateRequestStatus(reqIDArray[i], "9", "Purchased");
    }
  };

  const loadRemainingData = async (purchasedItems) => {
    var remData = cartItems.filter(
      (c_item) =>
        !purchasedItems.find(
          (p_item) =>
            p_item.BookID === c_item.BookID &&
            p_item.FamilyID == c_item.FamilyID
        )
    );
    //  console.log("Remaining items--  ", remData);
    await common.setAsyncVal("CartData", remData);
  };

  //TODO - Move this method to service layer. IMPORTED from Stripe site
  const fetchPaymentSheetParams = async () => {
    const response = await fetch(
      `${config.rapidServerPath}/stripe/payment-sheet`,
      {
        method: "POST",
        headers: {
          apikey: "XYZ",
          "Content-Type": "application/json",
        },
      }
    );
    const { paymentIntent, ephemeralKey, customer } = await response.json();
    return {
      paymentIntent,
      ephemeralKey,
      customer,
    };
  };

  const initializePaymentSheet = async () => {
    const { paymentIntent, ephemeralKey, customer, publishableKey } =
      await fetchPaymentSheetParams();

    const { error } = await initPaymentSheet({
      merchantDisplayName: "Example, Inc.",
      customerId: customer,
      customerEphemeralKeySecret: ephemeralKey,
      paymentIntentClientSecret: paymentIntent,
      // Set `allowsDelayedPaymentMethods` to true if your business can handle payment
      //methods that complete payment after a delay, like SEPA Debit and Sofort.
      allowsDelayedPaymentMethods: true,
      // returnURL: 'your-app://stripe-redirect',
      defaultBillingDetails: {
        name: "Jane Doe",
      },
    });
    if (!error) {
      setLoading(true);
    }
  };

  //TODO: KEEPING PAYMENT SAPERATE FOR TESTING PURPOSE. NEED TO UNIFY IN THE BUILD
  const processPurchase = async () => {
    console.log("processPurchase -" + config["stripeEnabled"]);
    if ((selectedCartItems.length = 0)) {
      await common.showAlertMsg(
        "Warning",
        "Please select an item!!!",
        "warning",
        3000
      );
    } else {
      if (config["stripeEnabled"] == "true") {
        const { error } = await presentPaymentSheet();
        if (error) {
          Alert.alert(`Error code: ${error.code}`, error.message);
        } else {
          Alert.alert("Success", "Your order is confirmed!");
        }
      } else processCheckout(selectedCartItems);
    }
  };

  const getBookshelfDataNCheckout = async (
    familyIDs,
    token,
    selectedCartItems
  ) => {
    try {
      coreService
        .getFamilyBookshelf(familyIDs, token)
        .then(async (res) => {
          // const filteredPurchasedBooks = res.data.filter(
          //   (obj) => obj.ReqStatus == "9" // Status 9 for Purchased
          // );
          const sortedBookList = _.sortBy(res.data, "BookName");
          await common.setAsyncVal("BookshelfData", sortedBookList);
          // console.log("getFamilyBookshelf--  ", filteredPurchasedBooks);

          await CompleteCheckOut(selectedCartItems, res.data);
        })
        .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const CompleteCheckOut = async (BuyItems, purchasedBooks) => {
    console.log("PURCHASED BOOKS--   ", purchasedBooks[0]);
    let result = purchasedBooks.filter((o1) =>
      BuyItems.some(
        (o2) => o1.BookID === o2.BookID && o1.FamilyID == o2.FamilyID
      )
    );
    console.log("result--   ", result);
    if (result.length > 0) {
      await common.showAlertMsg(
        "Warning",
        "Please remove already purchased books from cart.",
        "warning",
        3000
      );
    } else {
      await processCheckout(BuyItems);
    }
  };

  const processCheckout = async (BuyItems) => {
    for (let index = 0; index < BuyItems.length; index++) {
      await setPurchaseData(BuyItems[index]);
      await createPurchase(BuyItems[index]);
      // console.log("PURCHASED ITEM--   ", i +"   "+ JSON.stringify(BuyItems[i]));
    }
    await common.showAlertMsg(
      "Success",
      "Book purchased successfully and you got 5 free tokens for each book.",
      "success",
      5000
    );
    await loadRemainingData(BuyItems);

    await navigation.navigate("ParentHome");
    // await common.showAlertMsg(
    //   "Success",
    //   "E-Mail sent successfully to all the Readers",
    //   "success",
    //   3000
    // );
  };

  // const CompleteCheckOut = async (BuyItems) => {
  //   var  bookshelfData = await common.getAsyncVal("BookshelfData");
  //   let result = bookshelfData.filter(o1 => BuyItems.some(o2 => o1.BookID === o2.BookID && o1.FamilyID == o2.FamilyID));
  //  if(result.length>0)
  //     {
  //      await common.showAlertMsg(
  //        "Warning",
  //        "Please remove already purchased books from cart.",
  //        "warning",
  //        3000
  //      );
  //     }
  //  else{
  //    for(let index = 0; index< BuyItems.length; index++)
  //    {
  //      await setPurchaseData(BuyItems[index]);
  //      await createPurchase(BuyItems[index]);
  //     // console.log("PURCHASED ITEM--   ", i +"   "+ JSON.stringify(BuyItems[i]));
  //    }
  //    await common.showAlertMsg(
  //      "Success",
  //      "Book purchased successfully and you got 5 free tokens for each book.",
  //      "success",
  //      5000
  //    );
  //    await loadRemainingData(BuyItems);

  //    await navigation.navigate("ParentHome");
  //    // await common.showAlertMsg(
  //    //   "Success",
  //    //   "E-Mail sent successfully to all the Readers",
  //    //   "success",
  //    //   3000
  //    // );
  //     }
  //    };

  var updateRequestStatus = async (requestID, reqStatus, reqStatusText) => {
    try {
      console.log(
        "INSIDE UPDATE STATUS  -- ",
        requestID,
        reqStatus,
        reqStatusText
      );
      if (requestID) {
        var apiResponse = await coreService.updateRequestStatus(
          logUser.token,
          requestID,
          reqStatus,
          reqStatusText
        );

        // if (apiResponse.data.isSuccess === true) {
        //   // common.showAlertMsg("Success", "Request Cancelled", "info", 3000);
        //   getAllReadRequest();
        //   getAllWishlist();
        // }
      }
    } catch (error) {
      // if (!(error.response.status == 200)) {
      //   common.showAlertMsg(
      //     "ERROR",
      //     error.response.data.error,
      //     "warning",
      //     3000
      //   );
      // }
      console.log("ERROR-- ", error);
    }
  };

  const setPurchaseData = async (reqDetail) => {
    // console.log("CURR SEL ITEM -" + JSON.stringify(currentlySelectedItem));

    // console.log("REQ DETAILS  -" + JSON.stringify(reqDetail));
    // var bookID = bookList.find(
    //   (key) => key.Name == bookName // currentlySelectedItem.Name
    // ).BookID;
    TransactionID = Math.floor(1000000000 + Math.random() * 9000000000); // REMOVE HARDCODING
    var PaymentDate = getCurrentDate();
    poData = {
      // PO PAYMENT FIELDS
      TransactionID: TransactionID,
      PaymentType: "Cash",
      PaymentStatus: "Successful",
      PaymentDate: PaymentDate,
      PayeeName: userData.FullName,
      ItemName: "Book",
      ItemType: "Book",

      // PERSONAL FIELDS
      Amount: 9, //HARD CODED
      Comments: selectedSubs ? "Subscription Purchased" : "Book Purchased",
      TransectionStatus: "Successful",
      PurchaseDate: getCurrentDate(),
      UserID: userData.UserID,
      RequestId: reqDetail.RequestId ? reqDetail.RequestId : 0,
      SubscriptionID: selectedSubs ? selectedSubs.SubscriptionID : null, //Math.floor(100000 + Math.random() * 900000),
      BookID: reqDetail.BookID, // bookID,
      BookName: reqDetail.BookName ? reqDetail.BookName : reqDetail.Name, // bookName,
      UserName: userData.FullName,
      Email: userData.Email,
      FamilyID: reqDetail.FamilyID,
      FamilyName: reqDetail.FamilyName,
      OrderSummery: selectedSubs ? "Subscription Purchased" : "Book Purchased",
    };

    // console.log("PO DATA  -   " + poData.BookName + "  for -  " + poData.FamilyName );
    // var reqIDs = currentlySelectedItem.RequestId
    //   ? currentlySelectedItem.RequestId
    //   : reqDetail.RequestId;

    //  console.log("poData-- ", poData);
  };

  var createPurchase = async (reqDetail) => {
    try {
      var response = await coreService.createPurchase(poData, logUser.token);
      // var bookID = bookList.find(
      //   (key) => key.Name == bookName // currentlySelectedItem.BookName
      // ).BookID;

      var purchaseDate = getCurrentDate();
      if (response.data.success === true) {
        coreService.createTokensOnBookPurchase(
          logUser.token,
          reqDetail.FamilyID ? reqDetail.FamilyID : userData.FamilyID,
          userData,
          poData.BookID,
          TransactionID,
          purchaseDate
        );
        console.log("PURCHASED ITEM-- ", response.data);

        // common.showAlertMsg(
        //   "Success",
        //   "Book purchased successfully and you got   5 free tokens.",
        //   "success",
        //   5000
        // );
        // reqDetail.RequestId ? updateAllReq(reqDetail) : null;
        await sendMail(
          emailList,
          poData // response.data.PurchaseDetails
        ); // TODO: Send Email From Server After Payment
        // getAllWishlist();
        // await navigation.navigate("ParentHome");
        if (poData.BookID != 0 && poData.FamilyID == userData.FamilyID) {
          cleanBookStorage(poData.BookID);
        }
      }
    } catch (error) {
      console.log("ERROR IN PURCHASE-- ", error);
      const log = await common.callWriteLog(error, "Cart");
    }
  };

  var cleanBookStorage = async (bookID) => {
    var bookItm = bookList.find((key) => key.BookID === bookID);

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

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: COLORS.black,
          marginBottom: 10,
        }}
      >
        <View style={[styles.centerElement, { width: 50, height: 50 }]}>
          {/* <Ionicons name="ios-cart" size={25} color="#000" /> */}
          <TouchableOpacity
            style={{ marginLeft: SIZES.padding }}
            onPress={() => navigation.goBack()}
          >
            <Image
              source={icons.back_arrow_icon}
              resizeMode="contain"
              style={{
                width: 37 * em,
                height: 37 * em,
                // tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
        </View>
        <View
          style={[
            styles.centerElement,
            { height: 50, marginLeft: SIZES.padding },
          ]}
        >
          <Text style={{ fontSize: 18, color: COLORS.white }}>
            Shopping Cart
          </Text>
        </View>
      </View>

      {cartItemsIsLoading ? (
        <View style={[styles.centerElement, { height: 300 }]}>
          <ActivityIndicator size="large" color="#ef5739" />
        </View>
      ) : (
        <ScrollView>
          {cartItems &&
            cartItems.map((item, i) => (
              <View
                key={i}
                style={{
                  flexDirection: "row",
                  backgroundColor: COLORS.black,
                  marginBottom: 2,
                  height: 120,
                }}
              >
                <View style={[styles.centerElement, { width: 60 }]}>
                  <TouchableOpacity
                    style={[styles.centerElement, { width: 32, height: 32 }]}
                    onPress={async () => await selectHandler(i, item.checked)}
                  >
                    <Ionicons
                      name={
                        item.checked == 1
                          ? "checkmark-circle"
                          : "checkmark-circle-outline"
                      }
                      size={30}
                      color={item.checked == 1 ? "#0faf9a" : "#aaaaaa"}
                    />
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    flexGrow: 1,
                    flexShrink: 1,
                    alignSelf: "center",
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      /*navigation.navigate('ProductDetails', {productDetails: item})*/
                    }}
                    style={{ paddingRight: 10 }}
                  >
                    <Image
                      //  key={item.BookID}
                      source={icons.token_icon}
                      // bookList.find((key) => key.BookID === item.BookID)
                      //   ? //images.bookImages.find((key) => key.name == item.BookName)?
                      //     {
                      //       uri:
                      //         appBookPath +
                      //         bookList.find(
                      //           (key) => key.BookID === item.BookID
                      //         ).ImagePath +
                      //         //images.bookImages.find((key) => key.name == item.BookName).UID
                      //         "/COVERFRONT.jpg",
                      //     }
                      // :
                      // {
                      //    // uri: appBookPath + "defaultBook.jpg",
                      //   }
                      // } // Or use require call directly
                      resizeMode="cover"
                      style={[
                        styles.centerElement,
                        { height: 60, width: 60, backgroundColor: "#eeeeee" },
                      ]}
                    />
                  </TouchableOpacity>
                  <View
                    style={{ flexGrow: 1, flexShrink: 1, alignSelf: "center" }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{ fontSize: 15, color: COLORS.white }}
                    >
                      {item.ProductName}
                    </Text>
                    <Text numberOfLines={1} style={{ color: "#3933ff" }}>
                      For {item.FamilyName}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ color: COLORS.white, marginBottom: 10 }}
                    >
                      {" "}
                      1 * ${item.Cost ? item.Cost : 9}
                    </Text>
                    {/* <View style={{flexDirection: 'row'}}>
											<TouchableOpacity onPress={() => quantityHandler('less', i)} style={{ borderWidth: 1, borderColor: '#cccccc' }}>
												<MaterialIcons name="remove" size={22} color="#cccccc" />
											</TouchableOpacity>
											<Text style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#cccccc', paddingHorizontal: 7, paddingTop: 3, color: '#bbbbbb', fontSize: 13 }}>{item.qty}</Text>
											<TouchableOpacity onPress={() => quantityHandler('more', i)} style={{ borderWidth: 1, borderColor: '#cccccc' }}>
												<MaterialIcons name="add" size={22} color="#cccccc" />
											</TouchableOpacity>
										</View> */}
                  </View>
                </View>
                <View style={[styles.centerElement, { width: 60 }]}>
                  <TouchableOpacity
                    style={[styles.centerElement, { width: 32, height: 32 }]}
                    onPress={async () => deleteHandler(item)}
                  >
                    <Ionicons name="trash-outline" size={30} color="#ee4d2d" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
        </ScrollView>
      )}

      {!cartItemsIsLoading && (
        <View
          style={{
            backgroundColor: COLORS.black,
            borderTopWidth: 2,
            borderColor: "#f6f6f6",
            paddingVertical: 5,
          }}
        >
          <View style={{ flexDirection: "row" }}>
            {/* <View style={[styles.centerElement, {width: 60}]}>
								<View style={[styles.centerElement, {width: 32, height: 32}]}>
									<MaterialCommunityIcons name="ticket" size={25} color="#f0ac12" />
								</View>
							</View> */}
            {/* 	<View style={{flexDirection: 'row', flexGrow: 1, flexShrink: 1, justifyContent: 'space-between', alignItems: 'center'}}>
								<Text style={{color: "#f0ac12"}}>Voucher</Text>
								<View style={{paddingRight: 20}}>
									<TextInput 
										style={{paddingHorizontal: 10, backgroundColor: '#f0f0f0', height: 25, borderRadius: 4}} 
										placeholder="Enter voucher code" 
										value={''}
										onChangeText={(searchKeyword) => {
											
										} }
									/> 
								</View>
							</View> */}
          </View>
          <View style={{ flexDirection: "row" }}>
            <View style={[styles.centerElement, { width: 60 }]}>
              <TouchableOpacity
                style={[styles.centerElement, { width: 32, height: 32 }]}
                onPress={() => selectHandlerAll(selectAll)}
              >
                <Ionicons
                  name={
                    selectAll == true
                      ? "checkmark-circle"
                      : "checkmark-circle-outline"
                  }
                  size={30}
                  color={selectAll == true ? "#0faf9a" : "#aaaaaa"}
                />
              </TouchableOpacity>
            </View>
            <View
              style={{
                flexDirection: "row",
                flexGrow: 1,
                flexShrink: 1,
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#3933ff" }}>Select All</Text>
              <View
                style={{
                  flexDirection: "row",
                  paddingRight: 20,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#3933ff" }}>SubTotal: </Text>
                <Text style={{ color: "#3933ff" }}>
                  ${subtotalPrice().toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              height: 32 * em,
              paddingRight: 20,
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              style={[
                styles.centerElement,
                {
                  backgroundColor: "#3933ff",
                  width: 109 * em,
                  height: 31 * em,
                  borderRadius: 5,
                },
              ]}
              // onPress={processPurchase}
              // onPress1={async () => {
              //   if (selectedCartItems.length > 0) {
              //     if (familyIDs) {
              //       await getBookshelfDataNCheckout(
              //         familyIDs,
              //         logUser.token,
              //         selectedCartItems
              //       );
              //       // var  bookshelfData = await common.getAsyncVal("BookshelfData");
              //       // await CompleteCheckOut(selectedCartItems);
              //     }
              //   } else {
              //     await common.showAlertMsg(
              //       "Warning",
              //       "Please select an item!!!",
              //       "warning",
              //       3000
              //     );
              //   }
              //   // await loadRemainingData(selectedCartItems);
              // }}
            >
              <Text style={{ color: COLORS.white, fontWeight: "600" }}>
                Pay Now
              </Text>
            </TouchableOpacity>
            {/* <Button
                  variant="primary"
                  disabled={!loading}
                  title="Pay Now"
                  onPress={openPaymentSheet}
                /> */}
          </View>
        </View>
      )}
    </View>
  );
  // }
};

export default CartSubs;

const styles = StyleSheet.create({
  centerElement: { justifyContent: "center", alignItems: "center" },
});
