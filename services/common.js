import http from "./httpService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import config from "../config.json";
import { showMessage, hideMessage } from "react-native-flash-message";
import { em, hm, W, H, RW, RH, PR } from "../constants/uivar";
import Share from "react-native-share";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import RNFS, { exists } from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { Alert } from "react-native";
import { DevSettings } from "react-native";
import RNRestart from "react-native-restart";
//import coreService from "./coreService";

const setAsyncVal = async (key, value) => {
  try {
    // console.log(
    //   "SET VALUE FOR KEY-  " + key + ". VALUE IS -" + JSON.stringify(value)
    // );
    return await AsyncStorage.setItem(key, JSON.stringify(value))
      .then((res) => {
        // console.log(
        //   "SET KEY is " + key + ".SET VALUE IS -  ",
        //   JSON.stringify(value)
        // );
        return true;
      })
      .catch((err) => {
        console.log(
          "ERROR in THEN : SET KEY is " + key + ". ERROR in SET VALUE - " + err
        );
      });
  } catch (err) {
    console.log(
      "ERROR in TRY : KEY is " + key + ". Error in SET VALUE --- " + err
    );
  }
};

const getAsyncVal = async (key) => {
  try {
    //  console.log("GET key is -  ", key);
    var retVal;
    await AsyncStorage.getItem(key)
      .then((val) => {
        retVal = val ? JSON.parse(val) : null; // data;
      })
      .catch((err) => {
        //console.log("Handled well- KEY is " + key + ". ERROR in GET VALUE - " + err);
        retVal = AsyncStorage.getItem(key).then((val) => (val ? val : null));
      });
    return retVal;
  } catch (err) {
    console.log("KEY is " + key + ". Error in GET VALUE --- " + err);
  }
};

const removeKey = async (key) => {
  try {
    console.log("REMOVING VALUE FOR KEY-  " + key);
    await AsyncStorage.removeItem(key)
      .then((res) => {
        return true;
      })
      .catch((err) => {
        console.log(
          "ERROR in THEN : SET KEY is " + key + ". ERROR in SET VALUE - " + err
        );
      });
  } catch (err) {
    console.log(
      "ERROR in TRY : KEY is " + key + ". Error in SET VALUE --- " + err
    );
  }
};

// Helper function to generate file timestamp key for AsyncStorage
const generateFileTimestampKey = (bookName, fromName, toName) => {
  // Create a consistent key based on file components
  // Format: FileTimestamp_BookName-FromName-ToName
  // Replaces any special characters that might cause issues
  const sanitizedBookName = (bookName || "")
    .trim()
    .replace(/[^a-zA-Z0-9]/g, "_");
  const sanitizedFromName = (fromName || "")
    .trim()
    .replace(/[^a-zA-Z0-9]/g, "_");
  const sanitizedToName = (toName || "").trim().replace(/[^a-zA-Z0-9]/g, "_");
  return `FileTimestamp_${sanitizedBookName}-${sanitizedFromName}-${sanitizedToName}`;
};

// Get stored timestamp for a file
const getFileTimestamp = async (fileKey) => {
  try {
    const timestamp = await getAsyncVal(fileKey);
    return timestamp;
  } catch (err) {
    console.log("Error getting file timestamp for key " + fileKey + ": " + err);
    return null;
  }
};

// Store timestamp for a file
const setFileTimestamp = async (fileKey, timestamp) => {
  try {
    if (timestamp) {
      await setAsyncVal(fileKey, timestamp);
      return true;
    }
    return false;
  } catch (err) {
    console.log("Error setting file timestamp for key " + fileKey + ": " + err);
    return false;
  }
};

const showAlertMsg = (msg, desp, type, time) => {
  // Ensure description is a string
  const description = typeof desp === "string" ? desp : JSON.stringify(desp);

  showMessage({
    style: { width: 300 * em, borderRadius: 50, alignSelf: "center" },
    message: "" ? "message" : msg,
    description: "" ? "description" : description,
    type: "" ? "success" : type,
    icon: "auto",
    duration: "" ? 2500 : time,
    position:  { bottom: 40, left: 0, right: 0 },
    floating: true,
  });
};

const showCustomMsg = (msg, desc, type, time, width, radius, align) => {
  // Ensure description is a string
  const description = typeof desc === "string" ? desc : JSON.stringify(desc);

  showMessage({
    style: {
      // width: width !== null ? width : "90%",
      width:"90%",
      borderRadius: radius !== null && radius > 0 ? radius : 20,
      alignSelf: align || "center",
    },
    message: "" ? "message" : msg,
    description: "" ? "description" : description,
    type: "" ? "success" : type,
    icon: "auto",
    duration: "" ? 2500 : time,
    position: { bottom: 40, left: 0, right: 0 },
    floating: true,
  });
};

