import http from "./httpService";
import httpNI from "./httpServiceNI";

import AsyncStorage from "@react-native-async-storage/async-storage";
import config from "../config.json";
import common from "./common";
import RNFS from "react-native-fs";
import { ScreenWidth } from "react-native-elements/dist/helpers";
import Strings from "./strings";

const submitLogin = async (credential) => {
  var url = config.rapidServerPath + config.AuthUserPath;
  console.log("CALLING LOGIN SERVICE - CORE  ", +JSON.stringify(credential));
  try {
    const response = http.post(
      url,
      { email: credential.Email.toLowerCase(), password: credential.Password },
      { headers: { apikey: "XYZ" } }
    );
    return response;
  } catch (err) {
    await common.showCustomMsg(
      "Caution",
      `${err.message}`,
      "danger",
      3000,
      (ScreenWidth * 9) / 10,
      12,
      "center"
    );
  }
};

var token;
const getToken = async () => {
  var loggedUser = JSON.parse(await common.getAsyncVal("LoggedUser"));
  token = loggedUser.token;
  console.log("getToken--- ", token);
  return token;
};

const getSubscriptions = async () => {
  const url = config.rapidServerPath + config.GetSubscriptions;

  try {
    const response = await http.get(url, {
      headers: { apikey: "XYZ" },
    });

    if (!response || !response.data) {
      return await common.showCustomMsg(
        "Warning!",
        `${Strings.notification_msg.subscription.no_data}`,
        "danger",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
    }

    return response.data;
  } catch (error) {
    if (error.response) {
      // Server responded with a status outside 2xx
      console.error("API Error:", {
        status: error.response.status,
        data: error.response.data,
      });
      return await common.showCustomMsg(
        "Warning!",
        `${Strings.notification_msg.subscription.api_error}`,
        "danger",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
    } else if (error.request) {
      // No response received
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        return await common.showCustomMsg(
          "Warning!",
          `${Strings.notification_msg.network_error}`,
          "danger",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      } else {
        return await common.showCustomMsg(
          "Warning!",
          `${Strings.notification_msg.subscription.no_response_from_server}`,
          "danger",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }
    } else {
      console.error("Request setup error:", error.message);

      if (error.message === "Network Error") {
        return await common.showCustomMsg(
          "Warning!",
          `${Strings.notification_msg.network_error}`,
          "danger",
          3000,
          (ScreenWidth * 9) / 10,
          12,
          "center"
        );
      }

      return await common.showCustomMsg(
        "Warning!",
        `${Strings.notification_msg.subscription.unexpected_error}`,
        "danger",
        3000,
        (ScreenWidth * 9) / 10,
        12,
        "center"
      );
    }
  }
};

const getFreeBookIDs = async () => {
  var url = config.rapidServerPath + config.GetFreeBooks;
  try {
    var retVal = await common.getAsyncVal("FreeBookIDs");
    if (!retVal)
      return http
        .get(url, {
          headers: { apikey: "XYZ" },
        })
        .then((resp) => {
          AsyncStorage.setItem("FreeBookIDs", JSON.stringify(resp.data));
          return resp.data;
        });
    else return retVal;
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "FreeBooks IDs");
  }
};

const getAllBooks = async () => {
  var url = config.rapidServerPath + config.GetBooksPath;
  try {
    var retVal = await common.getAsyncVal("AllBooks");
    if (!retVal)
      return http
        .get(url, {
          headers: { apikey: "XYZ" },
        })
        .then((resp) => {
          //console.log(
          //   "CORE SERVICES - GETALLBOOKS (Total Books) -" +
          //     JSON.stringify(resp.data.length)
          // );
          var filteredBooks = resp.data.filter((obj) => obj.isPublished == 1);
          AsyncStorage.setItem("AllBooks", JSON.stringify(filteredBooks));
          return filteredBooks; // new Promise( (resolve, reject) => {  resolve(resp.data); });
        });
    else return retVal;
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "AllBooks API");
  }
};

const getAllBooksForce = async () => {
  console.log("INSIDE CORE SERVICES GETALLBOOKS FORCE");
  var url = config.rapidServerPath + config.GetBooksPath;
  try {
    return http
      .get(url, {
        headers: { apikey: "XYZ" },
      })
      .then((resp) => {
        console.log(
          "CORE SERVICES - GETALLBOOKS (Total Books) -" +
          JSON.stringify(resp.data.length)
        );
        var filteredBooks = resp.data.filter((obj) => obj.isPublished == 1);
        AsyncStorage.setItem("AllBooks", JSON.stringify(filteredBooks));
        return filteredBooks; // new Promise( (resolve, reject) => {  resolve(resp.data); });
      });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "GETALLBOOKS API");
  }
};
const getBookCoversVersion = async () => {
  console.log("IN getBookCoversVersion API CALL");
  var url = config.rapidServerPath + config.BooksCoverZip;
  console.log(url);
  try {
    return http
      .get(url, {
        headers: { apikey: "XYZ" },
      })
      .then((resp) => {
        return resp; // new Promise( (resolve, reject) => {  resolve(resp.data); });
      });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "GETALLBOOKS API");
  }
};

const getLoggedInUserData = async (token) => {
  var url = config.rapidServerPath + config.GetLoggedInUserPath;
  try {
    console.log("IN THE SERVICE - getLoggedInUser");
    //console.log(config.rapidServerPath + config.GetBooksPath);
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getLoggedInUser API");
  }
};

const getUserOnID = async (UserID) => {
  var url = config.rapidServerPath + config.GetUserOnID + UserID;
  try {
    console.log("IN THE SERVICE - GetUserOnID");
    return http.get(url, {
      headers: { Apikey: "XYZ" },
    });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "GetUserOnID API");
  }
};

