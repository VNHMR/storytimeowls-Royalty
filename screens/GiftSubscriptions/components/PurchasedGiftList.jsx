import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
} from "react-native";
import { COLORS, FONTS, SIZES, icons, images } from "../../../constants";
import { useNavigation } from "@react-navigation/native";
import Clipboard from "@react-native-clipboard/clipboard";
import { typography } from "../../../constants/theme/theme";
import coreService from "../../../services/coreService";
import common from "../../../services/common";
import config from "../../../config.json";
import Strings from "../../../services/strings";
import Orientation from "react-native-orientation-locker";
import { isTablet } from "../../../utils/responsive";
import ConfirmationDialog from "../../../components/ConfirmationDialog";
import DeleteInvitationDialog from "../../../components/DeleteInvitationDialog";

const PurchasedGiftList = ({
  gifts,
  acceptedGifts,
  unSendGifts,
  redeemedGifts,
  unRedeemedGifts,
  connFamiliesGift
}) => {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [logUser, setLogUser] = useState([]);
  const [userData, setUserData] = useState([]);
  const [adminData, setAdminData] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  //const [isAbandoned, setIsAbandoned] = useState(false);
  const [deviceResolution, setDeviceResolution] = useState(null);
  const [copiedGiftID, setCopiedGiftID] = useState(null);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [selectedGift, setSelectedGift] = useState(null);
  const [remSendGiftList, setRemSendGiftList] = useState([]);
  const [familySubscription, setFamilySubscription] = useState(null);
  //const [connFamiliesGift, setConnFamiliesGift] = useState(null);
  const [giftRedemptionMSG, setGiftRedemptionMSG] = useState("");
  const [familyDialogVisible, setFamilyDialogVisible] = useState(false);
  const userImagePath = config.rapidServerPath + config.UserImagePath;
  const path = Strings.buyGiftScreen.giftSubscription;

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [loggedUser, loggedUserData, resolution, defaultFamilyData] = await Promise.all([
      common.getAsyncVal("LoggedUser"),
      common.getAsyncVal("LoggedUserData"),
      common.getAsyncVal("RESOLUTION"),
      common.getAsyncVal("DefaultFamilyData"),
    ]);
    setLogUser(loggedUser);
    setUserData(loggedUserData);
    setDeviceResolution(resolution);
    const res = await coreService.getFamily(
      loggedUser.token,
      loggedUserData.FamilyID
    );
    const familyAdmin = res.data[0];
    setAdminData(familyAdmin);
    common.setAsyncVal("FamilyAdminData", familyAdmin);
    console.log(
      "------------------------FamilyAdminData PurchasedGiftList:",
      familyAdmin
    );    
    if(loggedUserData.UserTypeID == "1" || loggedUserData.UserTypeID == "2"){
      setIsAdmin(true);
    } 
    // else {
    //   if (familyAdmin.Email == defaultFamilyData.Email) {
    //     setIsAbandoned(true);
    //   }
    // }    
    await fetchFamilySubscription(loggedUser.token, loggedUserData.FamilyID);
    //await allFCRedeemedGifts( connFamiliesGift, redeemedGifts);
  }

  const fetchFamilySubscription = async (token, familyID) => {
    const res = await coreService.getFamilyTokensCountOnSubs(token, familyID);
    const familySubs = res.data[0];
  //  console.log("******************SUBSCRIPTION DATA----", familySubs);
    
    if (familySubs) {
      setFamilySubscription(familySubs);
      await common.setAsyncVal("FamilySubscription", familySubs);

      if(familySubs.ProductID == "6" || familySubs.ProductID == "7")
      { setGiftRedemptionMSG(path.redemptionGiftOverGift) }
      else
      { 
        familySubs.SubscriptionStatus == "Cancelled"
        ? setGiftRedemptionMSG(path.redemptionGiftOverSubscription)
        : setGiftRedemptionMSG(path.redemptionGiftOverSubscriptionCancel);        
      }
    }
  };
 
  // const allFCRedeemedGifts = async (connFamiliesGift, redeemedGifts) => {
  //   try {
  //     const redeemedFamilyIds = new Set(connFamiliesGift.map(i => String(i.FamilyID)));
  //     const finalList = redeemedGifts.filter(i => !redeemedFamilyIds.has(String(i.FamilyID)));    
  //     setRemSendGiftList(finalList);
  //     //console.log("---------------------------finalList : ", finalList);
  //   } catch (error) {
  //     console.log("allFCRedeemedGifts: ", error);
  //   }
  // };

  const checkSubscriptionStatus = async (item) => {
    try {
      if (adminData.isSubscribed) {
        setSelectedGift(item);
        setShowRedeemDialog(true);
      } else {
        await redeemGiftSubscription(item);
      }
    } catch (error) {
      console.log("checkSubscriptionStatus: ", error);
    }
  };

  const handleRedeemConfirm = async () => {
    setShowRedeemDialog(false);
    if (selectedGift) {
      if (
        familySubscription &&
        familySubscription.SubscriptionStatus != "Expired" &&
        familySubscription.isActive == true
      ) {
        await redeemGiftSubscription(selectedGift, familySubscription.isActive);
      } else {
        await redeemGiftSubscription(selectedGift);
      }
    }
    setSelectedGift(null);
  };

   // Handle cancel dialog close
  const handleCancel = () => {
    setFamilyDialogVisible(false);   
  }; 

  // Handle continue confirmation
  const handleContinue = () => {
    setFamilyDialogVisible(false);   
    navigation.navigate("AddFamilyProfile", 
      {
        userItem: userData,
        flag: "ADD",
      //  FamilyReaders: []
      }
    );
  };

  const handleRedeemCancel = () => {
    setShowRedeemDialog(false);
    setSelectedGift(null);
  };

  const redeemGiftSubscription = async (gift, isSubscribed) => {
    try {
      await coreService
        .redeemGiftSubscription(
          gift.GiftSubscriptionCode,
          logUser.token,
          gift.ReceiverEmail,
          userData.Email,
          userData.FamilyID,          
          gift.ProductDetails,
          isSubscribed,
        )
        .then(async (resp) => {
          if ((resp.data.success = true)) {
            common.showAlertMsg(
              "Congratulations",
              isSubscribed ? path.giftRedeemed : path.giftActivated, // resp.data.message
              "info",
              3000
            );
            await getFamilyData(logUser.token, userData.FamilyID);
            //await navigation.navigate("HomeScreen");
            // if (Strings.HomePageScreenName === "ParentHome") {
            //   Orientation.lockToLandscape();
            // }
            navigation.navigate(Strings.HomePageScreenName);
          }
        });
    } catch (err) {
      console.log("redeemGiftSubscription: ", err);
    }
  };

  const getFamilyData = async (Token, FamilyID) => {
    try {
      await coreService.getFamily(Token, FamilyID).then(async (res) => {
        const selectedFamilyData = res.data[0];
        // console.log("Family Data :" + JSON.stringify(selectedFamilyData));
        await common.setAsyncVal("FamilyAdminData", selectedFamilyData);
      });
    } catch (err) {
      console.log("ERROR :" + err);
      common.callWriteLog(err, "SHOW GIFT - getFamilyData");
    }
  };

  const convertToISODate = (dateStr) => {
    const [day, month, year] = dateStr.split("-");
    return `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}-${year}`;
  };

  // const convertDate = (dateStr) => {
  //   const [day, month, year] = dateStr.split("-");
  //   const date = new Date(year, month, day);
  //   return date.toISOString().split("T")[0];
  // };

  // const formatDate = (isoString) => {
  //   const date = new Date(isoString);
  
  //   const year = date.getFullYear();
  //   const month = String(date.getMonth() + 1).padStart(2, "0");
  //   const day = String(date.getDate()).padStart(2, "0");
  
  //   return `${year}-${month}-${day}`;
  // };

  function IncomingGifts(gifts) {
    return (
      <View style={styles.headContainer}>
        <FlatList
          data={gifts}
          keyExtractor={(item) => item.GiftSubscriptionCodeID}
          renderItem={({ item }) => (
            <View style={styles.container}>
              <Text style={styles.bottomText}>Incoming Gifts</Text>
              <View style={styles.item}>
                <View style={styles.contentContainer}>
                  <View style={styles.iconCircle}>
                    <Image
                      style={styles.iconCircle}
                      resizeMode="cover"
                      source={
                        item.AvatarID && item.AvatarID != null
                          ? { uri: userImagePath + item.AvatarID }
                          : icons.user_icon
                      }
                    />
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.giftName}>Gift From: </Text>
                  <Text style={styles.giftDetails}>{item.SenderName}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.giftName}>Gift Details: </Text>
                  <Text style={styles.giftDetails}>{item.ProductDetails}</Text>
                </View>
                <View style={styles.buttonView}>
                  {/* <TouchableOpacity
                 style={[ styles.button, styles.cancelButton ]}
                 onPress={() => {                                
                    // takeReqAction(item)                                    
                 }}
               >
                 <Text style={styles.cancelText}>
                  Cancel
                 </Text>
              </TouchableOpacity> */}
                  <TouchableOpacity
                    style={[
                      !isLandscape
                        ? styles.btn_family
                        : styles.btn_family_landscape,
                      { height: 40 },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (isAdmin) {
                        checkSubscriptionStatus(item);
                      } else {                        
                        setFamilyDialogVisible(true);
                      }
                    }}
                  >
                    <Text style={styles.acceptText}>Accept</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      </View>
    );
  }

  // function AcceptedGifts(gifts) {
  //   return (
  //     <View style={styles.headContainer}>
  //       <Text style={styles.title}>Accepted Gifts</Text>
  //       {gifts && gifts.length > 0 ? (
  //         <FlatList
  //           data={gifts}
  //           keyExtractor={(item) => item.GiftSubscriptionCodeID}
  //           renderItem={({ item }) => (
  //             <View style={styles.container}>
  //               <View style={styles.headerRow}>
  //                 <Text style={styles.itemTitle}>Gift from</Text>
  //               </View>
  //               <View style={styles.infoRow}>
  //                 <Text style={styles.giftName}>Name: </Text>
  //                 <Text style={styles.giftDetails}>{item.SenderName? item.SenderName : item.FullName }</Text>
  //               </View>
  //               <View style={styles.infoRow}>
  //                 <Text style={styles.giftName}>Gift details: </Text>
  //                 <Text style={styles.giftDetails}>{item.ProductDetails ? item.ProductDetails : item.ProductName}</Text>
  //               </View>
  //               <View style={styles.infoRow}>
  //                 <Text style={styles.giftName}>Valid Through: </Text>
  //                 <Text style={styles.giftDetails}>{item.GiftSubscriptionCodeID ? formatDate(item.ExpiryDate) : item.ExpiryDate}</Text>
  //               </View>
  //             </View>
  //           )}
  //         />
  //       ) : (
  //         <View style={styles.noGiftContainer}>
  //           <Text style={styles.noGiftText}>No accepted gifts</Text>
  //         </View>
  //       )}
  //     </View>
  //   );
  // }

   function AcceptedGifts(gifts) {
    return (
      <View style={styles.headContainer}>
        <Text style={styles.title}>Accepted Gifts</Text>
        {gifts && gifts.length > 0 ? (
          <FlatList
            data={gifts}
            keyExtractor={(item) => item.GiftSubscriptionCodeID}
            renderItem={({ item }) => (
              <View style={styles.container}>
                <View style={styles.headerRow}>
                  <Text style={styles.itemTitle}>Gift From</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.giftName}>Name: </Text>
                  <Text style={styles.giftDetails}>{item.FullName }</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.giftName}>Gift Details: </Text>
                  <Text style={styles.giftDetails}>{item.ProductName}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.giftName}>Valid Through: </Text>
                  <Text style={styles.giftDetails}>{(item.ExpiryDate == null) ? "To be activated..." : convertToISODate(item.ExpiryDate)}</Text>
                </View>
              </View>
            )}
          />
        ) : (
          <View style={styles.noGiftContainer}>
            <Text style={styles.noGiftText}>No accepted gifts</Text>
          </View>
        )}
      </View>
    );
  }

  function RedeemedGifts(redeemedGifts) {
    return (
      <FlatList
        data={redeemedGifts}
        keyExtractor={(item) => item.GiftSubscriptionCodeID}
        renderItem={({ item }) => (
          <View style={styles.container}>
            <View style={styles.headerRow}>
              <Text style={styles.itemTitle}>Recipient Info</Text>
              <View
                style={[
                  styles.tag,
                  { borderColor: styles.colors.redeemedColor },
                ]}
              >
                <View
                  style={[
                    styles.bulletIcon,
                    { backgroundColor: styles.colors.redeemedColor },
                  ]}
                />
                <Text
                  style={[
                    styles.tagText,
                    { color: styles.colors.redeemedColor },
                  ]}
                >
                  Redeemed
                </Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Family Name: </Text>
              <Text style={styles.giftDetails}>{item.FamilyName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Gift Details: </Text>
              <Text style={styles.giftDetails}>{item.ProductName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Valid Through: </Text>              
              <Text style={styles.giftDetails}>{(item.ExpiryDate == null) ? "To be activated..." : convertToISODate(item.ExpiryDate)}</Text>
            </View>
          </View>
        )}
      />
    );
  }

  //  function RemainingGifts(redeemedGifts) {
  //   return (
  //     <FlatList
  //       data={redeemedGifts}
  //       keyExtractor={(item) => item.GiftSubscriptionCodeID}
  //       renderItem={({ item }) => (
  //         <View style={styles.container}>
  //           <View style={styles.headerRow}>
  //             <Text style={styles.itemTitle}>Recipient Info</Text>
  //             <View
  //               style={[
  //                 styles.tag,
  //                 { borderColor: styles.colors.redeemedColor },
  //               ]}
  //             >
  //               <View
  //                 style={[
  //                   styles.bulletIcon,
  //                   { backgroundColor: styles.colors.redeemedColor },
  //                 ]}
  //               />
  //               <Text
  //                 style={[
  //                   styles.tagText,
  //                   { color: styles.colors.redeemedColor },
  //                 ]}
  //               >
  //                 Redeemed
  //               </Text>
  //             </View>
  //           </View>
  //           <View style={styles.infoRow}>
  //             <Text style={styles.giftName}>Receiver Name: </Text>
  //             <Text style={styles.giftDetails}>{item.ReceiverName}</Text>
  //           </View>
  //           <View style={styles.infoRow}>
  //             <Text style={styles.giftName}>Gift Details: </Text>
  //             <Text style={styles.giftDetails}>{item.ProductDetails}</Text>
  //           </View>
  //           <View style={styles.infoRow}>
  //             <Text style={styles.giftName}>Valid Through: </Text>
  //             <Text style={styles.giftDetails}>{(item.ExpiryDate == null) ? "To be activated..." : convertToISODate(item.ExpiryDate)}</Text>
  //           </View>
  //         </View>
  //       )}
  //     />
  //   );
  // }

  function PendingGifts(redeemedGifts) {
    return (
      <FlatList
        data={redeemedGifts}
        keyExtractor={(item) => item.GiftSubscriptionCodeID}
        renderItem={({ item }) => (
          <View style={styles.container}>
            <View style={styles.headerRow}>
              <Text style={styles.itemTitle}>Recipient Info</Text>
              <View
                style={[
                  styles.tag,
                  { borderColor: styles.colors.pendingColor },
                ]}
              >
                <View
                  style={[
                    styles.bulletIcon,
                    { backgroundColor: styles.colors.pendingColor },
                  ]}
                />
                <Text
                  style={[
                    styles.tagText,
                    { color: styles.colors.pendingColor },
                  ]}
                >
                  Pending
                </Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Name: </Text>
              <Text style={styles.giftDetails}>{item.ReceiverName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Email: </Text>
              <Text style={styles.giftDetails}>{item.ReceiverEmail}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Gift Details: </Text>
              <Text style={styles.giftDetails}>{item.ProductDetails}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Gift Code: </Text>
              <Text style={styles.giftDetails}>
                {item.GiftSubscriptionCode}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                if (item?.GiftSubscriptionCode) {
                  Clipboard.setString(item.GiftSubscriptionCode);
                  setCopiedGiftID(item.GiftSubscriptionCodeID);
                  setTimeout(() => setCopiedGiftID(null), 1500);
                }
              }}
            >
              <Image
                style={styles.editImg}
                source={icons.copy_icon}
                resizeMode="contain"
              />
              <Text style={styles.editButtonText}>Copy Info</Text>
              {copiedGiftID == item.GiftSubscriptionCodeID && (
                <Text style={styles.copied}>Copied!</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      />
    );
  }

  function NonSendGifts(gifts) {
    return (
      <FlatList
        data={gifts}
        keyExtractor={(item) => item.SubscriptionID}
        renderItem={(item) => (
          <View style={styles.container}>
            <View style={styles.headerRow}>
              <Text style={styles.itemTitle}>Recipient Info</Text>
              <View
                style={[styles.tag, { borderColor: styles.colors.unsendColor }]}
              >
                <View
                  style={[
                    styles.bulletIcon,
                    { backgroundColor: styles.colors.unsendColor },
                  ]}
                />
                <Text
                  style={[styles.tagText, { color: styles.colors.unsendColor }]}
                >
                  Info needed
                </Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Name: </Text>
              <Text style={styles.giftDetails}> -------------------</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Email: </Text>
              <Text style={styles.giftDetails}> -------------------</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Gift Details: </Text>
              <Text style={styles.giftDetails}>{item.item.ProductName}</Text>
              {/* <Text style={styles.giftDetails}>{item.ProductID == 7 ? "2 Year - Gift Package" : "1 Year - Gift Package"}</Text> */}
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                console.log("item- ", item.item);
                navigation.navigate("SendGiftSubs", {
                  subscriptionEntryData: item.item,
                  comingFrom: "GiftSubscription",
                });
              }}
            >
              <Image
                style={styles.editImg}
                source={icons.edit_icon2}
                resizeMode="contain"
              />
              <Text style={styles.editButtonText}>Edit Info</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    );
  }

  function connectedFamilyGifts(sentGifts) {
    return (
      <FlatList
        data={sentGifts}
        keyExtractor={(item) => item.SubscriptionID}
        renderItem={({ item }) => (
          <View style={styles.container}>
            <View style={styles.headerRow}>
              <Text style={styles.itemTitle}>Purchased Gift for</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Family Name: </Text>
              <Text style={styles.giftDetails}>{item.FamilyName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Gift details: </Text>
              <Text style={styles.giftDetails}>{item.ProductName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.giftName}>Expiry Date: </Text>
              <Text style={styles.giftDetails}>{item.ExpiryDate}</Text>
              {/* <Text style={styles.giftDetails}>{convertToISODate(item.ExpiryDate)}</Text> */}
            </View>
          </View>
        )}
      />
    );
  }

  function PurchasedGifts(unSendGift, pendingGifts, redeemedGifts, connFamiliesGift) {

    const completePurchasedGifts = [...unSendGift, ...pendingGifts, ...redeemedGifts, ...connFamiliesGift];    
    return (
      <View style={[styles.headContainer, { marginBottom: 40 }]}>
        <Text style={styles.title}>Purchased Gifts</Text>
        {(completePurchasedGifts.length <= 0) ? (
          <View style={styles.noGiftContainer}>
            <Text style={styles.noGiftText}>No purchased gifts</Text>
          </View>
        ) : (
          <View>
            {NonSendGifts(unSendGift)}
            {PendingGifts(pendingGifts)}
            {RedeemedGifts(connFamiliesGift)}
            {/* {RemainingGifts(remSendGiftList)} */}
            {/* // ITEM -191  Please Check this issue in both the versions, with One new Family gift sending -> Redeem it (Then it will became Connected family) and then Send the gift to same family again as new family. V7.31.15 - The issue fixed no duplicate card, but missing new gift for same family.  V7.31.16 - The gift screen duplicate cards, but missing new gift for same family(as new family)                                             
            {connectedFamilyGifts(connFamiliesGift)}   */}   
          </View>
        )}
      </View>
    );
  }

  return (
    <View>
      {IncomingGifts(gifts)}
      {AcceptedGifts(acceptedGifts)}
      {PurchasedGifts(unSendGifts, unRedeemedGifts, redeemedGifts, connFamiliesGift)}

      {/* This Dialog box is using for Gift Redmption. */}
      <ConfirmationDialog
        visible={showRedeemDialog}
        title="Warning"
        description={giftRedemptionMSG}
        onCancel={handleRedeemCancel}
        onContinue={handleRedeemConfirm}
        cancelText="No"
        continueText="Yes"
      />
      {/* Used for non-admin profile */}
      <DeleteInvitationDialog
        visible={familyDialogVisible}
        onClose={handleCancel}
        onConfirm={handleContinue}              
        actionType="familyCreation"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  headContainer: { flex: 1, paddingHorizontal: 16, paddingVertical: 8 },
  container: {
    padding: 16,
    borderRadius: SIZES.radius,
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  titleCenter: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
    alignSelf: "center",
  },
  title: {
    fontSize: 20,
    fontFamily: typography.fontFamily.regular,
    color: COLORS.black,
    marginBottom: 8,
  }, // fontWeight: 'bold',
  item: { padding: 12 },
  itemTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    marginBottom: 6,
  }, // fontWeight: '700', letterSpacing: 1,
  giftName: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.black,
    marginBottom: 6,
  }, // fontWeight: '500',
  giftDetails: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.black,
    marginBottom: 6,
  }, // fontWeight: '400',
  bottomText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
    color: COLORS.black,
    marginBottom: 16,
    alignSelf: "center",
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 99,
    // backgroundColor: '#fff',
    alignItems: "center",
    justifyContent: "center",
    // marginBottom: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    shadowColor: "#A0A0A0",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    // elevation: 5,
  },
  contentContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { width: 32, height: 32 },
  button: {
    width: 100,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SIZES.base,
    marginRight: SIZES.base,
    // backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
  },
  buttonLong: {
    backgroundColor: "#38ACFE",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: 243,
    alignItems: "center",
    marginBottom: 12,
  },
  btn_family: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  btn_family_landscape: {
    backgroundColor: "rgba(56, 171, 254, 1)",
    width: "100%",
    height: 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 12,
  },
  cancelButton: {
    alignSelf: "center",
    borderColor: COLORS.cardBorder,
    borderWidth: 1,
    backgroundColor: COLORS.white,
  },
  cancelText: { ...FONTS.h3_1, color: COLORS.cardBorder },
  acceptButton: {
    width: "auto",
    alignSelf: "center",
    backgroundColor: COLORS.cardBorder,
  },
  acceptText: { ...FONTS.h3_1, color: COLORS.white },
  buttonView: {
    //  flexDirection: "row",
    marginTop: SIZES.base,
    alignItems: "center",
  },
  noGiftContainer: {
    alignItems: "center",
    paddingVertical: 10,
  },
  noGiftText: {
    fontSize: isTablet() ? 18 : 16,
    color: COLORS.placeholderText,
    fontFamily: typography.fontFamilySecondary.regular,
  },

  // RecipientInfoSection
  sectionContainer: {
    padding: 16,
    margin: 16,
    backgroundColor: "#fff",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  bulletIcon: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  sectionTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginRight: 10,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: "auto",
  },
  tagText: {
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 14,
    //fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  label: {
    fontWeight: "600",
    width: 60,
    color: COLORS.black,
  },
  value: {
    color: "#888",
    //marginLeft: 8,
    flex: 1,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginTop: 10,
  },
  editButtonText: {
    fontFamily: typography.fontFamilySecondary.regular,
    fontSize: 14,
    marginLeft: 4,
  },
  editImg: {
    width: 15,
    height: 15,
  },
  copied: {
    fontFamily: typography.fontFamilySecondary.regular,
    color: COLORS.black,
    fontSize: 14,
    marginLeft: 16,
  },
  colors: {
    unsendColor: "#FF4747",
    pendingColor: "#FDB022",
    redeemedColor: "#06B206",
  },
});

export default PurchasedGiftList;