const showCustomMessage = (
  msg,
  desc,
  type,
  time,
  width,
  radius,
  align,
  height,
  font
) => {
  // Ensure description is a string
  const description = typeof desc === "string" ? desc : JSON.stringify(desc);

  showMessage({
    style: {
      width: width * em,
      borderRadius: radius,
      alignSelf: align,
    },
    message: "" ? "message" : msg,
    description: "" ? "description" : description,
    type: "" ? "success" : type,
    icon: "auto",
    duration: "" ? 2500 : time,
    position:  { bottom: 40, left: 0, right: 0 },
    floating: true,
    statusBarHeight: height,
    textStyle: {
      fontFamily: "Roboto-regular",
      fontSize: font * em,
      color: COLORS.white,
      // fontWeight: "bold",
    },
    titleStyle: {
      ...FONTS.h3,
      color: COLORS.white,
    },
  });
};

const showColorMsg = (msg, desc, type, time, color) => {
  // Ensure description is a string
  const description = typeof desc === "string" ? desc : JSON.stringify(desc);

  showMessage({
    style: {
      width: 300 * em,
      borderRadius: 50,
      alignSelf: "center",
      color: color,
    },
    message: "" ? "message" : msg,
    description: "" ? "description" : description,
    type: "" ? "success" : type,
    icon: "auto",
    duration: "" ? 2500 : time,
    position:  { bottom: 40, left: 0, right: 0 },
    floating: true,
    color: color,
  });
};

const getBestResolution = async () => {
  try {
    // var savedRes = await getAsyncVal("RESOLUTION");
    // if (savedRes) return savedRes;
    // else
    {
      //await coreService.getResolution(RW + "X" + RH)
      console.log("FORM FACTOR - PR - " + PR + " RW" + RW + " AND RH -" + RH);
      await setAsyncVal("RW", RW);
      await setAsyncVal("RH", RH);
      return http
        .get(config.GetResolution + RW + "X" + RH, {
          headers: { APIKEY: "XYZ" },
        })
        .then((res) => {
          console.log("INCOMING - " + JSON.stringify(res.data));
          AsyncStorage.setItem(
            "RESOLUTION",
            JSON.stringify(res.data[0]["RESOLUTION"]).split('"')[1]
          );
          // console.log("LOCAL - " + common.getAsyncVal("RESOLUTION"));
        })
        .catch((err) => console.log(err));
    }
  } catch (err) {
    console.log("ERROR :" + err);
  }
};
const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
const shareMessage = async () => {
  console.log("common");
  await sleep(1000);
  const shareOptions = {
    message: `Our family loves the Storytime Owls app for children's books!📚🦉You should download it and give it a try.\n\n👦👧📚Each child is able to enjoy a personalized library of stories, narrated by you and other guest readers. \n\nApp Store Link 📲: https://apps.apple.com/us/app/storytime-owls/id6444029988\n\nPlay Store Link 📲: https://play.google.com/store/apps/details?id=com.hmr.hearmeread\n\nSpread the joy of storytelling with Storytime Owls! Share this message with other parents and grandparents and let the story time adventure begin. 🌟📚 \n\nhttps://www.storytimeowls.com`,
  };
  try {
    const SharedResponse = await Share.open(shareOptions);
  } catch (error) {
    console.log(error);
  }
};
const writeLog = (token, logData) => {
  var url = config.AuthErrorLog;
  try {
    return http.post(
      url,
      {
        Email: logData.Email,
        DeviceId: logData.DeviceId ? logData.DeviceId : null,
        DeviceName: logData.DeviceName ? logData.DeviceName : null,
        DeviceResolution: logData.DeviceResolution,
        Type: logData.Type,
        ScreenName: logData.ScreenName,
        Message: logData.Message,
        Details: logData.Details,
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
  }
};

const callWriteLog = async (error, screen) => {
  console.log("COMMON: CALL WRITE LOG", error, screen);
  // try {
  //   //  enum type {error = 1, warning, info, debug, };
  //   //  Enumerator = [error, warning, info, debug];
  //   const loggedUser = await getAsyncVal("LoggedUser");
  //   const loggedUserData = await getAsyncVal("LoggedUserData");
  //   const deviceResln = await getAsyncVal("RESOLUTION");

  //   const errorLog = {
  //     Email: loggedUserData.Email,
  //     DeviceId: null,
  //     DeviceName: null,
  //     DeviceResolution: deviceResln,
  //     Type: "Error",
  //     ScreenName: screen,
  //     Message: String(error),
  //     Details: String(error),
  //   };
  //   console.log("COMMON: ERROR LOG- ", errorLog);
  //   await writeLog(loggedUser.token, errorLog)
  //     .then((res) => {
  //       console.log("LOGs - " + JSON.stringify(res.data));
  //       return res.data;
  //     })
  //     .catch((err) => console.log(err));
  // } catch (err) {
  //   console.log("ERROR :" + err);
  // }
};
const getBookCoversVersion = async () => {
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
  }
};

const getAllBooksForce = async () => {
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
        return filteredBooks; // new Promise( (resolve, reject) => {  resolve(resp.data); });
      });
  } catch (err) {
    console.log("ERROR IN API CALL -" + err);
  }
};

