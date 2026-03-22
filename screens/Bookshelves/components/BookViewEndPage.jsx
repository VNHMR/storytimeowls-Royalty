import { CommonActions, useNavigation } from "@react-navigation/native";
import React from "react";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ImageBackground,
  Platform,
} from "react-native";
//import { BackHandler } from "react-native";
import RNFS from "react-native-fs";
import { unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import { COLORS, FONTS, SIZES, icons, images } from "../../../constants";
import { em, hm, W, H } from "../../../constants/uivar";
import { typography } from "../../../constants/theme/theme";
import { book_end } from "../../../constants/imagesUrls";
import { BlurView } from "@react-native-community/blur";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import common from "../../../services/common";
import coreService from "../../../services/coreService";
export default function BookViewEndPage({
  mode,
  bookItem,
  childItem,
  childView,
  adminView,
}) {
  const navigation = useNavigation();
  const [isFavourite, setIsFavourite] = useState(false);
  const [request, setRequest] = useState(null);
  console.log("childView------>", childView);
  console.log("mode------>", mode);

  useEffect(() => {
    if (mode !== "Record") {
      fetchFavourite(bookItem);
    }
  }, [bookItem]);

  const fetchFavourite = async (book) => {
    const userData = await common.getAsyncVal("LoggedUser");
    const response = await coreService.getFavourites(
      userData.token,
      childItem?.MemberUserID
    );

    const request = response.data.find(
      (item) => item.BookId === bookItem.BookID && item.IsActive === 1
    );
    if (request) {
      setRequest(request);
    }
    setIsFavourite(
      response.data.find(
        (item) => item.BookId === bookItem.BookID && item.IsActive === 1
      )
        ? true
        : false
    );
  };

  const addFavourite = async (book) => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      const adminData = await common.getAsyncVal("FamilyAdminData");
      const childDetails = childItem;
      // Call addFavourite API
      let requestData = {};
      (requestData.BookID = book.BookID),
        (requestData.BookName = book.Name),
        (requestData.CreatedByID = childDetails.MemberUserID),
        (requestData.CreatedByName = childDetails.NickName.trim()),
        (requestData.CreatedForID = childDetails.FamilyID), // requesteeId),
        (requestData.CreatedForName = childDetails.FamilyName.trim()), // requesteeName),
        (requestData.TypeOfReq = 5),
        (requestData.TypeOfReqName = "Favorite"),
        (requestData.AdminID = null),
        (requestData.AdminName = null),
        (requestData.FamilyID = adminData.FamilyID),
        (requestData.FamilyName = adminData.FamilyName.trim()),
        (requestData.Comments = ""),
        (requestData.CreateDate = requestData.ModifyDate = getCurrentDate());
      (requestData.ReqStatus = "1"),
        (requestData.ReqStatusText = "Created"),
        (requestData.IsActive = 1);
      requestData.CreatedForEmail = "";
      const response = await generateRequest(
        JSON.stringify(requestData),
        null,
        userData
      );
      console.log("response", response?.data);

      if (response?.data && response?.data?.success) {
        console.log(`Successfully added book ${book.Name} to Favorites`);
        // Update state only on success
        // setIsFavourite(true);
        // // Fetch the updated request to set in state
        // const favouritesResponse = await coreService.getFavourites(
        //   userData.token,
        //   childItem?.MemberUserID
        // );
        // const newRequest = favouritesResponse.data.find(
        //   (item) => item.BookId === bookItem.BookID && item.IsActive === 1
        // );
        // if (newRequest) {
        //   setRequest(newRequest);
        // }
        await fetchFavourite(book);
        return true;
      } else {
        console.log(`Failed to add book ${book.Name} to Favorites`);
        return false;
      }
    } catch (error) {
      console.error("Error adding favourite:", error);
      return false;
    }
  };

  const generateRequest = async (requestData, emailPairWL, userData) => {
    try {
      var reqData = JSON.parse(requestData);
      if (reqData.BookID) {
        const response = await coreService.generateRequest(
          reqData,
          emailPairWL,
          userData.token,
          false
        );
        return response;
      }
    } catch (error) {
      console.log("ERROR--   ", error);
      common.callWriteLog(error, "Error in generateRequest");
    }
  };

  const removeFavourite = async (book) => {
    try {
      const userData = await common.getAsyncVal("LoggedUser");
      // const adminData = await common.getAsyncVal("FamilyAdminData");
      const res = await coreService.updateRequestStatus(
        userData.token,
        request?.RequestID,
        "8",
        "Cancelled"
      );
      console.log("res", res.data);
      if (res.data.isSuccess === true) {
        // Update state only on success
        console.log("Request cancelled successfully");
        // setIsFavourite(false);
        // setRequest(null);
        await fetchFavourite(book);
        return true;
      } else {
        console.log("Failed to remove book from Favorites");
        return false;
      }
    } catch (error) {
      console.error("Error removing favorite:", error);
      return false;
    }
  };

  const getCurrentDate = () => {
    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();
    return (
      year +
      "-" +
      month.toString().padStart(2, "0") +
      "-" +
      date.toString().padStart(2, "0")
    );
  };

  const appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  const appBookPath = appDocPath + "book-photos/";

  //   useEffect(async () => {
  //  }, []);

  function renderText() {
    return (
      <View
        style={{
          alignItems: "center",

          width: mode !== "Record" ? "auto" : "70%",
          alignSelf: "center",
          borderRadius: 12,
          overflow: "hidden",
          paddingVertical: mode !== "Record" ? 30 : 16,
          paddingHorizontal: mode !== "Record" ? 60 : 16,
        }}
      >
        <BlurView
          style={styles.blur_bg}
          blurType={Platform.OS === "ios" ? "xlight" : "light"}
          blurAmount={3}
        />
        <View style={styles.contentWrapper}>
          <Image
            source={
              bookItem.ImagePath
                ? {
                    uri: appBookPath + bookItem.ImagePath + "/COVERFRONT.jpg",
                  }
                : { uri: appBookPath + "defaultBook.jpg" }
            }
            style={styles.img}
          />
          <Text style={styles.textBold}>The End</Text>
          {mode == "Record" ? (
            <View
              style={{
                paddingHorizontal: 24 * em,
              }}
            >
              <View style={{ flexDirection: "row", justifyContent: "center" }}>
                <Text
                  style={{
                    textAlign: "center",
                    fontFamily: typography.fontFamilySecondary.bold,
                    fontSize: 16,
                    lineHeight: 26,
                  }}
                >
                  Record a personal message to end your story time with your
                  little listener and then advance to the next page to upload
                  your narration
                </Text>
              </View>
            </View>
          ) : mode == "Listen" && childView ? (
            <>
              <View style={styles.h_line} />
              <View style={styles.favouriteContainer}>
                <Text style={styles.favouriteText}>
                  {isFavourite
                    ? "Added to your favorites"
                    : "Add to your favorites"}
                </Text>
                <TouchableOpacity
                  style={styles.favouriteButton}
                  onPress={async () => {
                    console.log(
                      "Favorite button pressed, current state:",
                      isFavourite
                    );

                    if (isFavourite) {
                      console.log("REMOVING FROM FAVORITES");
                      // Remove from favourites - state update handled inside function
                      await removeFavourite(bookItem);
                    } else {
                      console.log("ADDING TO FAVORITES");
                      // Add to favourites - state update handled inside function
                      await addFavourite(bookItem);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Image
                    source={
                      isFavourite
                        ? icons.filled_favourite
                        : icons.unfilled_favourite
                    }
                    style={styles.favouriteIcon}
                  />
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <></>
          )}
        </View>
      </View>
    );
  }
  return (
    // <ImageBackground
    //   style={{ width: W, height: H, justifyContent: "center" }}
    //   source={book_end}
    // >
    // {/* </ImageBackground> */}
    <View
      style={{ width: W, height: H, justifyContent: "center" }}
      pointerEvents="box-none"
    >
      {renderText()}
    </View>
  );
}

const styles = StyleSheet.create({
  arrow: {
    width: 40 * em,
    height: 60 * hm,
    marginLeft: 16 * em,
    marginTop: 30 * hm,
    tintColor: COLORS.white,
  },
  img: {
    height: 80,
    width: 80,
    resizeMode: "cover",
    borderRadius: 99,
    alignSelf: "center",
  },
  blur_bg: {
    backgroundColor: "rgba(235, 247, 255, 0.2)",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    pointerEvents: "none", // Allow touches to pass through
    overflow: "hidden",
  },
  contentWrapper: {
    zIndex: 1,
    position: "relative",
    width: "100%",
  },
  button: {
    height: 90 * hm,
    marginTop: 20 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    width: 120 * em,
    borderRadius: SIZES.radiusLow,
    alignSelf: "center",
  },
  picker: {
    marginTop: 8 * hm,
    height: 60 * hm,
    width: 250 * em,
    color: COLORS.lightGray4,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    alignSelf: "center",
  },
  h_line: {
    height: 1,
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.black,
    marginTop: 20,
  },
  pickerItem: {
    // width: 220 * em,
    color: COLORS.black,
    backgroundColor: COLORS.white,
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
  },
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  textBold: {
    color: COLORS.black,
    alignSelf: "center",
    fontFamily: typography.fontFamily.bold,
    fontSize: 20,
    marginTop: 20,
    marginBottom: 15,
  },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "600",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.black,
    fontWeight: "900",
  },
  containerRow: {
    // backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    // width: W,
    // height: H,
    // margin: 0 * em,
    // left: 0 * em,
  },
  containerCol: {
    // backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 500 * hm,
  },
  OvalShapeView: {
    marginTop: 20,
    width: 150,
    height: 150,
    // backgroundColor: '#FF9800',
    borderRadius: 120,
    transform: [{ scaleX: 2 }],
  },
  favouriteContainer: {
    alignItems: "center",
    marginTop: 10,
  },
  favouriteButton: {
    width: 62,
    height: 62,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  favouriteIcon: {
    width: 24,
    height: 24,
  },
  favouriteText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    textAlign: "center",
  },
});