const getFamilyReaderData = async (UserIDs, FamilyID, token) => {
  var url = config.rapidServerPath + config.GetFamilyReaderData;
  try {
    console.log("IN THE SERVICE - getFamilyReaderData-  ", url);
    return http.post(
      url,
      {
        UserID: UserIDs,
        FamilyID: FamilyID,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getFamilyReaderData API");
  }
};

const getFamilyDetails = (token, FamilyID) => {
  var url = config.rapidServerPath + config.FamilyDetails + FamilyID;
  try {
    //console.log("FamilyID---  ", FamilyID);
    //console.log("IN THE SERVICE - getFamilyDetails");
    //console.log("TOKEN-  ", token);
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getFamilyDetails API");
  }
};

const getFamily = (token, FamilyID) => {
  var url = config.rapidServerPath + config.Family + FamilyID;
  try {
    console.log("IN THE SERVICE - getFamily");
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getFamily API");
  }
};

const getFamilyConnections = (token, UserID) => {
  var url = config.rapidServerPath + config.GetFamilyConnections + UserID;      // Passing UserID here not FamilyID
  console.log("getFamilyConnections -     ", url);
  try {
    console.log("IN THE SERVICE - getFamilyConnections");
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getFamilyConnections API");
  }
};

const getFamilyList = (token, UserID) => {
  var url = config.rapidServerPath + config.GetFamilyList + UserID;            // Passing UserID here not FamilyID
  console.log("getFamilyList -     ", url);
  try {
    console.log("IN THE SERVICE - getFamilyList");
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getFamilyList API");
  }
};

const getDefaultFamilyData = (token) => {
  var url = config.rapidServerPath + config.DefaultFamilyData;
  try {
    console.log("IN THE SERVICE - getDefaultFamilyData", url);
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getDefaultFamilyData API");
  }
};

const getAllBookPages = (BookID) => {
  var url = config.GetPagesByBookIdPath + BookID;
  //console.log("IN THE SERVICE - getAllBookPages", url);
  try {
    return http.get(url, {
      headers: { Apikey: "XYZ" },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getAllBookPages API");
  }
};

const getAllBookPagesNI = (BookID) => {
  var url = config.GetPagesByBookIdPath + BookID;
  //console.log("IN THE SERVICE - getAllBookPages", url);
  try {
    return httpNI.get(url, {
      headers: { Apikey: "XYZ" },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getAllBookPagesNI API");
  }
};

// Updated APIs with CSV

const getFamilyBookshelf = (familyIDs, token) => {
  var url = config.rapidServerPath + config.GetFamilyBookshelf;
  //PASSED FAMILYID AS THE WISHREQUEST IS CREATED FOR FAMILY HENCE WE FILTER IT BY FAMILYID AND NOT USERID
  console.log("IN THE FamilyBookshelf SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        familyIDs: familyIDs,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getFamilyBookshelf API");
  }
};

const getSubscribedFamilies = (familyIDs, token) => {
  var url = config.rapidServerPath + config.GetSubscribedFamilies + familyIDs;
  console.log("IN THE getSubscribedFamilies SERVICE - URL is  " + url);
  try {
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getFamilyBookshelf API");
  }
};
const getFamilyBookshelfSubs = (familyIDs, token) => {
  var url = config.rapidServerPath + config.GetBooksSubscription; //+ familyIDs;
  console.log("IN THE GetBookListPerSubscription SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        familyIDs: familyIDs,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getFamilyBookshelf API");
  }
};

const getRecordedBooksForChild = (familyIDs, userID, token) => {
  var url = config.rapidServerPath + config.GetRecordedBooks;
  //PASSED FAMILYID AS THE WISHREQUEST IS CREATED FOR FAMILY HENCE WE FILTER IT BY FAMILYID AND NOT USERID
  console.log(
    "IN THE RecordedBooks SERVICE - URL is  " +
    url +
    "Ids " +
    familyIDs +
    "UserIds " +
    userID
  );
  try {
    return http.post(
      url,
      {
        familyIDs: familyIDs,
        userID: userID,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log("IN THE RecordedBooks SERVICE - error returned");
    console.log(err);
    common.callWriteLog(err, "RecordedBooks API");
  }
};

const getAllWishlist = (familyIDs, token) => {
  var url = config.rapidServerPath + config.GetAllWishlist;
  //PASSED FAMILYID AS THE WISHREQUEST IS CREATED FOR FAMILY HENCE WE FILTER IT BY FAMILYID AND NOT USERID
  console.log("IN THE WISHLIST SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        familyIDs: familyIDs,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "WISHLIST API");
  }
};

const getAllReadRequest = (userId, familyID, token) => {
  // var url = config.GetAllReadRequest + userId + "/0"; //HARDCODED FAMILYID AS THE REQUEST IS NOT CREATED FOR FAMILY ONLY WISHLIST IS CREATED FOR FAMILY AND WE FILTER IT BY FAMILYID AND NOT USERID
  //console.log("IN THE Read Request SERVICE - URL is  " + url);
  var url = config.GetAllReadRequest + userId + "/" + familyID;
  try {
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "Read Request API");
  }
};

const getBookstoreFamilyList = (familyIDs, token) => {
  // console.log("FAMILY IDs IN SERVICE-- ", familyIDs);
  var url = config.rapidServerPath + config.GetBookstoreFamilyList;
  //console.log("IN THE Bookstore FamilyList SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        familyIDs: familyIDs,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "Bookstore FamilyList API");
  }
};

const getChildBookShelf = (MemberUserID, token) => {
  var url = config.rapidServerPath + config.GetChildBookShelf + MemberUserID;
  console.log("IN THE Child BookShelf SERVICE - URL is  " + url);
  try {
    return http.get(url, {
      headers: { Apikey: "XYZ", Authorization: token },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "Child BookShelf api");
  }
};

const postRegister = (userData) => {
  var url = config.UserSignUp;
  console.log("REGISTER SERVICE-  ", userData.Email);
  try {
    return http.post(
      url,
      {
        Email: userData.Email.toLowerCase(),
        Password: userData.Password,
        FullName: userData.FullName,
        UserTypeID: userData.UserTypeID,
        //  userData.selectedUserType.value === "" ? null : userData.selectedUserType.value,
        FamilyID: userData.FamilyID === "" ? null : userData.FamilyID,
        UserSubscriptionID:
          userData.UserSubscriptionID === ""
            ? null
            : userData.UserSubscriptionID,
        AvatarID: userData.AvatarID === "" ? null : userData.AvatarID,
        isActive: Number(userData.isActive),
        isReader: Number(userData.isReader),
        isChildren: Number(userData.isChildren),
        Mobile: userData.Mobile,
        UserAge: Number(userData.UserAge),
        DOB: userData.DOB === "" ? null : userData.DOB,
      },
      {
        headers: {
          // authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "REGISTER API");
  }
};

const createGiftReader = async (userData) => {
  var url = config.rapidServerPath + config.CreateGiftReader;
  console.log("CreateGiftReader SERVICE---", url);
  try {
    const response = await http.post(
      url,
      [
        {
          Email: userData.Email.toLowerCase(),
          Password: userData.Password,
          FullName: userData.FullName,
          UserTypeID: "3",
          FamilyID: null,
          isActive: userData.isActive ? Number(userData.isActive) : 1,
          isReader: userData.isReader ? Number(userData.isReader) : 1,
          isChildren: userData.isChildren ? Number(userData.isChildren) : 0,
          isVerified: true,
        },
      ],
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
    if (response.status === 409) {
      common.showAlertMsg(
        "ERROR",
        "User already exists with this email",
        "warning",
        2000
      );
      return;
    }
    return response;
  } catch (err) {
    //  common.callWriteLog("CAUTION", "User Already Exists");
    console.log("ERROR: CreateGiftReader-", err.message);
    throw err;
  }
};

const createUserFamily = async (userData, familyData, isVerified) => {
  var url = config.rapidServerPath + config.CreateUserFamily;
  console.log("createUserFamily SERVICE---");
  try {
    const response = await http.post(
      url,
      [
        {
          Email: userData.Email.toLowerCase(),
          Password: userData.Password,
          FullName: userData.FullName,
          UserTypeID: userData.UserTypeID ? userData.UserTypeID : "2",
          FamilyID: userData.FamilyID
            ? userData.FamilyID === ""
              ? null
              : userData.FamilyID
            : null,
          UserSubscriptionID: userData.UserSubscriptionID
            ? userData.UserSubscriptionID === ""
              ? null
              : userData.UserSubscriptionID
            : null,
          AvatarID: userData.AvatarID
            ? userData.AvatarID === ""
              ? null
              : userData.AvatarID
            : null,
          isActive: userData.isActive ? Number(userData.isActive) : 1,
          isReader: userData.isReader ? Number(userData.isReader) : 1,
          isChildren: userData.isChildren ? Number(userData.isChildren) : 0,
          Mobile: userData.Mobile ? userData.Mobile : null,
          UserAge: userData.UserAge ? Number(userData.UserAge) : null,
          DOB: userData.DOB
            ? userData.DOB === ""
              ? null
              : userData.DOB
            : null,
          isVerified: isVerified ? isVerified : true,
        },
        {
          FamilyName:
            familyData && familyData.FamilyName
              ? familyData.FamilyName
              : userData.FullName + " Family",
          FamilyAvatarID: null,
          PIN: familyData && familyData.PIN ? familyData.PIN : "",
        },
      ],
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
    if (response.status === 409) {
      common.showAlertMsg(
        "ERROR",
        "User already exists with this email",
        "warning",
        2000
      );
      return;
    }
    return response;
  } catch (err) {
    //  common.callWriteLog("CAUTION", "User Already Exists");
    console.log("ERROR: createUserFamily-", err.message);
    throw err;
  }
};

const createGuestUserFamily = async (userData, familyData, isVerified) => {
  var url = config.rapidServerPath + config.CreateUserFamily;
  console.log("createUserFamily SERVICE---");
  try {
    const response = await http.post(
      url,
      [
        {
          Email: userData.Email.toLowerCase(),
          Password: userData.Password,
          FullName: userData.FullName,
          UserTypeID: userData.UserTypeID ? userData.UserTypeID : "3",
          FamilyID: userData.FamilyID
            ? userData.FamilyID === ""
              ? null
              : userData.FamilyID
            : null,
          UserSubscriptionID: userData.UserSubscriptionID
            ? userData.UserSubscriptionID === ""
              ? null
              : userData.UserSubscriptionID
            : null,
          AvatarID: userData.AvatarID
            ? userData.AvatarID === ""
              ? null
              : userData.AvatarID
            : null,
          isActive: userData.isActive ? Number(userData.isActive) : 1,
          isReader: userData.isReader ? Number(userData.isReader) : 1,
          isChildren: userData.isChildren ? Number(userData.isChildren) : 0,
          Mobile: userData.Mobile ? userData.Mobile : null,
          UserAge: userData.UserAge ? Number(userData.UserAge) : null,
          DOB: userData.DOB
            ? userData.DOB === ""
              ? null
              : userData.DOB
            : null,
          isVerified: isVerified ? isVerified : true,
        },
        {
          InvitationID: familyData?.InvitationID,
        },
      ],
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
    if (response.status === 409) {
      common.showAlertMsg(
        "ERROR",
        "User already exists with this email",
        "warning",
        2000
      );
      return;
    }
    return response;
  } catch (err) {
    //  common.callWriteLog("CAUTION", "User Already Exists");
    console.log("ERROR: createUserFamily-", err.message);
    throw err;
  }
};

// const createUserFamily = (userData, familyData, isVerified) => {
//   var url = config.rapidServerPath + config.CreateUserFamily;
//   console.log("createUserFamily SERVICE---");
//   try {
//     return http.post(
//       url,
//       [
//         {
//           Email: userData.Email,
//           Password: userData.Password,
//           FullName: userData.FullName,
//           UserTypeID: userData.UserTypeID,
//           //  userData.selectedUserType.value === "" ? null : userData.selectedUserType.value,
//           FamilyID: userData.FamilyID === "" ? null : userData.FamilyID,
//           UserSubscriptionID:
//             userData.UserSubscriptionID === ""
//               ? null
//               : userData.UserSubscriptionID,
//           AvatarID: userData.AvatarID === "" ? null : userData.AvatarID,
//           isActive: Number(userData.isActive),
//           isReader: Number(userData.isReader),
//           isChildren: Number(userData.isChildren),
//           Mobile: userData.Mobile,
//           UserAge: Number(userData.UserAge),
//           DOB: userData.DOB === "" ? null : userData.DOB,
//           isVerified: isVerified,
//         },
//         {
//           InvitationID: familyData.InvitationID,
//           FamilyName: familyData.FamilyName,
//           FamilyAvatarID: null,
//           PIN: familyData.PIN,
//         },
//       ],
//       {
//         headers: {
//           Apikey: "XYZ",
//         },
//       }
//     );
//   } catch (err) {
//     console.log("ERROR---   ", err);
//     common.callWriteLog(err, "createUserFamily API");
//   }
// };

const createReaderOwnFamily = (userData, familyData, token) => {
  var url = config.rapidServerPath + config.CreateReaderOwnFamily;
  console.log("READER FAMILY SERVICE");
  try {
    return http.post(
      url,
      {
        UserID: userData.UserID,
        Email: userData.Email.toLowerCase(),
        Password: userData.Password,
        FullName: userData.FullName,
        UserTypeID: userData.UserTypeID,
        FamilyID: "",
        UserSubscriptionID: userData.UserSubscriptionID,
        AvatarID: userData.AvatarID,
        isActive: userData.isActive,
        isReader: userData.isReader,
        isChildren: userData.isChildren,
        Mobile: userData.Mobile ? userData.Mobile : familyData.Mobile,
        UserAge: userData.UserAge,
        DOB: userData.DOB,
        isVerified: userData.isVerified,
        VerificationCode: userData.VerificationCode,
        FamilyName: familyData.FamilyName,
        FamilyAvatarID: familyData.FamilyAvatarID,
        PIN: familyData.PIN,
        isAdmin: 1,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log("ERROR---   ", err);
    common.callWriteLog(err, "READER FAMILY API");
  }
};

const updateUser = (userData, token) => {
  var url = config.rapidServerPath + config.UpdateUserPath + userData.UserID;
  console.log("UPDATE USER SERVICE");
  if (userData.Password) {
    try {
      return http.put(
        url,
        {
          UserID: userData.UserID,
          Password: userData.Password,
          FullName: userData.FullName,
          UserTypeID: userData.UserTypeID,
          FamilyID: userData.FamilyID,
          UserSubscriptionID:
            userData.UserSubscriptionID === ""
              ? null
              : userData.UserSubscriptionID,
          AvatarID: userData.AvatarID,
          isActive: Number(userData.isActive),
          isReader: Number(userData.isReader),
          isChildren: Number(userData.isChildren),
          Mobile: userData.Mobile,
          UserAge: userData.UserAge,
          DOB: userData.DOB,
          VerificationCode: userData.VerificationCode,
          isVerified: userData.isVerified,
        },
        {
          headers: {
            authorization: token,
            Apikey: "XYZ",
          },
        }
      );
    } catch (err) {
      console.log(err);
      common.callWriteLog(err, "UPDATE USER API");
    }
  } else {
    try {
      return http.put(
        url,
        {
          UserID: userData.UserID,
          Email: userData.Email.toLowerCase(),
          FullName: userData.FullName,
          UserTypeID: userData.UserTypeID,
          FamilyID: userData.FamilyID,
          UserSubscriptionID:
            userData.UserSubscriptionID === ""
              ? null
              : userData.UserSubscriptionID,
          AvatarID: userData.AvatarID,
          isActive: Number(userData.isActive),
          isReader: Number(userData.isReader),
          isChildren: Number(userData.isChildren),
          Mobile: userData.Mobile,
          UserAge: userData.UserAge,
          DOB: userData.DOB,
          VerificationCode: userData.VerificationCode,
          isVerified: userData.isVerified,
        },
        {
          headers: {
            authorization: token,
            Apikey: "XYZ",
          },
        }
      );
    } catch (err) {
      console.log("ERROR--  ", err);
      common.callWriteLog(err, "UPDATE USER API");
    }
  }
};
// TODO: REMOVE DEFAULT FAMILY
const createFamilyDetails = (Token, userData) => {
  const token = Token;
  var url = config.FamilyDetails;
  try {
    return http.post(
      url,
      {
        MemberUserID: userData.MemberUserID,
        FullName: userData.FullName,
        NickName: userData.NickName,
        FamilyID: userData.FamilyID,
        AvatarID: userData.AvatarID,
        IsAdmin: Number(userData.isAdmin), // isAdmin
        IsReader: Number(userData.isReader), // isReader
        IsChildren: Number(userData.isChildren), // isChildren
        EMail: userData.EMail.toLowerCase(),
        IsACTIVE: userData.isActive,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "createFamilyDetails API");
  }
};

const updateFamilyDetails = (token, userData, makeAdmin) => { 
  var url = config.FamilyDetails;
  console.log("UPDATE FAMILY DETAILS SERVICE  -  ", userData);
  try {
    return http.put(
      url,
      {
        FamilyDetailsID: userData.FamilyDetailsID,
        MemberUserID: userData.MemberUserID,
        FullName: userData.FullName,
        NickName: userData.NickName,
        FamilyID: userData.FamilyID,
        AvatarID: userData.AvatarID,
        IsAdmin: makeAdmin ? makeAdmin : userData.isAdmin,
        IsReader: userData.isReader,
        IsChildren: userData.isChildren,
        EMail: userData.EMail,
        IsActive: userData.IsACTIVE,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "UPDATE FAMILY DETAILS API");
  }
};

const updateUserConnFamiliesData = (token, userData) => {
  var url = config.FamiliesData + userData.FamilyDetailsID;
  console.log("UPDATE USER FAMILIES DATA SERVICE");
  try {
    return http.put(
      url,
      {
        MemberUserID: userData.MemberUserID,
        NickName: userData.NickName ? userData.NickName : null,
        AvatarID: userData.AvatarID,
        EMail: userData.EMail.toLowerCase(),
        // FamilyID: userData.FamilyID,
        // FullName: userData.FullName,
        // isAdmin: userData.isAdmin,
        // isReader: userData.isReader,
        // isChildren: userData.isChildren,
        // IsActive: userData.isActive,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "UPDATE USER FAMILIES API");
  }
};

// TO CREATE FAMILY ADMIN DATA
const createFamily = (token, familyData) => {
  var url = config.Family;
  console.log("CREATE FAMILY SERVICE   ");
  try {
    return http.post(
      url,
      {
        FamilyName: familyData.FamilyName,
        FamilyAvatarID: familyData.FamilyAvatarID,
        PIN: familyData.PIN,
        FamilyAdminID: familyData.FamilyAdminID,
        FirstName: familyData.FirstName,
        LastName: familyData.LastName,
        Email: familyData.Email.toLowerCase(),
        Mobile: familyData.Mobile,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "CREATE FAMILY API");
  }
};

// TO UPDATE FAMILY ADMIN DATA
const updateFamily = (token, familyData) => {
  var url = config.Family;
  console.log("UPDATE FAMILY SERVICE   ");
  if (familyData.FamilyID) {
    try {
      return http.put(
        url,
        {
          FamilyID: familyData.FamilyID,
          FamilyName: familyData.FamilyName,
          FamilyAvatarID: familyData.FamilyAvatarID,
          PIN: familyData.PIN,
          FamilyAdminID: familyData.FamilyAdminID,
          FirstName: familyData.FirstName,
          LastName: familyData.LastName,
          Email: familyData.Email.toLowerCase(),
          Mobile: familyData.Mobile,
        },
        {
          headers: {
            authorization: token,
            Apikey: "XYZ",
          },
        }
      );
    } catch (err) {
      console.log(err);
      common.callWriteLog(err, "UPDATE FAMILY API");
    }
  } else {
    // alert("Please try again");
    common.showAlertMsg("ERROR", "Please try again", "warning", 2000);
  }
};

// TO UPDATE FAMILY ADMIN
const updateUserTypesData = (token, currentAdminID, newAdminID, familyID) => {
  var url = config.UserTypesData;
  console.log("UPDATE ADMIN SERVICE");
  try {
    return http.post(
      url,
      {
        UserID1: currentAdminID,
        UserID2: newAdminID,
        FamilyID: familyID,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "UPDATE ADMIN API");
  }
};

// TO UPDATE FAMILY ADMIN IN REQUEST TABLE
const updateRequestAdmin = (token, familyAdminData) => {
  var url = config.RequestAdmin;
  console.log("UPDATE REQUEST ADMIN SERVICE");
  try {
    return http.post(
      url,
      {
        AdminID: familyAdminData.FamilyAdminID,
        AdminName: familyAdminData.FirstName + " " + familyAdminData.LastName,
        FamilyID: familyAdminData.FamilyID,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "UPDATE REQUEST ADMIN API");
  }
};

const generateRequest = (requestData, emailPairWL, token, sendEmailNotification) => {
  console.log("sendEmailNotification ", sendEmailNotification);
  var url = config.RequestPath;
  console.log("REQUEST SERVICE");
  const payload =       {
    BookID: requestData.BookID,
    Subject: requestData.Subject,
    BookName: requestData.BookName,
    CreatedByID: requestData.CreatedByID,
    CreatedByName: requestData.CreatedByName,
    CreatedForID: requestData.CreatedForID,
    CreatedForName: requestData.CreatedForName,
    CreatedForEmail: requestData.CreatedForEmail?.toLowerCase(),
    TypeOfReq: requestData.TypeOfReq,
    TypeOfReqName: requestData.TypeOfReqName,
    AdminID: requestData.AdminID,
    AdminName: requestData.AdminName,
    FamilyID: requestData.FamilyID,
    FamilyName: requestData.FamilyName,
    ReqStatus: requestData.ReqStatus,
    ReqStatusText: requestData.ReqStatusText,
    CreateDate: requestData.CreateDate,
    ModifyDate: requestData.ModifyDate,
    IsActive: requestData.IsActive,
    Comments: requestData.Comments,
    Email_KV: emailPairWL,
    sendEmailNotification: sendEmailNotification
  }
  console.log("PAYLOAD--  ", payload);
  try {
    return http.post(
      url,
      {
        BookID: requestData.BookID,
        Subject: requestData.Subject,
        BookName: requestData.BookName,
        CreatedByID: requestData.CreatedByID,
        CreatedByName: requestData.CreatedByName,
        CreatedForID: requestData.CreatedForID,
        CreatedForName: requestData.CreatedForName,
        CreatedForEmail: requestData.CreatedForEmail.toLowerCase(),
        TypeOfReq: requestData.TypeOfReq,
        TypeOfReqName: requestData.TypeOfReqName,
        AdminID: requestData.AdminID,
        AdminName: requestData.AdminName,
        FamilyID: requestData.FamilyID,
        FamilyName: requestData.FamilyName,
        ReqStatus: requestData.ReqStatus,
        ReqStatusText: requestData.ReqStatusText,
        CreateDate: requestData.CreateDate,
        ModifyDate: requestData.ModifyDate,
        IsActive: requestData.IsActive,
        Comments: requestData.Comments,
        Email_KV: emailPairWL,
        sendEmailNotification: sendEmailNotification
      }, 
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "GENERATE REQUEST API");
  }
};

const updateRequest = (requestData, token) => {
  var url = config.RequestPath;
  console.log("UPDATE REQUEST SERVICE");
  console.log("REQUEST DATA--  ", requestData);
  try {
    return http.put(
      url,
      {
        RequestID: requestData.RequestID,
        BookID: requestData.BookID,
        BookName: requestData.BookName,
        CreatedByID: requestData.CreatedByID,
        CreatedByName: requestData.CreatedByName,
        CreatedForID: requestData.CreatedForID,
        CreatedForName: requestData.CreatedForName,
        TypeOfReq: requestData.TypeOfReq,
        TypeOfReqName: requestData.TypeOfReqName,
        ReqStatus: requestData.ReqStatus,
        ReqStatusText: requestData.ReqStatusText,
        CreateDate: requestData.CreateDate,
        ModifyDate: requestData.ModifyDate,
        IsActive: requestData.IsActive,
        Comments: requestData.Comments,
      },
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "UPDATE REQUEST API Call");
  }
};

const updateRequestStatus = (token, requestID, reqStatus, reqStatusText) => {
  var url =
    config.RequestStatusPath +
    requestID +
    "/" +
    reqStatus +
    "/" +
    reqStatusText;
  // console.log("UPDATE REQUEST STATUS SERVICE  ",  requestID, reqStatus, reqStatusText);
  // console.log("API URL--   ",url);
  try {
    return http.put(
      url,
      {},
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "updateRequestStatus API Call");
  }
};

const updateDelUserReqStatus = (token, familyID, userID, isChild) => {
  var url = config.DeleteUserReq + familyID + "/" + userID;
  console.log("UPDATE DELETE USER REQUEST SERVICE  ", url);
  try {
    return http.post(
      url,
      {
        isChild,
      },
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "updateDelUserReqStatus API Call");
  }
};

const updateTokenStatus = (
  token,
  TokenID,
  TokenStatus,
  StatusText,
  RequestID
) => {
  var url = config.rapidServerPath + config.UpdateTokenStatus;
  console.log(url);
  //console.log("UPDATE REQUEST STATUS SERVICE");
  //console.log("TOKEN--   ",url);
  try {
    return http.post(
      url,
      {
        StatusText: StatusText,
        TokenID: TokenID,
        TokenStatus: TokenStatus,
        RequestID: RequestID,
      },
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "updateTokenStatus API Call");
  }
};

const updateTokenStatusToExhausted = (token, RequestID) => {
  var url = config.rapidServerPath + config.UpdateTokenStatusToExhausted;
  console.log(url);
  //console.log("UPDATE REQUEST STATUS SERVICE");
  //console.log("TOKEN--   ",url);
  try {
    const response = http.post(
      url,
      {
        RequestID: RequestID,
      },
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
        },
      }
    );
    console.log("UpdateTokenStatusToExhausted API Call--  ", response.data);
    return response;
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "UpdateTokenStatusToExhausted API Call");
  }
};

const SaveRecordings = async (form, fileName, folderName) => {
  var loggedUser = await common.getAsyncVal("LoggedUser");
  //console.log("FORM DATA IS - ",JSON.stringify(form));
  // console.log("FILENAME IS - ",fileName);
  // console.log("FOLDERNAME IS - ",folderName);

  //console.log(loggedUser.token);
  var url = config.rapidServerPath + "/file/SaveRecordings";
  http
    .post(url, form, {
      headers: {
        Authorization: loggedUser.token,
        Apikey: "XYZ",
        FileName: fileName,
        FolderName: folderName,
        "Content-Type": "multipart/form-data",
      },
    })
    .then((resp) => {
      //console.log(resp);
    });
};
const SaveRecordingsToS3 = async (form, fileName, folderName) => {
  var loggedUser = await common.getAsyncVal("LoggedUser");
  //console.log("FORM DATA IS - ",JSON.stringify(form));
  // console.log("FILENAME IS - ",fileName);
  // console.log("FOLDERNAME IS - ",folderName);

  //console.log(loggedUser.token);
  try {
    var url = config.rapidServerPath + "/file/saveRecordingsToS3";
    var response = await http.post(url, form, {
      headers: {
        Authorization: loggedUser.token,
        Apikey: "XYZ",
        FileName: fileName,
        FolderName: folderName,
        "Content-Type": "multipart/form-data",
      },
    });
    return response;
  } catch (err) {
    common.showAlertMsg(
      "Upload Failed, Please try again later",
      err.message,
      "danger",
      3000
    );
    console.log("Error in Core Servise func.", err);
    return err;
  }
};

const checkFileS3Update = async (filePath, clientLastModified, token) => {
  try {
    var url = config.rapidServerPath + config.checkFileS3Update;
    var response = await http.post(
      url,
      {
        filePath: filePath,
        clientLastModified: clientLastModified,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
    return response;
  } catch (err) {
    console.log("Error in checkFileS3Update:", err);
    // Return default response that forces update on error
    return {
      data: {
        success: false,
        needsUpdate: true,
        serverLastModified: null,
        error: err.message,
      },
    };
  }
};

const sendInvitation = (guestData, token) => {
  var mailArray = {
    subject: "Book Request for HMR App",
    firstName: guestData.ReaderName,
    toMail: guestData.Email.toLowerCase(), // REQUIRED.Can be a comma delimited string just like a
    Mobile: guestData.Mobile,
    mailBody: "I invite you to HMR App",
    BookName: guestData.BookName,
    ChildName: guestData.ChildName,
  };

  var url = config.MailInvite;
  console.log("GUEST USER INVITE SERVICE");
  console.log("Mail Array", mailArray);
  try {
    var response = http.post(url, mailArray, {
      headers: {
        apikey: "XYZ",
        Authorization: token, // TODO: Remove hardcodeing after isAdmin test
      },
    });

    return response;
  } catch (err) {
    console.log("Error in Core Servise func.", err);
    common.callWriteLog(err, "sendInvitation API Call");
  }
};

const sendPurchaseMail = (guestData, loggedUserToken, userData) => {
  var mailArray = {
    subject: "Book Request for HMR App",
    firstName: guestData.ReaderName,
    toMail: guestData.Email.toLowerCase(), // REQUIRED.Can be a comma delimited string just like a
    Mobile: guestData.Mobile,
    mailBody:
      guestData.BookName +
      " have been purchased for your family by " +
      userData.FirstName +
      ". The book is available in Book Shelf now.",
    BookName: guestData.BookName,
    ChildName: guestData.ChildName,
  };

  var url = config.mailSendPurchase;
  try {
    var response = http.post(url, mailArray, {
      headers: {
        apikey: "XYZ",
        Authorization: loggedUserToken,
      },
    });

    return response;
  } catch (err) {
    console.log("Error in Core Servise func.", err);
    common.callWriteLog(err, "sendPurchaseMail API Call");
  }
};

const getAllUserType = () => {
  try {
    return http.get(config.GetAllUserType, {
      headers: { APIKEY: "XYZ" },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getAllUserType API Call");
  }
};

const getReceivedGifts = (familyID, token) => {
  var url = config.rapidServerPath + config.GetReceivedGifts;
  console.log("getReceivedGifts URL-  " + url);
  try {
    return http.post(
      url,
      { familyID: familyID },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getReceivedGifts API Call");
  }
};

const redeemGiftSubscription = (
  giftCode,
  token,
  receiverEmail,
  redemptionEmail,
  familyID,
  ProductDetails,  
  isSubscribed,
) => {
  try {
    console.log("INSIDE redeemGiftSubscription API -    ", ProductDetails);
    var url = config.rapidServerPath + config.RedeemGiftSubscription;
    return http.post(
      url,
      {
        GiftCode: giftCode,
        FamilyID: familyID,
        ReceiverEmail: receiverEmail.toLowerCase(),
        RedemptionEmail: redemptionEmail.toLowerCase(),
        isSubscribed: isSubscribed,
        ProductDetails: ProductDetails
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log("redeemGiftSubscription API Call-    ", err);
    common.callWriteLog(err, "redeemGiftSubscription API Call");
  }
};

const fetchGiftCodeRecord = (giftCode, token) => {
  try {
    console.log("INSIDE fetchGiftCodeRecord API -    ", giftCode);
    var url = config.rapidServerPath + config.FetchGiftCodeRecord;
    return http.post(
      url,
      { GiftCode: giftCode },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log("fetchGiftCodeRecord API Call-    ", err);
    common.callWriteLog(err, "fetchGiftCodeRecord API Call");
  }
};

const createGiftMailRecord = (mailData, userData, token, SubscriptionID, ProductName) => {
  var url = config.rapidServerPath + config.CreateGiftMailRecord;
  console.log("INSIDE createGiftMailRecord API -    ");
  var mailArray = {
    subject:
      Strings.buyGiftScreen.giftSubscription.giftPart1 +
      userData.FullName +
      Strings.buyGiftScreen.giftSubscription.giftPart2,
    ReceiverName: mailData.ReceiverName,
    ReceiverEmail: mailData.ReceiverEmail.toLowerCase(),
    SenderUserID: userData.UserID,
    SenderName: userData.FullName,
    SenderEmail: userData.Email.toLowerCase(),
    SubscriptionID: SubscriptionID,
    ProductName: ProductName
  };
  console.log("--------------------------------Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "Send GiftMail API Call");
  }
};

const getReceivedGiftSubs = (Email, token) => {
  var url = config.rapidServerPath + config.GetReceivedGiftSubs;
  console.log("IN THE getReceivedGiftSubs SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        Email: Email,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getReceivedGiftSubs API");
  }
};


const getUnSendGiftSubs = (userID, token) => {
  var url = config.rapidServerPath + config.GetUnSendGiftSubs;
  console.log("IN THE getUnSendGiftSubs SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        UserID: userID,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getUnSendGiftSubs API");
  }
};

const getUnredeemedPurchasedGifts = (userID, token) => {
  var url = config.rapidServerPath + config.GetUnredeemedPurchasedGifts;
  console.log("IN THE getUnredeemedPurchasedGifts SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        UserID: userID,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getUnredeemedPurchasedGifts API");
  }
};

const getRedeemedPurchasedGifts = (userID, token) => {
  var url = config.rapidServerPath + config.GetRedeemedPurchasedGifts;
  console.log("IN THE getRedeemedPurchasedGifts SERVICE - URL is  " + url);
  try {
    return http.post(
      url,
      {
        UserID: userID,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getRedeemedPurchasedGifts API");
  }
};

const createInviteMailRecord = (mailData, token) => {
  var url = config.rapidServerPath + config.CreateInviteMailRecord;
  console.log("SEND MAIL SERVICE");
  var mailArray = {
    subject: mailData.Subject,
    ReceiverName: mailData.ReceiverName,
    ReceiverEmail: mailData.ReceiverEmail.toLowerCase(), // REQUIRED.Can be a comma delimited string just like a
    InvitedByID: mailData.InvitedByID,
    FamilyID: mailData.FamilyID,
    SenderName: mailData.SenderName,
    SenderEmail: mailData.SenderEmail.toLowerCase(),
    CreateDate: mailData.CreateDate,
    ModifyDate: mailData.ModifyDate,
    IsActive: Number(mailData.isActive),
    InviteStatus: mailData.InviteStatus,
    InviteStatusText: mailData.InviteStatusText,
    FamilyName: mailData.FamilyName,
    ChildrenName: mailData.ChildrenName, // String(mailData.ChildrenName),
    // Mobile: guestData.Mobile,
    // mailBody: "I invite you to HMR App",
  };
  console.log("Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "SEND MAIL API Call");
  }
};

const updateInviteRecord = (mailData, token) => {
  var url = config.rapidServerPath + config.UpdateInviteRecord;
  console.log("SEND MAIL SERVICE---");
  var mailArray = {
    subject: Strings.invitePart3,
    toname: mailData.ReceiverName,
    toMail: mailData.ReceiverEmail.toLowerCase(), // REQUIRED.Can be a comma delimited string just like a
    InvitedByID: mailData.InvitedByID,
    SenderName: mailData.SenderName,
    SenderEmail: mailData.SenderEmail.toLowerCase(),
    CreateDate: mailData.CreateDate,
    ModifyDate: mailData.ModifyDate,
    isActive: Number(mailData.isActive),
    InviteStatus: mailData.InviteStatus,
    InviteStatusText: mailData.InviteStatusText,
    // Mobile: guestData.Mobile,
    // mailBody: "I invite you to HMR App",
  };
  console.log("Mail Array", mailArray);
  try {
    return http.put(
      url,
      { mailArray },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "updateInviteRecord API Call");
  }
};

const updateInviteStatus = (token, invitationID, status, statusText) => {
  var url =
    config.InviteStatusPath + invitationID + "/" + status + "/" + statusText;

  try {
    return http.put(
      url,
      {},
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "updateInviteStatus API Call");
  }
};

const getAllInviteRecord = (inviteCode) => {
  try {
    var url =
      config.rapidServerPath + config.GetInviteRecord + "/" + inviteCode;
    return http.get(url, {
      headers: { APIKEY: "XYZ" },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getAllInviteRecord API Call");
  }
};

const getIncomingInvitations = (Email) => {
  try {
    var url = config.rapidServerPath + config.IncomingInvitations;
    console.log("INVITATION IN SERVICE---", url);
    return http.post(
      url,
      {
        ReceiverEmail: Email.toLowerCase(),
      },
      {
        headers: { APIKEY: "XYZ" },
      }
    );
  } catch (err) {
    console.log("Incoming Invitations ERROR :" + err);
    common.callWriteLog(err, "GET INVITATION API Call");
  }
};

const getOutgoingInvitations = (Email, FamilyID) => {
  try {
    var url = config.rapidServerPath + config.OutgoingInvitations;
    console.log("INVITATION OUT SERVICE---", url);
    return http.post(
      url,
      {
        FamilyID: FamilyID,
        SenderEmail: Email.toLowerCase(),
      },
      {
        headers: { APIKEY: "XYZ" },
      }
    );
  } catch (err) {
    console.log("Outgoing Invitations ERROR :" + err);
    common.callWriteLog(err, "OUT INVITATION API Call");
  }
};

const acceptInvitation = (inviteCode, token, receiverEmail) => {
  try {
    console.log("INSIDE acceptInvitation API -    ", inviteCode);
    var url = config.rapidServerPath + config.AcceptInvitation;
    return http.post(
      url,
      { InviteCode: inviteCode, ReceiverEmail: receiverEmail.toLowerCase() },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log("acceptInvitation API Call-    ", err);
    common.callWriteLog(err, "acceptInvitation API Call");
  }
};

const fetchInviteCodeRecord = (inviteCode) => {
  try {
    console.log("INSIDE fetchInviteCodeRecord API -    ", inviteCode);
    var url = config.rapidServerPath + config.FetchInviteCodeRecord;
    return http.post(
      url,
      { InviteCode: inviteCode },
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log("fetchInviteCodeRecord API Call-    ", err);
  }
};

const checkandResendInvitation = (receiverEmail) => {
  try {
    var url = config.rapidServerPath + config.FetchSendInviteCodeAgain;
    return http.post(
      url,
      {
        ReceiverEmail: receiverEmail.toLowerCase(),
      },
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log("checkandResendInvitation API Call-    ", err);
    common.callWriteLog(err, "checkandResendInvitation API Call");
  }
};

const saveUserPhoto = async (Token, image) => {
  const token = Token;
  var rawString = await RNFS.readFile(image.uri, "base64");
  const form = new FormData();
  form.append("file", rawString);
  form.append("imageName", image.fileName); // ".jpg"
  // form.append("folderName", "user-photos");
  var url = config.rapidServerPath + config.SaveUserPhoto;
  try {
    return http.post(url, form, {
      headers: {
        authorization: token,
        Apikey: "XYZ",
        "content-type": "multipart/form-data",
      },
    });
  } catch (err) {
    console.log("saveUserPhoto ERROR :   " + err);
    common.callWriteLog(err, "saveUserPhoto API Call");
  }
};

const getReceivedRR = (BookId, userID, familyID, Token) => {
  console.log("getReceivedRR SERVICE-    ");
  var url = config.rapidServerPath + config.GetReceivedRR;
  // console.log("URL- ", url);
  try {
    return http.post(
      url,
      {
        bookId: BookId,
        userID: userID,
        familyID: familyID,
      },
      {
        headers: {
          Apikey: "XYZ",
          authorization: Token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getReceivedRR API Call");
  }
};

const getSentRR = (userData, Token) => {
  const token = Token;
  var url = config.rapidServerPath + config.GetSentRR;
  try {
    return http.post(
      url,
      {
        BookId: userData.BookId,
        CreatedById: userData.CreatedById,
      },
      {
        headers: {
          Apikey: "XYZ",
          authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "GetSentRR API Call");
  }
};

const getSentWL = (childId, Token) => {
  console.log("GetSentWL SERVICE");
  const token = Token;
  var url = config.rapidServerPath + config.GetSentWL + childId;
  try {
    return http.get(url, {
      headers: {
        Apikey: "XYZ",
        authorization: token,
      },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "GetSentWL API Call");
  }
};

const getAllAvatars = async (obj = "") => {
  const param = {
    Type: obj
  };
  try {
    var retVal = null;
    if(obj === "Child"){
       retVal = await common.getAsyncVal("ChildAvatars");

    }else if(obj === "Family"){
      retVal = await common.getAsyncVal("FamilyAvatars");
    }else{
      retVal = await common.getAsyncVal("AllAvatars");
    }
    if (!retVal) {
      if (obj === "") {
        console.log("INSIDE ALL AVATAR")
        return await http
          .get(config.GetAllAvatars, {
            headers: { Apikey: "XYZ" },
          })
          .then((resp) => {
            // console.log(
            //   "CORE SERVICES - GetAllAvatars- " +
            //     JSON.stringify(resp.data.length
            //       )
            // );
            AsyncStorage.setItem("AllAvatars", JSON.stringify(resp.data));
            return resp.data;
          });
      }else{
        console.log("INSIDE SPECIFIC AVATAR")
        console.log(param)
        return await http
          .get(config.GetAllAvatars, {
            params: {Type: obj},
            headers: { Apikey: "XYZ" },
          })
          .then((resp) => {
            // console.log(
            //   "CORE SERVICES - GetAllAvatars- " +
            //     JSON.stringify(resp.data.length
            //       )
            // );
            AsyncStorage.setItem(obj+"Avatars", JSON.stringify(resp.data));
            return resp.data;
          });
      }
    }
    else return retVal;
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getAllAvatars API Call");
  }
};

const getAllFamilyAvatars = async () => {
  try {
    var retVal = await common.getAsyncVal("AllFamilyAvatars");
    if (!retVal)
      return await http
        .get(config.getAllFamilyAvatars, {
          headers: { Apikey: "XYZ" },
        })
        .then((resp) => {        
          AsyncStorage.setItem("AllFamilyAvatars", JSON.stringify(resp.data));
          return resp.data;
        });
    else return retVal;
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getAllFamilyAvatars API Call");
  }
};

const sendEmailVerification = (mailData) => {
  var url = config.rapidServerPath + config.sendEmailVerification;
  console.log(url);
  console.log("SEND FORGOT PASSWORD MAIL SERVICE");
  var mailArray = {
    type: mailData.ResetType,
    ReceiverEmail: mailData.ReceiverEmail.toLowerCase(),
  };
  console.log("sendEmailVerification Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "sendEmailVerification API Call");
  }
};
const getPIN = (mail, PIN) => {
  var url = config.rapidServerPath + config.getPIN;
  console.log(url);
  var mailArray = {
    Email: mail.toLowerCase(),
    EnteredPIN: PIN,
  };

  console.log("getPIN Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getPIN API Call");
  }
};
const resetPassword = (mail, password) => {
  var url = config.rapidServerPath + config.resetPassword;
  console.log(url);
  var mailArray = {
    Email: mail.toLowerCase(),
    Password: password,
  };
  console.log("PWD Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "resetPassword API Call");
  }
};
const resetFamilyPIN = (mail, password) => {
  var url = config.rapidServerPath + config.resetFamilyPIN;
  console.log("resetFamilyPIN-  ", url);
  var mailArray = {
    Email: mail.toLowerCase(),
    PIN: password,
  };
  console.log("RESET PIN Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "resetPIN API Call");
  }
};
const verifyUserStatus = (mail, PIN) => {
  var url = config.rapidServerPath + config.verifyUserStatus;
  console.log(url);
  var mailArray = {
    Email: mail.toLowerCase(),
    PIN: PIN,
  };
  console.log("Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "verifyUserStatus API Call");
  }
};

// const writeLog = (token, logData) => {
//   var url = config.AuthErrorLog;
//   try {
//     return http.post(
//       url,
//       {
//         Email: logData.Email,
//         DeviceId: logData.DeviceId ? logData.DeviceId : null,
//         DeviceName: logData.DeviceName ? logData.DeviceName : null,
//         DeviceResolution: logData.DeviceResolution,
//         Type: logData.Type,
//         ScreenName: logData.ScreenName,
//         Message: logData.Message,
//         Details: logData.Details
//       },
//       {
//         headers: {
//           authorization: token,
//           Apikey: "XYZ",
//         },
//       }
//     );
//   } catch (err) {
//     console.log(err);
//   }
// };

const createPurchase = (poData, token) => {
  console.log("PURCHASE SERVICE");
  var url = config.rapidServerPath + config.CreatePurchase;
  try {
    return http.post(
      url,
      {
        // PAYMENT FIELDS
        TransactionID: Number(poData.TransactionID), // REMOVE HARDCODING
        PaymentType: poData.PaymentType,
        PaymentStatus: poData.PaymentStatus,
        PaymentDate: poData.PaymentDate,
        PayeeName: poData.PayeeName,
        ItemName: poData.ItemName,
        ItemType: poData.ItemType,

        // PAYMENT FIELDS

        Amount: Number(poData.Amount),
        Comments: poData.Comments,
        TransectionStatus: poData.TransectionStatus,
        PurchaseDate: poData.PurchaseDate,
        UserID: Number(poData.UserID),
        RequestId: Number(poData.RequestId),
        SubscriptionID: Number(poData.SubscriptionID),
        BookID: Number(poData.BookID),
        BookName: poData.BookName,
        UserName: poData.UserName,
        Email: poData.Email.toLowerCase(),
        FamilyID: Number(poData.FamilyID),
        FamilyName: poData.FamilyName,
        OrderSummery: poData.OrderSummery,
      },
      {
        headers: {
          authorization: token,
          Apikey: "XYZ",
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "PURCHASE API Call");
  }
};

const getAllSubscription = (token) => {
  try {
    return http.get(config.GetAllSubscription, {
      headers: { APIKEY: "XYZ", authorization: token },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getAllSubscription API Call");
  }
};
const validatePassword = (mail, password, token) => {
  var url = config.rapidServerPath + config.validatePassword;
  console.log(url);
  var mailArray = {
    Email: mail.toLowerCase(),
    Password: password,
  };
  console.log("Mail Array", mailArray);
  try {
    return http.post(
      url,
      { mailArray },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "validatePassword API Call");
  }
};

const createTokensOnBookPurchase = (
  token,
  familyID,
  userData,
  bookID,
  TransactionID,
  purchaseDate
) => {
  var url = config.rapidServerPath + config.CreateTokensOnBookPurchase;
  console.log("createTokens CORE SERVICES");
  try {
    return http.post(
      url,
      {
        BookID: bookID,
        Email: userData.Email.toLowerCase(),
        UserID: userData.UserID,
        FamilyID: familyID,
        TransactionID: TransactionID,
        PurchaseDate: purchaseDate,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "createTokensOnBookPurchase API Call");
  }
};

const getTokenDataOfFamilyOrBook = (token, bookID, familyID) => {
  var url = config.rapidServerPath + config.GetTokenDataOfFamilyOnBookID;
  console.log(url + " - " + bookID + "  " + familyID);
  try {
    return http.post(
      url,
      {
        BookID: bookID,
        FamilyID: familyID,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getTokenData API Call");
  }
};

const getSubscribedFamilyTokens = (token, familyID) => {
  var url =
    config.rapidServerPath + config.GetSubscribedFamilyTokens + familyID;

  try {
    return http.get(url, {
      headers: {
        Apikey: "XYZ",
        Authorization: token,
      },
    });
  } catch (err) {
    console.log("getSubscribedFamilyTokens-  ", err);
    common.callWriteLog(err, "getSubscribedFamilyTokens API Call");
  }
};

const getFamilyTokensCountOnSubs = (token, familyID) => {
  var url =
    config.rapidServerPath + config.GetFamilyTokensCountOnSubs + familyID;
  console.log("TOKEN COUNT URL-  " + url);
  try {
    return http.get(url, {
      headers: {
        Apikey: "XYZ",
        Authorization: token,
      },
    });
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getFamilyTokensCountOnSubs API Call");
  }
};

const getFCTokensCountOnSubs = (token, userID, familyID) => {
  var url = config.rapidServerPath + config.GetFCTokensCountOnSubs;
  console.log("FC SUBS TOKEN URL-  " + url);
  try {
    return http.post(
      url,
      { userID, familyID },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getFCTokensCountOnSubs API Call");
  }
};

const generateSubsTokens = (subsData, tokenCount, token) => {
  var url = config.rapidServerPath + config.GenerateSubsTokens;
  console.log("TOKEN GENERATE URL-  " + url);
  try {
    return http.post(
      url,
      {
        subsData,
        tokenCount,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "generateSubsTokens API Call");
  }
};

const userEmailOptOut = (token, UserID, EmailOptOut) => {
  var url = config.userEmailOptOut + UserID + "/" + EmailOptOut;
  try {
    return http.put(
      url,
      {},
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "userEmailOptOut API Call");
  }
};

const checkIfFileExists = (bookName, token) => {
  try {
    const url = config.rapidServerPath + config.checkDefaultFile;
    //  console.log(url);
    return http.post(
      url,
      { fileName: bookName },
      { headers: { apikey: "XYZ", Authorization: token } }
    );
  } catch (err) {
    console.log(err);
    common.showAlertMsg("ERROR", err, "warning", 2000);
  }
};

const unSubscribe = (familyID, token) => {
  var url = config.rapidServerPath + config.unSubscribe;
  console.log(url + "     For    " + familyID);

  try {
    return http.post(
      url,
      {
        familyID: familyID,
      },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "unSubscribe API");
  }
};

const getSubscribedConnectedFamiliesStatus = async (token, familyIDs) => {
  // var sendingFamilyIDs = familyIDs.join(",");
  var url =
    config.rapidServerPath + config.getConnectedFamilySubscriptionStatus;
  console.log(url);
  try {
    console.log("IN THE SERVICE - getLoggedInUser");
    return http.post(
      url,
      { familyIDs },
      {
        headers: { Apikey: "XYZ", Authorization: token },
      }
    );
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
    common.callWriteLog(err, "getLoggedInUser API");
  }
};

const upgradeSubscription = async (
  token,
  upgradeProduct,
  familyID,
  userEmail,
  userID
) => {
  var url = config.rapidServerPath + config.UpgradeSubscription;

  console.log(url);
  try {
    return http.post(
      url,
      {
        email: userEmail.toLowerCase(),
        FamilyID: familyID,
        Product: upgradeProduct,
        UserID: userID,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    common.showAlertMsg("ERROR", err, "warning", 2000);
    common.callWriteLog(err, "CALLING LOGIN SERVICE");
  }
};

const confirmUpgradeSubscription = async (
  token,
  upgradeProduct,
  familyID,
  userEmail,
  userID
) => {
  var url = config.rapidServerPath + config.ConfirmUpgradeSubscription;

  console.log(url);
  try {
    return http.post(
      url,
      {
        email: userEmail.toLowerCase(),
        FamilyID: familyID,
        Product: upgradeProduct,
        UserID: userID,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    common.showAlertMsg("ERROR", err, "warning", 2000);
    common.callWriteLog(err, "CALLING LOGIN SERVICE");
  }
};

const downgradeSubscription = async (
  token,
  upgradeProduct,
  familyID,
  userEmail,
  userID
) => {
  var url = config.rapidServerPath + config.DowngradeSubscription;

  console.log(url);
  try {
    return http.post(
      url,
      {
        email: userEmail.toLowerCase(),
        FamilyID: familyID,
        Product: upgradeProduct,
        UserID: userID,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    common.showAlertMsg("ERROR", err, "warning", 2000);
    common.callWriteLog(err, "CALLING LOGIN SERVICE");
  }
};

const deleteUser = (token, userData, user) => {
  var url = config.rapidServerPath + config.DeleteUserData;
  console.log("DeleteUserData URL-  " + url + "  " + userData);
  try {
    return http.post(
      url,
      {
        UserID: userData.UserID,
        FamilyID: userData.FamilyID,
        Email: userData.Email.toLowerCase(),
        User: user,
      },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "DeleteUserData API Call");
  }
};
const generateApplePromotionalSignature = async (productId, offerIdentifier, applicationUsername, token) =>
{
   try {
    console.log("INSIDE CORE generateApplePromotionalSignature", );
    return http.post(
      config.rapidServerPath + config.GenerateIosPromotionalOfferSignature,
      {
        // PurchasedByUserID: userData.UserID,
        // PayeeName: userData.FullName,
        productId: productId, // Need only UserID, don't sent whole userData
        offerId: offerIdentifier,
        applicationUsername: applicationUsername,
      },
      { headers: { Apikey: "XYZ", Authorization: token } }
    );
  } catch (err) {
    common.showAlertMsg(
      "ERROR",
      "generateApplePromotionalSignature Failed, Please contact support",
      "warning",
      5000
    );
    common.callWriteLog(err, "Calling Save generateApplePromotionalSignature SERVICE");
  }
}
const createSubscriptionRecord = async (
  token,
  userData,
  selectedData,
  subscriptionSource,
  GS_Param
) => {
  try {
    console.log("INSIDE CORE createSubscriptionRecord");
    return http.post(
      config.rapidServerPath + config.CreateSubscription,
      {
        // PurchasedByUserID: userData.UserID,
        // PayeeName: userData.FullName,
        PurchasedBy: userData, // Need only UserID, don't sent whole userData
        SubscriptionSource: subscriptionSource,
        PurchaseData: selectedData,
        GS_Param: GS_Param,
      },
      { headers: { Apikey: "XYZ", Authorization: token } }
    );
  } catch (err) {
    common.showAlertMsg(
      "ERROR",
      "Purchase Failed, Please contact support",
      "warning",
      5000
    );
    common.callWriteLog(err, "Calling Save Google Subscription SERVICE");
  }
};

const cancelGoogleSubscription = async (token, familyID) => {
  try {
    return http.post(
      config.rapidServerPath + config.CancelGoogleSubscription,
      {
        FamilyID: familyID,
      },
      { headers: { Apikey: "XYZ", Authorization: token } }
    );
  } catch (err) {
    console.log(
          "------------------------ERROR cancelGoogleSubscription-----------------------------"
        , err);
    common.showAlertMsg(
      "ERROR",
      "Purchase Failed, Please contact support",
      "warning",
      5000
    );
    common.callWriteLog(err, "Calling Save Google Subscription SERVICE");
  }
};

const saveGoogleSubscriptionCopy = async (token, data, subscriptionSource) => {
  try {
    return http.post(
      config.rapidServerPath + config.CreateSubscription,
      {
        // ProductID: data.productID,
        // PurchasedByUserID: data.userID,
        // BoughtForFamilyID: data.familyID,
        // TransactionID: data.TransactionID,
        // TransactionStatus: data.TransactionStatus,
        // StripeSubID: data.stripeSubId,
        // PayeeName: data.PayeeName,
        PurchaseData: data, // The whole array, getting from google api
        SubscriptionSource: subscriptionSource,
      },
      { headers: { Apikey: "XYZ", Authorization: token } }
    );
  } catch (err) {
    common.showAlertMsg(
      "ERROR",
      "Purchase Failed, Please contact support",
      "warning",
      5000
    );
    common.callWriteLog(err, "Calling Save Google Subscription SERVICE");
  }
};

const getFavourites = async(token, id) => {
  try{
    return http.get(
      config.rapidServerPath + config.GetFavourites + "/" + id,
      {
        headers: { Apikey: "XYZ", Authorization: token }
      }
    )
  }catch(err){
    console.log(err);
    common.callWriteLog(err, "getFavourites API Call");
  }
}

const getAllSentGiftSubs = (token, userID) => {
  var url = config.rapidServerPath + config.GetAllSentGiftSubs;
  console.log("getAllSentGiftSubs URL-  " + url);
  try {
    return http.post(
      url,
      { userID },
      {
        headers: {
          Apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "getAllSentGiftSubs API Call");
  }
};

const saveRoyaltyData = (token, userID, bookID, pageName, readCount, mode, readerType) => {
  var url = config.rapidServerPath + config.SaveRoyaltyData;
  console.log(url);
  console.log("saveRoyaltyData SERVICE- ", userID + " "+ bookID + " " + readCount + " " + mode + " " + readerType + " " + pageName);
  
  try {
    return http.post(
      url,
      {
        UserID: userID, 
        BookID: bookID, 
        PageName: pageName, 
        ReadCount: readCount, 
        Mode: mode, 
        ReaderType: readerType
      },
      {
        headers: {
          apikey: "XYZ",
          Authorization: token,
        },
      }
    );
  } catch (err) {
    console.log(err);
    common.callWriteLog(err, "saveRoyaltyData API Call");
  }
};

module.exports = {
  getAllBookPages: getAllBookPages,
  getAllBookPagesNI: getAllBookPagesNI,
  getAllBooks: getAllBooks,
  getFreeBookIDs: getFreeBookIDs,
  submitLogin: submitLogin,
  postRegister: postRegister,
  updateUser: updateUser,
  getAllReadRequest: getAllReadRequest,
  getAllWishlist: getAllWishlist,
  generateRequest: generateRequest,
  updateRequest: updateRequest,
  updateRequestStatus: updateRequestStatus,
  SaveRecordings: SaveRecordings,
  getAllUserType: getAllUserType,
  sendInvitation: sendInvitation,
  sendPurchaseMail: sendPurchaseMail,
  getLoggedInUserData: getLoggedInUserData,
  getFamilyDetails: getFamilyDetails,
  getFamily: getFamily,
  getFamilyConnections: getFamilyConnections,
  getFamilyList: getFamilyList,
  createFamily: createFamily,
  updateFamily: updateFamily,
  createFamilyDetails: createFamilyDetails,
  updateFamilyDetails: updateFamilyDetails,
  createGiftReader: createGiftReader,
  createUserFamily: createUserFamily,
  createGuestUserFamily: createGuestUserFamily,
  createGiftMailRecord: createGiftMailRecord,
  fetchGiftCodeRecord: fetchGiftCodeRecord,
  redeemGiftSubscription: redeemGiftSubscription,
  createInviteMailRecord: createInviteMailRecord,
  getAllInviteRecord: getAllInviteRecord,
  updateInviteRecord: updateInviteRecord,
  getIncomingInvitations: getIncomingInvitations,
  getOutgoingInvitations: getOutgoingInvitations,
  updateInviteStatus: updateInviteStatus,
  fetchInviteCodeRecord: fetchInviteCodeRecord,
  checkandResendInvitation: checkandResendInvitation,
  acceptInvitation: acceptInvitation,
  getAllBooksForce: getAllBooksForce,
  saveUserPhoto: saveUserPhoto,
  getReceivedRR: getReceivedRR,
  getSentRR: getSentRR,
  getSentWL: getSentWL,
  getAllAvatars: getAllAvatars,
  getAllFamilyAvatars: getAllFamilyAvatars,
  sendEmailVerification: sendEmailVerification,
  getPIN: getPIN,
  resetPassword: resetPassword,
  verifyUserStatus: verifyUserStatus,
  getUserOnID: getUserOnID,
  createPurchase: createPurchase,
  getAllSubscription: getAllSubscription,
  createReaderOwnFamily: createReaderOwnFamily,
  validatePassword: validatePassword,
  getFamilyBookshelf: getFamilyBookshelf,
  getBookstoreFamilyList: getBookstoreFamilyList,
  getChildBookShelf: getChildBookShelf,
  updateTokenStatus: updateTokenStatus,
  createTokensOnBookPurchase: createTokensOnBookPurchase,
  getTokenDataOfFamilyOrBook: getTokenDataOfFamilyOrBook,
  updateTokenStatusToExhausted: updateTokenStatusToExhausted,
  updateUserConnFamiliesData: updateUserConnFamiliesData,
  getRecordedBooksForChild: getRecordedBooksForChild,
  resetFamilyPIN: resetFamilyPIN,
  SaveRecordingsToS3: SaveRecordingsToS3,
  checkFileS3Update: checkFileS3Update,
  GetSubscriptions: getSubscriptions,
  userEmailOptOut: userEmailOptOut,
  updateDelUserReqStatus: updateDelUserReqStatus,
  checkIfFileExists: checkIfFileExists,
  getFamilyBookshelfSubs: getFamilyBookshelfSubs,
  getSubscribedFamilies: getSubscribedFamilies,
  getSubscribedFamilyTokens: getSubscribedFamilyTokens,
  getFamilyTokensCountOnSubs: getFamilyTokensCountOnSubs,
  unSubscribe: unSubscribe,
  generateSubsTokens: generateSubsTokens,
  getFCTokensCountOnSubs: getFCTokensCountOnSubs,
  getSubscribedConnectedFamiliesStatus: getSubscribedConnectedFamiliesStatus,
  upgradeSubscription: upgradeSubscription,
  confirmUpgradeSubscription: confirmUpgradeSubscription,
  downgradeSubscription: downgradeSubscription,
  getBookCoversVersion: getBookCoversVersion,
  deleteUser: deleteUser,
  getFamilyReaderData: getFamilyReaderData,
  updateUserTypesData: updateUserTypesData,
  updateRequestAdmin: updateRequestAdmin,
  createSubscriptionRecord: createSubscriptionRecord,
  cancelGoogleSubscription: cancelGoogleSubscription,
  getDefaultFamilyData: getDefaultFamilyData,
  getReceivedGiftSubs: getReceivedGiftSubs,
  getUnSendGiftSubs: getUnSendGiftSubs,
  getRedeemedPurchasedGifts: getRedeemedPurchasedGifts,
  getUnredeemedPurchasedGifts, getUnredeemedPurchasedGifts,
  getFavourites: getFavourites,
  getReceivedGifts: getReceivedGifts,
  generateApplePromotionalSignature: generateApplePromotionalSignature,
  getAllSentGiftSubs: getAllSentGiftSubs,
  saveRoyaltyData: saveRoyaltyData,
  // writeLog:writeLog
  // PurchaseProduct: PurchaseProduct,
  //getResolution: getResolution,
  // getAllIncomingRequest: getAllIncomingRequest,
  // getAllOutgoingRequest: getAllOutgoingRequest,
};

// const getAllIncomingRequest = (userId, token) => {
//   var url = config.GetAllIncomingRequest + userId;
//   //console.log("IN THE Read Request SERVICE - URL is  " + url);
//   try {
//     return http.get(url, {
//       headers: { Apikey: "XYZ", Authorization: token },
//     });
//   } catch (err) {
//     //console.log(err);
//   }
// };

// const getAllOutgoingRequest = (userId, token) => {
//   var url = config.GetAllOutgoingRequest + userId;
//   //console.log("IN THE Wishlist SERVICE");
//   //console.log(url);
//   try {
//     return http.get(url, {
//       headers: { Apikey: "XYZ", Authorization: token },
//     });
//   } catch (err) {
//     // console.log("WISH LIST -" + err);
//   }
// };

// const getFamilyBookshelf = (userId, familyID, token) => {
//   var url =
//     config.rapidServerPath +
//     config.GetFamilyBookshelf +
//     userId +
//     "/" +
//     familyID;
//   //PASSED FAMILYID AS THE WISHREQUEST IS CREATED FOR FAMILY HENCE WE FILTER IT BY FAMILYID AND NOT USERID
//   //console.log("IN THE FamilyBookshelf SERVICE - URL is  " + url);
//   try {
//     return http.get(url, {
//       headers: { Apikey: "XYZ", Authorization: token },
//     });
//   } catch (err) {
//     console.log(err);
//   }
// };

// const getAllWishlist = (userId, familyID, token) => {
//   var url =
//     config.rapidServerPath + config.GetAllWishlist + userId + "/" + familyID;
//   //PASSED FAMILYID AS THE WISHREQUEST IS CREATED FOR FAMILY HENCE WE FILTER IT BY FAMILYID AND NOT USERID
//   console.log("IN THE WISHLIST SERVICE - URL is  " + url);
//   try {
//     return http.get(url, {
//       headers: { Apikey: "XYZ", Authorization: token },
//     });
//   } catch (err) {
//     //console.log(err);
//   }
// };

// This API is not using for subscription purchase, Please refer ComplianceAndCouponModal -> Buy() and SubscriptionCart screen
// const PurchaseProduct = async (data, token) => {
//   try {
//     return http.post(
//       config.rapidServerPath + config.PurchaseSubscription,
//       {
//         ProductID: data.productID,
//         PurchasedByUserID: data.userID,
//         BoughtForFamilyID: data.familyID,
//         TransactionID: data.TransactionID,
//         TransactionStatus: data.TransactionStatus,
//         StripeSubID: data.stripeSubId,
//         PayeeName: data.PayeeName,
//       },
//       { headers: { Apikey: "XYZ", Authorization: token } }
//     );
//   } catch (err) {
//     common.showAlertMsg(
//       "ERROR",
//       "Purchase Failed, Please contact support",
//       "warning",
//       5000
//     );
//     common.callWriteLog(err, "CALLING LOGIN SERVICE");
//   }
// };