const getVersionFromTags = (tags) => {
  const versionTag = tags
    .split(",")
    .find((tag) => tag.trim().startsWith("Version-"));
  return versionTag ? versionTag.trim().split("-")[1] : null; // Extract version number
};

const checkForUpdates = async (books, serverData) => {
  const booksToUpdate = books.filter((book) => {
    const localVersion = getVersionFromTags(book.Tags); // Extract version from local book tags
    const serverBook = serverData.find((item) => item.BookID === book.BookID);
    const serverVersion = serverBook
      ? getVersionFromTags(serverBook.Tags)
      : null; // Extract version from server book tags

    return serverVersion && parseInt(serverVersion) != parseInt(localVersion); // Check if server version is higher
  });

  console.log("Books to Update - ", JSON.stringify(booksToUpdate));
  return booksToUpdate;
};
const IsBookConfigUpdated = async () => {
  // Check if this is a new user (no books in AsyncStorage)
  const localBooks = (await getAsyncVal("AllBooks")) || [];
  const isNewUser = !localBooks || localBooks.length === 0;
  console.log("isNewUser----------", isNewUser);
  if (isNewUser) {
    console.log("New user detected - skipping book config update check");
    return false; // New users already have updated books by default
  }

  var IsBookCovereUpdated = false;
  var IsNewBookAdded = false;
  var IsOldBookUpdated = false;
  var booksOnServer = [];
  var needToDownload = [];
  const serverVersionofBooksCover = await getBookCoversVersion();
  const booksCoverVersionhere = await getAsyncVal("BookCoversVersion");
  console.log(
    "Server and Book Cover Version: " +
      JSON.stringify(serverVersionofBooksCover.data.booksCoverZipVersion) +
      " " +
      booksCoverVersionhere
  );
  if (booksCoverVersionhere == null) {
    console.log("Books config, covers not yet downloaded - skipping book config update check");
    return false; 
  }
  if (
    serverVersionofBooksCover.data.booksCoverZipVersion != booksCoverVersionhere
  ) {
    IsBookCovereUpdated = true;
  }

  //var retVal = await common.getAsyncVal("AllBooks");
  if (localBooks) {
    console.log("books in AyncStorage ", JSON.stringify(localBooks.length));
  } else {
    console.log("No books in AyncStorage");
  }

  var serverData = await getAllBooksForce();

  // Identify outdated books
  const booksToUpdate = await checkForUpdates(localBooks, serverData);
  // Unlink files for outdated books
  if (booksToUpdate.length > 0) {
    IsOldBookUpdated = true;
  }

  await getAllBooksForce().then((res) => {
    res.filter((obj) => {
      if (obj.isPublished) {
        booksOnServer.push(obj.ImagePath);
        //console.log("Book Tag: ", obj.Tags );
      }
    });
  });

  // var retVal1 = await common.getAsyncVal("AllBooks");
  // if (retVal1)
  // {
  //   console.log("books in AyncStorage retVal1", JSON.stringify(retVal1))
  // }

  for (var i = 0; i < booksOnServer.length; i++) {
    var imgDir = "book-photos/" + booksOnServer[i];
    //console.log("Book Path: ",  "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir);

    await RNFS.exists(
      "file://" + RNBackgroundDownloader.directories.documents + "/" + imgDir
    ).then((exists) => {
      if (!exists) {
        // console.log("if");
        needToDownload.push(booksOnServer[i]);
      }
    });
  }
  // console.log(needToDownload);
  if (needToDownload.length > 0) {
    IsNewBookAdded = true;
  }
  console.log(
    "IsNewBookAdded: " +
      IsNewBookAdded +
      " IsOldBookUpdated: " +
      IsOldBookUpdated +
      " IsBookCovereUpdated: " +
      IsBookCovereUpdated
  );
  if (IsNewBookAdded || IsOldBookUpdated || IsBookCovereUpdated) {
    Alert.alert(
      "Update Available",
      "New/Updated book configurations are available. Restart the app to apply changes.",
      [
        { text: "Cancel, I will restart later", style: "cancel" },
        {
          text: "Restart Now",
          onPress: () => RNRestart.restart() /*DevSettings.reload()*/,
        },
      ]
    );
  }
  return IsNewBookAdded || IsOldBookUpdated || IsBookCovereUpdated;
};

module.exports = {
  setAsyncVal: setAsyncVal,
  getAsyncVal: getAsyncVal,
  removeKey: removeKey,
  showAlertMsg: showAlertMsg,
  showCustomMsg: showCustomMsg,
  showCustomMessage: showCustomMessage,
  showColorMsg: showColorMsg,
  getBestResolution: getBestResolution,
  // checkIfFirstLaunch: checkIfFirstLaunch,
  callWriteLog: callWriteLog,
  shareMessage: shareMessage,
  IsBookConfigUpdated: IsBookConfigUpdated,
  generateFileTimestampKey: generateFileTimestampKey,
  getFileTimestamp: getFileTimestamp,
  setFileTimestamp: setFileTimestamp,
};
